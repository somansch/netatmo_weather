"""The dashboard card the download brings with it.

It ships inside the integration folder and is put in place here, so an
installation has it the moment it has the integration: no file to copy into
"www" and no resource to register by hand.
"""

from __future__ import annotations

import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_when_setup

from .const import DOMAIN
from .lovelace_resource import LOVELACE_DOMAIN, async_register as async_register_resource

_LOGGER = logging.getLogger(__name__)

# Where the card is served from. Not "/local": that is the user's own "www"
# folder. The path is the domain's own, so nothing else can claim it.
CARD_URL_BASE = f"/{DOMAIN}_static"
CARD_FILE = "netatmo-weather-card.js"
# What Home Assistant is told to import: the loader tries again when the
# card's own fetch does not arrive, and fetches a newer card after an update.
CARD_LOADER_FILE = "netatmo-weather-card-loader.js"
# Netatmo's logo, the card's default symbol: the integration's own brand icon.
CARD_LOGO_URL = f"{CARD_URL_BASE}/logo.png"
# Where the version the card is served under is kept, for the websocket
# command the loader asks after every reconnect.
CARD_VERSION_DATA = f"{DOMAIN}_card_version"
# The files served here, by name: a dashboard resource pointing at one of
# them is this integration's to keep current.
CARD_RESOURCE_PATHS = (
    f"{CARD_URL_BASE}/{CARD_FILE}",
    f"{CARD_URL_BASE}/{CARD_LOADER_FILE}",
)


async def async_register_card(hass: HomeAssistant) -> None:
    """Serve the card and its loader, and have every dashboard load it.

    Two ways in under one URL: the extra module URL, which Home Assistant
    writes into every page it serves from now on, and an entry in the
    dashboards' resource list, which covers a page that was served while Home
    Assistant was still starting.
    """
    frontend = Path(__file__).parent / "frontend"
    card = frontend / CARD_FILE
    loader = frontend / CARD_LOADER_FILE

    if not card.is_file():
        _LOGGER.warning(
            "The bundled dashboard card is missing (%s). Everything else is "
            "set up as usual; reinstall the integration to get the card back",
            card,
        )
        return

    paths = [StaticPathConfig(f"{CARD_URL_BASE}/{CARD_FILE}", str(card), False)]
    if loader.is_file():
        paths.append(
            StaticPathConfig(f"{CARD_URL_BASE}/{CARD_LOADER_FILE}", str(loader), False)
        )
    logo = Path(__file__).parent / "brand" / "icon.png"
    if logo.is_file():
        paths.append(StaticPathConfig(CARD_LOGO_URL, str(logo), True))
    await hass.http.async_register_static_paths(paths)

    # The cache-buster is the files' modification time, not the version of
    # the integration: a file copied in by hand changes without a release.
    def _newest_mtime() -> int:
        stamps = [card.stat().st_mtime]
        if loader.is_file():
            stamps.append(loader.stat().st_mtime)
        return int(max(stamps))

    version = await hass.async_add_executor_job(_newest_mtime)
    hass.data[CARD_VERSION_DATA] = version
    name = CARD_LOADER_FILE if loader.is_file() else CARD_FILE
    url = f"{CARD_URL_BASE}/{name}?v={version}"
    add_extra_js_url(hass, url)

    # The resource list belongs to "lovelace", which may be set up before or
    # after this integration.
    async def _list_as_resource(hass: HomeAssistant, _component: str) -> None:
        await async_register_resource(hass, url, CARD_RESOURCE_PATHS)

    async_when_setup(hass, LOVELACE_DOMAIN, _list_as_resource)
