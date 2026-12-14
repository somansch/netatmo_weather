"""Fetch the station and the public areas, and keep the last values on failures."""

from __future__ import annotations

import asyncio
from collections import deque
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import NetatmoApi, NetatmoApiError, NetatmoAuthError
from .const import (
    API_LIMIT_PER_HOUR,
    API_RESERVE,
    AREA_BUDGET_FLOOR,
    AREA_BUDGET_LOADING_ROOM,
    CONF_AREA_NAME,
    CONF_DEVICE_NAMES,
    CONF_EXCLUDED,
    CONF_HOME_IDS,
    CONF_INTERVAL,
    CONF_INTERVAL_MODULES,
    CONF_INTERVAL_STATION,
    CONF_LAT_NE,
    CONF_LAT_SW,
    CONF_LON_NE,
    CONF_LON_SW,
    CONF_MODE,
    CONF_WEATHER_AREAS,
    DEFAULT_INTERVAL,
    DEFAULT_INTERVAL_MODULES,
    DEFAULT_INTERVAL_STATION,
    DOMAIN,
    EVENT_LOG_SIZE,
    MAX_INTERVAL,
    MAX_INTERVAL_MODULES,
    MAX_INTERVAL_STATION,
    MIN_INTERVAL,
    MIN_INTERVAL_MODULES,
    RATE_LIMIT_PAUSE,
    RETRY_INTERVALS,
    STALE_AFTER,
    STATION_LATE_STEPS,
    STATION_MARGIN,
)
from .models import (
    PUBLIC_KEYS,
    PUBLIC_OLDEST,
    PUBLIC_RAIN_TREND,
    PUBLIC_STATIONS,
    PUBLIC_STATIONS_RAIN,
    PUBLIC_STATIONS_WIND,
    Module,
    PublicStation,
    aggregate,
    apply_event,
    apply_status,
    in_area,
    keep_newer,
    parse_public,
    parse_stations,
    public_stations,
    station_homes,
    trend,
    weight_key,
)

_LOGGER = logging.getLogger(__name__)

# Seconds until the second try when the very first request fails.
FIRST_RETRY_DELAY = 5


def _minutes(options: Any, key: str, default: int, lowest: int, highest: int) -> int:
    """Return a stored number of minutes, kept inside its range."""
    try:
        minutes = int(options.get(key, default))
    except (TypeError, ValueError):
        minutes = default
    return min(max(minutes, lowest), highest)


def station_interval(options: Any) -> int:
    """Return the minutes between two live readings of the station; 0 is off."""
    return _minutes(
        options, CONF_INTERVAL_STATION, DEFAULT_INTERVAL_STATION, 0, MAX_INTERVAL_STATION
    )


def modules_interval(options: Any) -> int:
    """Return the minutes between two requests for the modules and the rest."""
    return _minutes(
        options,
        CONF_INTERVAL_MODULES,
        DEFAULT_INTERVAL_MODULES,
        MIN_INTERVAL_MODULES,
        MAX_INTERVAL_MODULES,
    )


def station_requests(options: Any) -> int:
    """Return the requests an hour the station's two cycles need."""
    live = station_interval(options)
    return -(-60 // modules_interval(options)) + (-(-60 // live) if live else 0)


def area_budget(options: Any, loading: bool = False) -> int:
    """Return the requests an hour the public weather areas may plan with.

    It is what the station's two cycles leave of the limit; while the history
    is loaded for the first time, that needs room of its own.
    """
    budget = API_LIMIT_PER_HOUR - API_RESERVE - station_requests(options)
    if loading:
        budget -= AREA_BUDGET_LOADING_ROOM
    return max(budget, AREA_BUDGET_FLOOR)


def minimum_interval(areas: int, budget: int) -> int:
    """Return the shortest interval in minutes for this many areas.

    Every interval costs one request per area, and together they are planned
    within the budget of requests an hour.
    """
    return max(MIN_INTERVAL, -(-areas * 60 // budget))


def area_interval(options: Any, loading: bool = False) -> timedelta:
    """Return the interval the user chose, kept within what the areas allow."""
    areas = options.get(CONF_WEATHER_AREAS)
    try:
        minutes = int(options.get(CONF_INTERVAL, DEFAULT_INTERVAL))
    except (TypeError, ValueError):
        minutes = DEFAULT_INTERVAL
    lowest = minimum_interval(
        len(areas) if isinstance(areas, dict) else 0, area_budget(options, loading)
    )
    return timedelta(minutes=min(max(minutes, lowest), max(MAX_INTERVAL, lowest)))


def requests_planned(options: Any) -> int:
    """Return the requests an hour the settings lead to."""
    areas = options.get(CONF_WEATHER_AREAS)
    count = len(areas) if isinstance(areas, dict) else 0
    minutes = area_interval(options).total_seconds() / 60
    return station_requests(options) + round(count * 60 / minutes)


@dataclass
class WebhookState:
    """What is known about the webhook, for diagnostics."""

    status: str = "not_set_up"
    detail: str | None = None
    url_kind: str | None = None
    activated: bool = False
    events_received: int = 0
    events_rejected: int = 0
    last_event: datetime | None = None
    last_measurement: datetime | None = None
    # The addresses Netatmo holds for this app, and those this instance replaced.
    registered: list[str] = field(default_factory=list)
    replaced: list[str] = field(default_factory=list)
    # The last events as received; the diagnostics redact them.
    recent: deque[dict[str, Any]] = field(
        default_factory=lambda: deque(maxlen=EVENT_LOG_SIZE)
    )


def rate_limit_pause(err: NetatmoApiError) -> timedelta:
    """Return how long to wait after Netatmo refused a request as one too many.

    The limit is counted per hour, so asking again after two minutes only
    uses up more of it. If Netatmo names a time to wait, that one counts.
    """
    if err.retry_after:
        return timedelta(seconds=err.retry_after)
    return RATE_LIMIT_PAUSE


class _KeepLastCoordinator[_DataT](DataUpdateCoordinator[_DataT]):
    """Coordinator that keeps its data when a request fails.

    Netatmo's service has short outages several times a day. The station only
    measures every ten minutes anyway, so the last values stay on screen and
    the next request simply comes sooner. Only when nothing new arrived for
    STALE_AFTER do the entities turn unavailable.
    """

    config_entry: ConfigEntry
    _what: str

    def __init__(
        self, hass: HomeAssistant, entry: ConfigEntry, name: str, interval: timedelta
    ) -> None:
        """Set up the coordinator."""
        self.interval = interval
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} {name}",
            update_interval=self.interval,
        )
        self.last_data: datetime | None = None
        self.last_error: str | None = None
        self.failures = 0

    @property
    def fresh(self) -> bool:
        """Return True while the data is recent enough to be shown."""
        return (
            self.last_data is not None
            and dt_util.utcnow() - self.last_data < STALE_AFTER
        )

    def carry_over(self, earlier: _KeepLastCoordinator[_DataT]) -> None:
        """Start with the values the coordinator before a reload had.

        A reload must not empty the entities: Netatmo may turn the first
        request down, or the requests of the hour may be used up.
        """
        if earlier.data is None or not earlier.fresh:
            return
        self.data = earlier.data
        self.last_data = earlier.last_data

    async def _fetch(self) -> _DataT:
        raise NotImplementedError

    async def _fetch_patiently(self) -> _DataT:
        """Fetch, and ask a second time when there is nothing to show yet.

        Netatmo turns down single requests with "temporarily unavailable" and
        answers the next one. With old values on screen the next poll is soon
        enough; a new station or area would stay empty for minutes.
        """
        try:
            return await self._fetch()
        except NetatmoAuthError:
            raise
        except NetatmoApiError as err:
            if self.data is not None or err.rate_limited:
                raise
            await asyncio.sleep(FIRST_RETRY_DELAY)
            return await self._fetch()

    async def _async_update_data(self) -> _DataT:
        try:
            data = await self._fetch_patiently()
        except NetatmoAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except NetatmoApiError as err:
            self.failures += 1
            self.last_error = str(err)
            self.update_interval = min(
                RETRY_INTERVALS[min(self.failures, len(RETRY_INTERVALS)) - 1],
                self.interval,
            )
            if err.rate_limited:
                self.update_interval = rate_limit_pause(err)
            if self.data is None:
                raise UpdateFailed(str(err)) from err
            if self.failures == 1:
                _LOGGER.info(
                    "Netatmo did not deliver the %s (%s); keeping the last values",
                    self._what,
                    err,
                )
            return self.data

        if self.failures:
            _LOGGER.info(
                "Netatmo delivers the %s again after %d failed request(s)",
                self._what,
                self.failures,
            )
        self.failures = 0
        self.last_error = None
        self.update_interval = self.interval
        self.last_data = dt_util.utcnow()
        return data


class StationCoordinator(_KeepLastCoordinator[dict[str, Module]]):
    """The user's own station and modules, fed by the API and by webhook events."""

    _what = "station data"

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, api: NetatmoApi) -> None:
        """Set up the coordinator."""
        self.cycle = timedelta(minutes=modules_interval(entry.options))
        super().__init__(hass, entry, "station", self.cycle)
        self.api = api
        self.webhook = WebhookState()
        self.last_poll: datetime | None = None
        self._next_poll: datetime | None = None
        self._answer: dict[str, Module] | None = None
        self._sent_at: int | None = None
        self._late = 0
        # The station's own live values, read from the device every few minutes.
        self.live_interval = timedelta(minutes=station_interval(entry.options))
        self.live_last: datetime | None = None
        self.live_error: str | None = None
        self.live_failures = 0
        self._live_cancel: CALLBACK_TYPE | None = None
        homes = entry.data.get(CONF_HOME_IDS)
        self._homes: list[str] = (
            [home for home in homes if isinstance(home, str)]
            if isinstance(homes, list)
            else []
        )

    async def _async_update_data(self) -> dict[str, Module]:
        # Webhook events do not replace a request: they leave out the rain
        # sums, the day's extremes and the battery level, and they do not
        # come for every measurement.
        data = await super()._async_update_data()
        if not self.failures:
            # Planned from the answer itself: an event may have set a later
            # contact, and that says nothing about the next measurement.
            self.update_interval = self._until_next(self._answer or data)
        if self.update_interval is not None:
            self._next_poll = dt_util.utcnow() + self.update_interval
        return data

    def _until_next(self, data: dict[str, Module]) -> timedelta:
        """Return how long to wait until the station's next measurements.

        The stations say when they last sent. The next request comes shortly
        after the earliest station is due again; when an answer brings nothing
        new, the pauses grow.
        """
        sent = [
            int(stamp)
            for module in data.values()
            if module.parent_id is None
            and isinstance(
                stamp := module.values.get("last_seen")
                or module.values.get("last_measurement"),
                (int, float),
            )
        ]
        if not sent:
            return self.interval
        newest = max(sent)
        if newest != self._sent_at:
            self._sent_at = newest
            self._late = 0
        now = dt_util.utcnow().timestamp()
        waits = [
            wait
            for stamp in sent
            if (wait := stamp + (self.cycle + STATION_MARGIN).total_seconds() - now)
            > 0
        ]
        if waits:
            delay = timedelta(seconds=max(min(waits), 5))
        else:
            self._late += 1
            delay = STATION_LATE_STEPS[min(self._late, len(STATION_LATE_STEPS)) - 1]
        _LOGGER.debug(
            "Station sent %d s ago, next request in %d s",
            now - newest,
            delay.total_seconds(),
        )
        return delay

    async def _fetch(self) -> dict[str, Module]:
        devices = await self.api.async_get_stations()
        self.last_poll = dt_util.utcnow()
        names = self.config_entry.options.get(CONF_DEVICE_NAMES)
        self._answer = parse_stations(
            devices, self.data, names if isinstance(names, dict) else None
        )
        return keep_newer(self._answer, self.data)

    @callback
    def async_handle_event(self, payload: dict[str, Any]) -> None:
        """Take over the values of a webhook device event."""
        if self.data is None:
            return
        modules, measured = apply_event(self.data, payload)
        if modules == self.data:
            return
        if measured:
            now = dt_util.utcnow()
            self.webhook.last_measurement = now
            self.last_data = now
        self._async_take(modules)

    @callback
    def _async_take(self, modules: dict[str, Module]) -> None:
        """Show values that did not come from the regular request.

        Taking them over starts the wait for the next request anew; it must
        still come when it was due.
        """
        if self._next_poll is not None:
            self.update_interval = max(
                self._next_poll - dt_util.utcnow(), timedelta(seconds=5)
            )
        self.async_set_updated_data(modules)

    @callback
    def async_start_live(self) -> None:
        """Start reading the station's live values, if that is switched on."""
        if not self.live_interval or self._live_cancel is not None:
            return
        self._async_plan_live(self.live_interval)

    @callback
    def async_stop_live(self) -> None:
        """Stop reading the station's live values."""
        if self._live_cancel is not None:
            self._live_cancel()
            self._live_cancel = None

    @callback
    def _async_plan_live(self, delay: timedelta) -> None:
        self._live_cancel = async_call_later(
            self.hass, delay.total_seconds(), self._async_live_due
        )

    async def _async_live_due(self, _now: datetime) -> None:
        """Read the live values once, and plan the next reading."""
        self._live_cancel = None
        delay = self.live_interval
        try:
            await self._async_read_live()
        except NetatmoAuthError as err:
            # The regular request meets the same refusal and asks to sign in.
            self.live_error = str(err)
        except NetatmoApiError as err:
            self.live_failures += 1
            self.live_error = str(err)
            if err.rate_limited:
                delay = max(delay, rate_limit_pause(err))
            elif err.status in (400, 403, 404):
                # The home may be another one by now: look it up again.
                self._async_store_homes([])
            if self.live_failures == 1:
                _LOGGER.info(
                    "Netatmo did not deliver the station's live values (%s); "
                    "keeping the last values",
                    err,
                )
        else:
            if self.live_failures:
                _LOGGER.info(
                    "Netatmo delivers the station's live values again "
                    "after %d failed request(s)",
                    self.live_failures,
                )
            self.live_failures = 0
            self.live_error = None
        self._async_plan_live(delay)

    @callback
    def _async_store_homes(self, homes: list[str]) -> None:
        """Remember the homes of the stations, also over a restart."""
        self._homes = homes
        if self.config_entry.data.get(CONF_HOME_IDS) != homes:
            self.hass.config_entries.async_update_entry(
                self.config_entry,
                data={**self.config_entry.data, CONF_HOME_IDS: homes},
            )

    async def _async_read_live(self) -> None:
        """Ask the stations what they measure right now."""
        if self.data is None:
            return
        if not self._homes:
            stations = {
                module.module_id
                for module in self.data.values()
                if module.parent_id is None
            }
            homes = station_homes(await self.api.async_get_homes(), stations)
            if not homes:
                raise NetatmoApiError("No home holds the station")
            self._async_store_homes(homes)
        raw: list[dict[str, Any]] = []
        for home_id in self._homes:
            raw.extend(await self.api.async_get_home_status(home_id))
        if self.data is None:
            return
        modules, measured = apply_status(self.data, raw)
        if not measured:
            _LOGGER.debug("The live reading brought nothing newer")
            return
        now = dt_util.utcnow()
        self.live_last = now
        self.last_data = now
        self._async_take(modules)


class PublicAreaCoordinator(_KeepLastCoordinator[dict[str, Any]]):
    """The public stations inside one rectangle, reduced to one value each."""

    _what = "public weather data"

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        api: NetatmoApi,
        area: dict[str, Any],
    ) -> None:
        """Set up the coordinator."""
        super().__init__(
            hass, entry, f"area {area[CONF_AREA_NAME]}", area_interval(entry.options)
        )
        self.api = api
        self.area = area
        # Every station of the last answer, for choosing which to exclude.
        self.stations: list[PublicStation] = []

    @callback
    def make_room(self, loading: bool) -> None:
        """Ask less often while the history is loaded for the first time."""
        self.interval = area_interval(self.config_entry.options, loading)
        if not self.failures:
            self.update_interval = self.interval

    async def _fetch(self) -> dict[str, Any]:
        stations = await self.api.async_get_public(
            self.area[CONF_LAT_NE],
            self.area[CONF_LON_NE],
            self.area[CONF_LAT_SW],
            self.area[CONF_LON_SW],
        )
        mode = self.area.get(CONF_MODE, "avg")
        excluded = set(self.area.get(CONF_EXCLUDED) or [])
        # Netatmo also sends stations from outside the area.
        self.stations = [
            station
            for station in public_stations(stations)
            if in_area(
                self.area[CONF_LAT_NE],
                self.area[CONF_LON_NE],
                self.area[CONF_LAT_SW],
                self.area[CONF_LON_SW],
                station.latitude,
                station.longitude,
            )
        ]
        inside = {station.station_id for station in self.stations}
        stations = [
            station
            for station in stations
            if isinstance(station, dict) and station.get("_id") in inside
        ]
        values = parse_public(stations, excluded)
        data: dict[str, Any] = {
            key: aggregate(values[key], mode, key, values.get(weight_key(key)))
            for key in PUBLIC_KEYS
        }
        used = [s for s in self.stations if s.station_id not in excluded]
        times = [s.measured for s in used if s.measured]
        data[PUBLIC_STATIONS] = len(used)
        data[PUBLIC_STATIONS_RAIN] = len(values["rain"])
        data[PUBLIC_STATIONS_WIND] = len(values["windstrength"])
        data[PUBLIC_OLDEST] = min(times) if times else None
        before = self.data or {}
        data[PUBLIC_RAIN_TREND] = (
            trend(before.get("sum_rain_24"), data.get("sum_rain_24"))
            or before.get(PUBLIC_RAIN_TREND)
        )
        return data


@dataclass
class NetatmoRuntimeData:
    """Everything a loaded config entry owns."""

    api: NetatmoApi
    station: StationCoordinator
    areas: dict[str, PublicAreaCoordinator]
    options: dict[str, Any]
    history: Any = None  # HistoryLoader; typed loosely to avoid a circular import
    requests: Store[dict[str, Any]] | None = None


type NetatmoConfigEntry = ConfigEntry[NetatmoRuntimeData]
