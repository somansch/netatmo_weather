"""Config and options flow of the Netatmo Weather Station integration."""

from __future__ import annotations

from collections.abc import Mapping
import logging
import math
from typing import Any
import uuid

import voluptuous as vol

from homeassistant.components import webhook
from homeassistant.config_entries import (
    SOURCE_REAUTH,
    ConfigEntry,
    ConfigEntryState,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import CONF_LATITUDE, CONF_LONGITUDE, CONF_RADIUS
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import aiohttp_client, config_entry_oauth2_flow, selector
from homeassistant.util import dt as dt_util
from homeassistant.util.location import distance

from .api import NetatmoApi, NetatmoApiError
from .const import (
    API_SCOPES,
    CONF_AREA,
    CONF_AREA_NAME,
    CONF_DEVICE_NAMES,
    CONF_EXCLUDED,
    CONF_EXISTING,
    CONF_INTERVAL,
    CONF_INTERVAL_MODULES,
    CONF_INTERVAL_STATION,
    CONF_LAT_NE,
    CONF_LAT_SW,
    CONF_LOCATION,
    CONF_LON_NE,
    CONF_LON_SW,
    CONF_MODE,
    CONF_NAME,
    CONF_SHOW_ON_MAP,
    CONF_TAKE_OVER,
    CONF_TAKE_OVER_AREAS,
    CONF_TAKE_OVER_MODULES,
    CONF_UUID,
    CONF_WEATHER_AREAS,
    CONF_WEBHOOK,
    CONF_WEBHOOK_ID,
    API_LIMIT_PER_HOUR,
    CORE_DOMAIN,
    DEFAULT_INTERVAL,
    MAX_INTERVAL,
    MAX_INTERVAL_MODULES,
    MAX_INTERVAL_STATION,
    MIN_INTERVAL_MODULES,
    DEFAULT_AREA_RADIUS,
    DOMAIN,
    EXISTING_NEW,
    EXISTING_TAKE_OVER,
    MODEL_NAMES,
    MODES,
)
from .coordinator import (
    area_budget,
    minimum_interval,
    modules_interval,
    requests_planned,
    station_interval,
)
from .migration import async_plan, core_weather_areas
from .models import Module, PublicStation, parse_stations
from .sensor import MODULE_KEYS
from .texts import LABEL_WORDS, for_language

_LOGGER = logging.getLogger(__name__)

TITLE = "Netatmo Weather Station"


def _has_core_weather_entities(hass) -> bool:
    """Return True when the built-in integration has entities to take over."""
    return any(
        entry.disabled_by is None
        for entry in hass.config_entries.async_entries(CORE_DOMAIN)
    )


class _FreshToken:
    """The token of a sign-in that has no config entry yet."""

    def __init__(self, token: dict[str, Any]) -> None:
        """Store the token Netatmo just issued."""
        self.token = token

    async def async_ensure_token_valid(self) -> None:
        """Nothing to renew: the token is seconds old."""


class NetatmoWeatherFlowHandler(
    config_entry_oauth2_flow.AbstractOAuth2FlowHandler, domain=DOMAIN
):
    """Sign in with the user's own Netatmo app."""

    DOMAIN = DOMAIN
    VERSION = 1

    _oauth_data: dict[str, Any]
    _modules: list[Module]
    _position: int
    _names: dict[str, str]
    _take_over_modules: list[str]
    _take_over: bool
    _areas: list[str] | None

    @property
    def logger(self) -> logging.Logger:
        """Return the logger."""
        return _LOGGER

    @property
    def extra_authorize_data(self) -> dict[str, Any]:
        """Ask only for what a weather station needs."""
        return {"scope": " ".join(API_SCOPES)}

    async def async_step_reauth(
        self, entry_data: Mapping[str, Any]
    ) -> ConfigFlowResult:
        """Netatmo no longer accepts the token."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask before opening Netatmo's sign-in page."""
        if user_input is None:
            return self.async_show_form(step_id="reauth_confirm")
        return await self.async_step_user()

    async def async_oauth_create_entry(self, data: dict[str, Any]) -> ConfigFlowResult:
        """The sign-in worked."""
        if self.source == SOURCE_REAUTH:
            entry = self._get_reauth_entry()
            return self.async_update_reload_and_abort(
                entry, data={**entry.data, **data}
            )
        self._oauth_data = {**data, CONF_WEBHOOK_ID: webhook.async_generate_id()}
        self._names = {}
        self._take_over_modules = []
        self._position = 0
        try:
            self._modules = await self._async_modules(data)
        except NetatmoApiError as err:
            # Netatmo has short outages. The sign-in is not thrown away for
            # one: the devices keep the names of the Netatmo app.
            _LOGGER.info("Netatmo did not deliver the stations during setup: %s", err)
            self._modules = []
            if _has_core_weather_entities(self.hass):
                return await self.async_step_take_over()
            return await self._finish()
        return await self.async_step_device()

    async def _async_modules(self, data: dict[str, Any]) -> list[Module]:
        """Return the user's stations and modules, read with the new sign-in."""
        api = NetatmoApi(
            aiohttp_client.async_get_clientsession(self.hass),
            _FreshToken(data["token"]),
        )
        modules = parse_stations(await api.async_get_stations())
        return [
            module for module in modules.values() if module.module_type in MODULE_KEYS
        ]

    def _core_entities(self, module: Module) -> int:
        """Return how many entities the built-in integration has for a module."""
        if not _has_core_weather_entities(self.hass):
            return 0
        plan = async_plan(self.hass, {module.module_id: module.module_type}, [])
        return len(plan.entities)

    async def async_step_device(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Name one device, and say what happens to its existing entities."""
        if user_input is not None:
            module = self._modules[self._position]
            name = user_input[CONF_NAME].strip()
            if name and name != module.name:
                self._names[module.module_id] = name
            if user_input.get(CONF_EXISTING) == EXISTING_TAKE_OVER:
                self._take_over_modules.append(module.module_id)
            self._position += 1

        if self._position >= len(self._modules):
            if core_weather_areas(self.hass) and _has_core_weather_entities(self.hass):
                return await self.async_step_areas()
            return await self._finish()

        module = self._modules[self._position]
        existing = self._core_entities(module)
        schema: dict[Any, Any] = {
            vol.Required(CONF_NAME, default=module.name): selector.TextSelector()
        }
        if existing:
            schema[vol.Required(CONF_EXISTING, default=EXISTING_TAKE_OVER)] = (
                selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[EXISTING_TAKE_OVER, EXISTING_NEW],
                        translation_key="existing",
                        mode=selector.SelectSelectorMode.LIST,
                    )
                )
            )
        return self.async_show_form(
            step_id="device",
            data_schema=vol.Schema(schema),
            description_placeholders={
                "device": module.name,
                "model": MODEL_NAMES.get(module.module_type, module.module_type),
                "number": str(self._position + 1),
                "total": str(len(self._modules)),
            },
        )

    async def async_step_areas(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose the public weather areas to continue."""
        areas = core_weather_areas(self.hass)
        if user_input is not None:
            return await self._finish(areas=user_input.get(CONF_TAKE_OVER_AREAS, []))
        return self.async_show_form(
            step_id="areas",
            data_schema=vol.Schema(
                {
                    vol.Optional(
                        CONF_TAKE_OVER_AREAS, default=sorted(areas)
                    ): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=sorted(areas),
                            multiple=True,
                            mode=selector.SelectSelectorMode.LIST,
                        )
                    )
                }
            ),
        )

    async def async_step_take_over(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Offer to continue everything, when the devices could not be read."""
        if user_input is not None:
            return await self._finish(take_over=user_input[CONF_TAKE_OVER])
        return self.async_show_form(
            step_id="take_over",
            data_schema=vol.Schema(
                {vol.Required(CONF_TAKE_OVER, default=True): selector.BooleanSelector()}
            ),
        )

    async def _finish(
        self, *, take_over: bool = False, areas: list[str] | None = None
    ) -> ConfigFlowResult:
        """Everything about the devices is known: ask about the webhook last."""
        self._take_over = take_over
        self._areas = areas
        return await self.async_step_webhook()

    async def async_step_webhook(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose whether Netatmo sends events to this instance."""
        if user_input is not None:
            return self._create(
                take_over=self._take_over,
                areas=self._areas,
                use_webhook=bool(user_input[CONF_WEBHOOK]),
            )
        return self.async_show_form(
            step_id="webhook",
            data_schema=vol.Schema(
                {vol.Required(CONF_WEBHOOK, default=True): selector.BooleanSelector()}
            ),
        )

    def _create(
        self,
        *,
        take_over: bool = False,
        areas: list[str] | None = None,
        use_webhook: bool = True,
    ) -> ConfigFlowResult:
        core_areas = core_weather_areas(self.hass)
        if take_over:
            areas = list(core_areas)
        areas = [name for name in areas or [] if name in core_areas]
        options: dict[str, Any] = {}
        if not use_webhook:
            options[CONF_WEBHOOK] = False
        if areas:
            options[CONF_WEATHER_AREAS] = {name: core_areas[name] for name in areas}
        if self._names:
            options[CONF_DEVICE_NAMES] = dict(self._names)
        return self.async_create_entry(
            title=TITLE,
            data={
                **self._oauth_data,
                CONF_TAKE_OVER: take_over,
                CONF_TAKE_OVER_MODULES: list(self._take_over_modules),
                CONF_TAKE_OVER_AREAS: areas,
            },
            options=options,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Return the options flow."""
        return NetatmoWeatherOptionsFlow()


def _corners(latitude: float, longitude: float, radius: float) -> dict[str, float]:
    """Return the rectangle around a point that Netatmo's public API asks for."""
    lat_delta = radius / 111_320
    lon_delta = radius / (111_320 * max(math.cos(math.radians(latitude)), 0.01))
    return {
        CONF_LAT_NE: latitude + lat_delta,
        CONF_LON_NE: longitude + lon_delta,
        CONF_LAT_SW: latitude - lat_delta,
        CONF_LON_SW: longitude - lon_delta,
    }


def _circle(area: dict[str, Any]) -> dict[str, float]:
    """Return the circle the map shows for a stored area.

    An area set here is the square around its circle. One taken over from the
    built-in integration can be any rectangle; the circle then reaches its
    longer side.
    """
    latitude = (area[CONF_LAT_NE] + area[CONF_LAT_SW]) / 2
    longitude = (area[CONF_LON_NE] + area[CONF_LON_SW]) / 2
    height = (area[CONF_LAT_NE] - area[CONF_LAT_SW]) / 2 * 111_320
    width = (
        (area[CONF_LON_NE] - area[CONF_LON_SW])
        / 2
        * 111_320
        * max(math.cos(math.radians(latitude)), 0.01)
    )
    return {
        CONF_LATITUDE: latitude,
        CONF_LONGITUDE: longitude,
        CONF_RADIUS: round(max(height, width)),
    }


def _station_distance(hass: HomeAssistant, station: PublicStation) -> float | None:
    """Return how far a station is from home, in kilometres."""
    if station.latitude is None or station.longitude is None:
        return None
    metres = distance(
        hass.config.latitude, hass.config.longitude, station.latitude, station.longitude
    )
    return None if metres is None else metres / 1000


def _station_label(
    station: PublicStation, away: float | None, now: float, language: str
) -> str:
    """Describe a public station: how far, what it has, how old its data is."""
    words = for_language(LABEL_WORDS, language)
    comma = words["comma"]
    parts: list[str] = []
    if away is not None:
        parts.append(f"{away:.1f} {words['unit_km']}".replace(".", comma, 1))
    parts.append(station.city or "–")
    if station.temperature is not None:
        parts.append(f"{station.temperature:.1f} °C".replace(".", comma))
    if station.rain:
        parts.append(words["rain"])
    if station.wind:
        parts.append(words["wind"])
    if station.measured:
        minutes = max(0, int((now - station.measured) // 60))
        if minutes < 60:
            parts.append(words["minutes"].format(n=minutes))
        elif minutes < 48 * 60:
            parts.append(words["hours"].format(n=minutes // 60))
        else:
            parts.append(words["days"].format(n=minutes // 1440))
    # The end of the id tells apart stations that otherwise look the same.
    parts.append(f"… {station.station_id[-5:]}")
    return " · ".join(parts)


class NetatmoWeatherOptionsFlow(OptionsFlow):
    """Add, change and remove public weather areas, and exclude stations."""

    _area: str

    @property
    def _minutes_unit(self) -> str:
        """Return the unit after a number of minutes, in the instance's language."""
        return str(for_language(LABEL_WORDS, self.hass.config.language)["unit_minutes"])

    @property
    def _loaded(self) -> bool:
        """Return True while the entry runs; only then it has runtime data."""
        return self.config_entry.state is ConfigEntryState.LOADED

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose what to do."""
        areas = self.config_entry.options.get(CONF_WEATHER_AREAS, {})
        return self.async_show_menu(
            step_id="init",
            menu_options=(
                [
                    "station",
                    "interval",
                    "add_area",
                    "edit_area",
                    "exclude_stations",
                    "remove_area",
                ]
                if areas
                else ["station", "add_area"]
            ),
        )

    async def async_step_station(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose how often the station is asked, and whether it uses the webhook."""
        options = self.config_entry.options
        if user_input is not None:
            changed = {
                **options,
                CONF_INTERVAL_STATION: int(user_input[CONF_INTERVAL_STATION]),
                CONF_INTERVAL_MODULES: int(user_input[CONF_INTERVAL_MODULES]),
                CONF_WEBHOOK: bool(user_input[CONF_WEBHOOK]),
            }
            return self.async_create_entry(data=changed)
        return self.async_show_form(
            step_id="station",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_INTERVAL_STATION, default=station_interval(options)
                    ): selector.NumberSelector(
                        selector.NumberSelectorConfig(
                            min=0,
                            max=MAX_INTERVAL_STATION,
                            step=1,
                            unit_of_measurement=self._minutes_unit,
                            mode=selector.NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Required(
                        CONF_INTERVAL_MODULES, default=modules_interval(options)
                    ): selector.NumberSelector(
                        selector.NumberSelectorConfig(
                            min=MIN_INTERVAL_MODULES,
                            max=MAX_INTERVAL_MODULES,
                            step=1,
                            unit_of_measurement=self._minutes_unit,
                            mode=selector.NumberSelectorMode.BOX,
                        )
                    ),
                    vol.Required(
                        CONF_WEBHOOK, default=bool(options.get(CONF_WEBHOOK, True))
                    ): selector.BooleanSelector(),
                }
            ),
            description_placeholders={
                "planned": str(requests_planned(options)),
                "sent": (
                    str(self.config_entry.runtime_data.api.requests_last_hour)
                    if self._loaded
                    else "–"
                ),
                "limit": str(API_LIMIT_PER_HOUR),
            },
        )

    async def async_step_interval(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose how often Netatmo is asked for the public weather areas."""
        options = self.config_entry.options
        count = len(options.get(CONF_WEATHER_AREAS, {}))
        budget = area_budget(options)
        lowest = minimum_interval(count, budget)
        if user_input is not None:
            return self.async_create_entry(
                data={**options, CONF_INTERVAL: int(user_input[CONF_INTERVAL])}
            )
        current = options.get(CONF_INTERVAL, DEFAULT_INTERVAL)
        return self.async_show_form(
            step_id="interval",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_INTERVAL,
                        default=min(max(current, lowest), max(MAX_INTERVAL, lowest)),
                    ): selector.NumberSelector(
                        selector.NumberSelectorConfig(
                            min=lowest,
                            max=max(MAX_INTERVAL, lowest),
                            step=1,
                            unit_of_measurement=self._minutes_unit,
                            mode=selector.NumberSelectorMode.BOX,
                        )
                    )
                }
            ),
            description_placeholders={
                "budget": str(budget),
                "limit": str(API_LIMIT_PER_HOUR),
                "planned": str(requests_planned(options)),
                "table": " · ".join(
                    f"{number} → {minimum_interval(number, budget)} min"
                    for number in range(1, 7)
                ),
            },
        )

    async def async_step_exclude_stations(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose the area whose stations are to be looked at."""
        areas = self.config_entry.options.get(CONF_WEATHER_AREAS, {})
        if user_input is not None:
            self._area = user_input[CONF_AREA]
        elif len(areas) == 1:
            self._area = next(iter(areas))
        else:
            return self.async_show_form(
                step_id="exclude_stations",
                data_schema=vol.Schema(
                    {
                        vol.Required(CONF_AREA): selector.SelectSelector(
                            selector.SelectSelectorConfig(
                                options=sorted(areas),
                                mode=selector.SelectSelectorMode.LIST,
                            )
                        )
                    }
                ),
            )
        return await self.async_step_pick_stations()

    async def async_step_pick_stations(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Tick the stations that must not count, the nearest first."""
        areas = dict(self.config_entry.options.get(CONF_WEATHER_AREAS, {}))
        area = dict(areas[self._area])
        if user_input is not None:
            area[CONF_EXCLUDED] = sorted(user_input.get(CONF_EXCLUDED, []))
            areas[self._area] = area
            return self.async_create_entry(
                data={**self.config_entry.options, CONF_WEATHER_AREAS: areas}
            )

        if not self._loaded:
            return self.async_abort(reason="not_loaded")
        excluded = list(area.get(CONF_EXCLUDED) or [])
        coordinator = self.config_entry.runtime_data.areas.get(self._area)
        away = {
            station.station_id: _station_distance(self.hass, station)
            for station in (coordinator.stations if coordinator else [])
        }
        stations = sorted(
            coordinator.stations if coordinator else [],
            key=lambda station: (
                away[station.station_id] is None,
                away[station.station_id] or 0,
            ),
        )
        known = {station.station_id for station in stations}
        now = dt_util.utcnow().timestamp()
        language = self.hass.config.language
        options = [
            selector.SelectOptionDict(
                value=station.station_id,
                label=_station_label(
                    station, away[station.station_id], now, language
                ),
            )
            for station in stations
        ]
        # Excluded stations that do not report right now stay in the list.
        options.extend(
            selector.SelectOptionDict(value=station_id, label=f"… {station_id[-5:]}")
            for station_id in excluded
            if station_id not in known
        )
        if not options:
            return self.async_abort(reason="no_stations")
        return self.async_show_form(
            step_id="pick_stations",
            data_schema=vol.Schema(
                {
                    vol.Optional(CONF_EXCLUDED, default=excluded): (
                        selector.SelectSelector(
                            selector.SelectSelectorConfig(
                                options=options,
                                multiple=True,
                                mode=selector.SelectSelectorMode.DROPDOWN,
                            )
                        )
                    )
                }
            ),
            description_placeholders={
                "area": self._area,
                "total": str(len(stations)),
            },
        )

    async def async_step_add_area(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Add a public weather area."""
        areas = dict(self.config_entry.options.get(CONF_WEATHER_AREAS, {}))
        errors: dict[str, str] = {}
        if user_input is not None:
            name = user_input[CONF_AREA_NAME].strip()
            location = user_input[CONF_LOCATION]
            if not name:
                errors[CONF_AREA_NAME] = "name_missing"
            elif name in areas:
                errors[CONF_AREA_NAME] = "name_exists"
            else:
                areas[name] = {
                    CONF_AREA_NAME: name,
                    **_corners(
                        location[CONF_LATITUDE],
                        location[CONF_LONGITUDE],
                        location.get(CONF_RADIUS, DEFAULT_AREA_RADIUS),
                    ),
                    CONF_MODE: user_input[CONF_MODE],
                    CONF_SHOW_ON_MAP: True,
                    CONF_UUID: str(uuid.uuid4()),
                }
                return self.async_create_entry(
                    data={**self.config_entry.options, CONF_WEATHER_AREAS: areas}
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_AREA_NAME): selector.TextSelector(),
                vol.Required(
                    CONF_LOCATION,
                    default={
                        CONF_LATITUDE: self.hass.config.latitude,
                        CONF_LONGITUDE: self.hass.config.longitude,
                        CONF_RADIUS: DEFAULT_AREA_RADIUS,
                    },
                ): selector.LocationSelector(
                    selector.LocationSelectorConfig(radius=True)
                ),
                vol.Required(CONF_MODE, default="avg"): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=MODES,
                        translation_key="mode",
                        mode=selector.SelectSelectorMode.DROPDOWN,
                    )
                ),
            }
        )
        return self.async_show_form(
            step_id="add_area",
            data_schema=self.add_suggested_values_to_schema(schema, user_input),
            errors=errors,
        )

    async def async_step_edit_area(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Choose the area to change."""
        areas = self.config_entry.options.get(CONF_WEATHER_AREAS, {})
        if user_input is not None:
            self._area = user_input[CONF_AREA]
        elif len(areas) == 1:
            self._area = next(iter(areas))
        else:
            return self.async_show_form(
                step_id="edit_area",
                data_schema=vol.Schema(
                    {
                        vol.Required(CONF_AREA): selector.SelectSelector(
                            selector.SelectSelectorConfig(
                                options=sorted(areas),
                                mode=selector.SelectSelectorMode.LIST,
                            )
                        )
                    }
                ),
            )
        return await self.async_step_change_area()

    async def async_step_change_area(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Move or resize an area, or change how its values are calculated.

        The name stays: the entities are tied to it.
        """
        areas = dict(self.config_entry.options.get(CONF_WEATHER_AREAS, {}))
        area = dict(areas[self._area])
        shown = _circle(area)
        if user_input is not None:
            location = user_input[CONF_LOCATION]
            moved = {
                CONF_LATITUDE: location[CONF_LATITUDE],
                CONF_LONGITUDE: location[CONF_LONGITUDE],
                CONF_RADIUS: round(location.get(CONF_RADIUS, shown[CONF_RADIUS])),
            }
            # An untouched map leaves a taken-over rectangle as it is.
            if any(
                not math.isclose(moved[key], shown[key], abs_tol=tolerance)
                for key, tolerance in (
                    (CONF_LATITUDE, 1e-6),
                    (CONF_LONGITUDE, 1e-6),
                    (CONF_RADIUS, 1),
                )
            ):
                area.update(
                    _corners(
                        moved[CONF_LATITUDE], moved[CONF_LONGITUDE], moved[CONF_RADIUS]
                    )
                )
            area[CONF_MODE] = user_input[CONF_MODE]
            areas[self._area] = area
            return self.async_create_entry(
                data={**self.config_entry.options, CONF_WEATHER_AREAS: areas}
            )
        return self.async_show_form(
            step_id="change_area",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_LOCATION, default=shown
                    ): selector.LocationSelector(
                        selector.LocationSelectorConfig(radius=True)
                    ),
                    vol.Required(
                        CONF_MODE, default=area.get(CONF_MODE, "avg")
                    ): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=MODES,
                            translation_key="mode",
                            mode=selector.SelectSelectorMode.DROPDOWN,
                        )
                    ),
                }
            ),
            description_placeholders={"area": self._area},
        )

    async def async_step_remove_area(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Remove public weather areas."""
        areas = dict(self.config_entry.options.get(CONF_WEATHER_AREAS, {}))
        if user_input is not None:
            for name in user_input[CONF_WEATHER_AREAS]:
                areas.pop(name, None)
            return self.async_create_entry(
                data={**self.config_entry.options, CONF_WEATHER_AREAS: areas}
            )
        return self.async_show_form(
            step_id="remove_area",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_WEATHER_AREAS): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=sorted(areas),
                            multiple=True,
                            mode=selector.SelectSelectorMode.LIST,
                        )
                    )
                }
            ),
        )
