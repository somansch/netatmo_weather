"""Netatmo Weather Station: the station, its modules and public weather areas."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.components import persistent_notification
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import (
    aiohttp_client,
    config_entry_oauth2_flow,
    config_validation as cv,
    device_registry as dr,
    entity_registry as er,
)
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

from . import websocket
from .api import NetatmoApi, NetatmoApiError
from .bundle import CARD_RESOURCE_PATHS, async_register_card
from .const import (
    CONF_TAKE_OVER,
    CONF_TAKE_OVER_AREAS,
    CONF_TAKE_OVER_MODULES,
    CONF_WEATHER_AREAS,
    CONF_WEBHOOK,
    DOMAIN,
    SIGNAL_ENTRY_LOADED,
)
from .coordinator import (
    NetatmoConfigEntry,
    NetatmoRuntimeData,
    PublicAreaCoordinator,
    StationCoordinator,
)
from .entity import module_device_info
from .history import HistoryLoader
from .lovelace_resource import async_unregister as async_unregister_resource
from .migration import async_take_over
from .sensor import MODULE_KEYS, REMOVED_KEYS
from .texts import RATE_LIMIT_TEXT, for_language
from .webhook import (
    async_remove_webhook,
    async_setup_webhook,
    async_switch_off_webhook,
)

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.BINARY_SENSOR, Platform.SENSOR]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

# The requests of the last hour are kept, so that the count and the budget
# built on it go on after a restart.
REQUESTS_VERSION = 1
# The runtime data of an unloaded entry, for the values a reload starts with.
KEPT = f"{DOMAIN}_kept"
REQUESTS_SAVE_DELAY = 30


def _requests_store(hass: HomeAssistant, entry: NetatmoConfigEntry) -> Store:
    return Store(hass, REQUESTS_VERSION, f"{DOMAIN}.requests.{entry.entry_id}")


def _areas(entry: NetatmoConfigEntry) -> dict[str, dict[str, Any]]:
    """Return the public weather areas of an entry."""
    areas = entry.options.get(CONF_WEATHER_AREAS)
    return dict(areas) if isinstance(areas, dict) else {}


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Put the dashboard card in place, once for the domain."""
    await async_register_card(hass)
    websocket.async_register(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: NetatmoConfigEntry) -> bool:
    """Set up the station from a config entry."""
    implementation = (
        await config_entry_oauth2_flow.async_get_config_entry_implementation(
            hass, entry
        )
    )
    api = NetatmoApi(
        aiohttp_client.async_get_clientsession(hass),
        config_entry_oauth2_flow.OAuth2Session(hass, entry, implementation),
    )

    requests = _requests_store(hass, entry)
    stored = await requests.async_load()
    if isinstance(stored, dict) and isinstance(stored.get("sent"), list):
        api.restore(stored["sent"])

    @callback
    def save_requests() -> None:
        requests.async_delay_save(lambda: {"sent": api.sent}, REQUESTS_SAVE_DELAY)

    api.on_request = save_requests

    @callback
    def rate_limited(err: NetatmoApiError, path: str) -> None:
        title, message = for_language(RATE_LIMIT_TEXT, hass.config.language)
        persistent_notification.async_create(
            hass,
            message.format(error=err, count=api.requests_last_hour),
            title,
            f"{DOMAIN}_rate_limit_{entry.entry_id}",
        )

    api.on_rate_limit = rate_limited

    earlier: NetatmoRuntimeData | None = hass.data.get(KEPT, {}).pop(
        entry.entry_id, None
    )
    station = StationCoordinator(hass, entry, api)
    if earlier is not None:
        station.carry_over(earlier.station)
    await station.async_config_entry_first_refresh()

    areas = _areas(entry)
    everything = bool(entry.data.get(CONF_TAKE_OVER))
    take_modules = entry.data.get(CONF_TAKE_OVER_MODULES) or []
    take_areas = entry.data.get(CONF_TAKE_OVER_AREAS) or []
    if everything or take_modules or take_areas:
        await async_take_over(
            hass,
            entry,
            {
                module.module_id: module.module_type
                for module in station.data.values()
                if everything or module.module_id in take_modules
            },
            list(areas) if everything else [n for n in take_areas if n in areas],
            renamed=not everything,
        )
        hass.config_entries.async_update_entry(
            entry,
            data={
                **entry.data,
                CONF_TAKE_OVER: False,
                CONF_TAKE_OVER_MODULES: [],
                CONF_TAKE_OVER_AREAS: [],
            },
        )

    area_coordinators = {
        name: PublicAreaCoordinator(hass, entry, api, area)
        for name, area in areas.items()
    }
    for name, coordinator in area_coordinators.items():
        before = earlier.areas.get(name) if earlier is not None else None
        # Only an area that is still the same keeps its values and stations.
        if before is not None and before.area == coordinator.area:
            coordinator.carry_over(before)
            coordinator.stations = before.stations
        # An area Netatmo cannot serve right now must not hold up the station.
        await coordinator.async_refresh()

    entry.runtime_data = NetatmoRuntimeData(
        api=api,
        station=station,
        areas=area_coordinators,
        options=dict(entry.options),
        history=HistoryLoader(hass, entry),
        requests=requests,
    )

    # The stations first, so that their modules can name them as parent.
    dev_reg = dr.async_get(hass)
    for module in station.data.values():
        if module.parent_id is None:
            dev_reg.async_get_or_create(
                config_entry_id=entry.entry_id, **module_device_info(module)
            )
    _remove_dropped_areas(hass, entry, set(areas))
    _remove_dropped_sensors(hass, entry)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    # For the cards already open: their subscription moves to this coordinator.
    async_dispatcher_send(hass, SIGNAL_ENTRY_LOADED, entry.entry_id)

    async def start_webhook(hass: HomeAssistant) -> None:
        if entry.options.get(CONF_WEBHOOK, True):
            await async_setup_webhook(hass, entry)
        else:
            await async_switch_off_webhook(hass, entry)

    station.async_start_live()
    entry.async_on_unload(station.async_stop_live)

    @callback
    def start_history(hass: HomeAssistant) -> None:
        # The entities must exist and show their unit before history is added.
        if "recorder" in hass.config.components:
            entry.async_create_background_task(
                hass,
                entry.runtime_data.history.async_run(MODULE_KEYS),
                f"{DOMAIN} history",
            )

    # Netatmo calls back right away, so Home Assistant has to be up first.
    entry.async_on_unload(async_at_started(hass, start_webhook))
    entry.async_on_unload(async_at_started(hass, start_history))
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


def _remove_dropped_areas(
    hass: HomeAssistant, entry: NetatmoConfigEntry, area_names: set[str]
) -> None:
    """Remove the devices of public weather areas that were removed."""
    dev_reg = dr.async_get(hass)
    for device in dr.async_entries_for_config_entry(dev_reg, entry.entry_id):
        if device.model != "Public Weather station":
            continue
        if not any(
            domain == DOMAIN and key in area_names for domain, key in device.identifiers
        ):
            dev_reg.async_remove_device(device.id)


def _remove_dropped_sensors(hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
    """Remove the sensors this integration no longer provides."""
    ent_reg = er.async_get(hass)
    endings = tuple(f"-{key}" for key in REMOVED_KEYS)
    for entity in er.async_entries_for_config_entry(ent_reg, entry.entry_id):
        if entity.domain == "sensor" and entity.unique_id.endswith(endings):
            ent_reg.async_remove(entity.entity_id)


async def _async_options_updated(hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
    """Reload after the public weather areas changed.

    The listener also runs when only the token was renewed, which happens every
    three hours and must not restart anything.
    """
    if dict(entry.options) == entry.runtime_data.options:
        return
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: NetatmoConfigEntry) -> bool:
    """Unload a config entry."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded and (store := entry.runtime_data.requests) is not None:
        # A reload reads the count again right away.
        await store.async_save({"sent": entry.runtime_data.api.sent})
    if unloaded:
        hass.data.setdefault(KEPT, {})[entry.entry_id] = entry.runtime_data
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
    """Clean up when the integration is removed."""
    await async_remove_webhook(hass, entry)
    await _requests_store(hass, entry).async_remove()
    hass.data.get(KEPT, {}).pop(entry.entry_id, None)
    # Home Assistant takes the entry off its list before calling this, so an
    # empty list means nothing of the integration is left to load the card.
    if not hass.config_entries.async_entries(DOMAIN):
        await async_unregister_resource(hass, CARD_RESOURCE_PATHS)
