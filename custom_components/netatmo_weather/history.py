"""Load the station's history from Netatmo into Home Assistant's statistics.

Netatmo keeps every hour since a station was set up. The hours Home Assistant
has no statistics for - the time before the integration, and gaps left by
outages - are filled from there. Hours that exist are never replaced.

A running total (the day's rain) is different: its statistics are a sum that
must not jump. There only the time before Home Assistant's first value is
loaded, and the existing sums are raised by what fell before, so that the
curve continues.

It runs once per module, in the background, one request a minute. Where it
stands is stored, so a restart continues instead of starting over.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import datetime
import logging
from typing import Any

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.models import (
    StatisticData,
    StatisticMeanType,
    StatisticMetaData,
)
from homeassistant.components.recorder.statistics import (
    STATISTIC_UNIT_TO_UNIT_CONVERTER,
    async_import_statistics,
    get_metadata,
    statistics_during_period,
)
from homeassistant.const import ATTR_UNIT_OF_MEASUREMENT
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .api import NetatmoApiError, NetatmoAuthError
from .const import (
    DOMAIN,
    HISTORY_BUDGET_WAIT,
    HISTORY_CEILING,
    HISTORY_CHUNK_HOURS,
    HISTORY_REQUEST_SPACING,
    HISTORY_RETRY_AFTER,
    HISTORY_SKIP_RECENT,
    RATE_LIMIT_PAUSE,
)
from .coordinator import NetatmoConfigEntry
from .entity import module_unique_id
from .models import Module

_LOGGER = logging.getLogger(__name__)

HOUR = 3600
STORAGE_VERSION = 1

MEAN = "mean"  # mean, lowest and highest value of the hour
VALUE = "value"  # one value for the hour
ANGLE = "angle"  # a direction, averaged around the circle
TOTAL = "total"  # what was added in the hour, for a running total


@dataclass(frozen=True)
class Series:
    """How the history of one value is asked for and stored."""

    types: tuple[str, ...]  # Netatmo's names, in the order they are read
    unit: str  # the unit Netatmo delivers
    kind: str = MEAN


# Entity key -> its history at Netatmo. The wind names are taken from
# Netatmo's documentation and were never tried on a real wind gauge.
HISTORY_TYPES: dict[str, Series] = {
    "temperature": Series(("temperature", "min_temp", "max_temp"), "°C"),
    "humidity": Series(("humidity", "min_hum", "max_hum"), "%"),
    "co2": Series(("co2", "min_co2", "max_co2"), "ppm"),
    "pressure": Series(("pressure", "min_pressure", "max_pressure"), "hPa"),
    "noise": Series(("noise", "min_noise", "max_noise"), "dB"),
    "rain": Series(("rain",), "mm", VALUE),
    # What fell in an hour, as a plain value.
    "sum_rain_1": Series(("sum_rain",), "mm", VALUE),
    "sum_rain_24": Series(("sum_rain",), "mm", TOTAL),
    "windstrength": Series(("windstrength",), "km/h", VALUE),
    "guststrength": Series(("guststrength",), "km/h", VALUE),
    "windangle_value": Series(("windangle",), "°", ANGLE),
    "gustangle_value": Series(("gustangle",), "°", ANGLE),
}
# Units that mean the same and need no conversion.
_SAME_UNIT = {"mbar": "hPa"}


def history_keys(module: Module, available: tuple[str, ...]) -> list[str]:
    """Return the values of a module whose history can be loaded."""
    return [key for key in available if key in HISTORY_TYPES]


def request_types(keys: list[str]) -> list[str]:
    """Return Netatmo's names for a request, each one once."""
    types: list[str] = []
    for key in keys:
        for name in HISTORY_TYPES[key].types:
            if name not in types:
                types.append(name)
    return types


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def build_rows(
    measurements: dict[int, list[Any]],
    keys: list[str],
    known: dict[str, set[int]],
    newest: int,
) -> dict[str, list[tuple[int, float, float, float]]]:
    """Turn one answer into the rows that are missing, per value.

    ``measurements`` holds, per hour, the values in the order of
    ``request_types``. ``known`` holds the hours Home Assistant already has.
    Hours that do not start on the full hour, or lie after ``newest``, are
    left out. A row is the hour, its value, the lowest and the highest.
    """
    types = request_types(keys)
    rows: dict[str, list[tuple[int, float, float, float]]] = {key: [] for key in keys}
    for start in sorted(measurements):
        values = measurements[start]
        if start % HOUR or start > newest:
            continue
        for key in keys:
            if start in known.get(key, ()):
                continue
            part = [
                values[index] if index < len(values) else None
                for index in (types.index(name) for name in HISTORY_TYPES[key].types)
            ]
            if not _is_number(part[0]):
                continue
            mean = float(part[0])
            low = float(part[1]) if len(part) > 1 and _is_number(part[1]) else mean
            high = float(part[2]) if len(part) > 2 and _is_number(part[2]) else mean
            # Netatmo's extremes do not always enclose its own mean.
            rows[key].append((start, mean, min(low, mean), max(high, mean)))
    return rows


def total_rows(
    rows: list[tuple[int, float, float, float]],
    running: dict[str, Any],
    before: int | None,
    day_of: Any,
) -> list[tuple[int, float, float]]:
    """Turn hourly amounts into the rows of a running total.

    Returns hour, the day's total so far (what the sensor showed) and the
    sum over all time. ``running`` carries both from one answer to the next.
    Only hours before ``before``, Home Assistant's first own value, are used.
    """
    result: list[tuple[int, float, float]] = []
    for start, amount, _low, _high in rows:
        if before is not None and start >= before:
            if start == before:
                running["junction"] = amount
            continue
        day = day_of(start)
        if running.get("day") != day:
            running["day"] = day
            running["day_sum"] = 0.0
        running["day_sum"] = round(running["day_sum"] + amount, 3)
        running["sum"] = round(running.get("sum", 0.0) + amount, 3)
        result.append((start, running["day_sum"], running["sum"]))
    return result


class HistoryLoader:
    """Fill the statistics of one config entry from Netatmo's history."""

    def __init__(self, hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
        """Set up the loader."""
        self.hass = hass
        self.entry = entry
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.history.{entry.entry_id}"
        )
        self.progress: dict[str, Any] = {}
        self._first_sum: dict[str, float | None] = {}

    async def async_run(self, module_keys: dict[str, tuple[str, ...]]) -> None:
        """Load the history of every module, one after the other."""
        self.progress = await self._store.async_load() or {}
        runtime = self.entry.runtime_data
        station = runtime.station
        work = [
            (module, keys, self.progress.setdefault(module.module_id, {}))
            for module in list((station.data or {}).values())
            if (keys := history_keys(module, module_keys.get(module.module_type, ())))
        ]
        # The first load takes hours and gets room of its own; the hours
        # missing since the last start are a request or two.
        first_load = any(not state.get("done") for _, _, state in work)
        if first_load:
            for area in runtime.areas.values():
                area.make_room(True)
        try:
            await self._run(work)
        finally:
            if first_load:
                for area in runtime.areas.values():
                    area.make_room(False)

    async def _run(self, work: list[tuple[Module, list[str], dict[str, Any]]]) -> None:
        for module, keys, state in work:
            state.pop("failed", None)
            try:
                await self._load_module(module, keys, state)
            except NetatmoAuthError:
                _LOGGER.info("History loading stopped: Netatmo wants a new sign-in")
                return
            except NetatmoApiError as err:
                _LOGGER.warning(
                    "Netatmo refused the history of %s: %s", module.name, err
                )
                state["failed"] = True
            except Exception:
                _LOGGER.exception("Loading the history of %s failed", module.name)
                state["failed"] = True
            await self._store.async_save(self.progress)

    def _entities(self, module: Module, keys: list[str]) -> dict[str, str]:
        """Return the enabled entities of a module, by key."""
        ent_reg = er.async_get(self.hass)
        result: dict[str, str] = {}
        for key in keys:
            entity_id = ent_reg.async_get_entity_id(
                "sensor", DOMAIN, module_unique_id(module.module_id, key)
            )
            entry = ent_reg.async_get(entity_id) if entity_id else None
            if entry is not None and entry.disabled_by is None:
                result[key] = entry.entity_id
        return result

    async def _request(self, module: Module, *args: Any, **kwargs: Any) -> dict:
        """Ask Netatmo, waiting through its short outages."""
        api = self.entry.runtime_data.api
        device_id = module.parent_id or module.module_id
        while True:
            # The history only takes what the regular requests leave over.
            while api.requests_last_hour >= HISTORY_CEILING:
                await asyncio.sleep(HISTORY_BUDGET_WAIT.total_seconds())
            try:
                return await api.async_get_measure(
                    device_id, module.module_id, *args, **kwargs
                )
            except NetatmoAuthError:
                raise
            except NetatmoApiError as err:
                if err.status and 400 <= err.status < 500 and not err.rate_limited:
                    # Netatmo does not know the request; asking again changes nothing.
                    raise
                _LOGGER.debug(
                    "History request for %s failed (%s), trying again later",
                    module.name,
                    err,
                )
                pause = RATE_LIMIT_PAUSE if err.rate_limited else HISTORY_RETRY_AFTER
                await asyncio.sleep(pause.total_seconds())

    async def _known_hours(
        self, entities: dict[str, str], first: int
    ) -> dict[str, set[int]]:
        """Return the hours Home Assistant has statistics for, per key."""
        start = dt_util.utc_from_timestamp(first)
        found = await get_instance(self.hass).async_add_executor_job(
            statistics_during_period,
            self.hass,
            start,
            None,
            set(entities.values()),
            "hour",
            None,
            {"mean", "sum"},
        )
        self._first_sum = {
            key: rows[0].get("sum")
            for key, entity_id in entities.items()
            if (rows := found.get(entity_id))
        }
        return {
            key: {int(row["start"]) for row in found.get(entity_id, [])}
            for key, entity_id in entities.items()
        }

    async def _metadata(self, entities: dict[str, str]) -> dict[str, StatisticMetaData]:
        """Return how each statistic is stored, existing or new."""
        stored = await get_instance(self.hass).async_add_executor_job(
            lambda: get_metadata(self.hass, statistic_ids=set(entities.values()))
        )
        result: dict[str, StatisticMetaData] = {}
        for key, entity_id in entities.items():
            if entity_id in stored:
                result[key] = stored[entity_id][1]
                continue
            # A new entity: use the unit it shows, which is the one Home
            # Assistant will compile its statistics in.
            state = self.hass.states.get(entity_id)
            registered = er.async_get(self.hass).async_get(entity_id)
            unit = (
                (state.attributes.get(ATTR_UNIT_OF_MEASUREMENT) if state else None)
                or (registered.unit_of_measurement if registered else None)
                or HISTORY_TYPES[key].unit
            )
            converter = STATISTIC_UNIT_TO_UNIT_CONVERTER.get(unit)
            kind = HISTORY_TYPES[key].kind
            result[key] = StatisticMetaData(
                mean_type={
                    TOTAL: StatisticMeanType.NONE,
                    ANGLE: StatisticMeanType.CIRCULAR,
                }.get(kind, StatisticMeanType.ARITHMETIC),
                has_sum=kind == TOTAL,
                name=None,
                source="recorder",
                statistic_id=entity_id,
                unit_class=converter.UNIT_CLASS if converter else None,
                unit_of_measurement=unit,
            )
        return result

    @staticmethod
    def _converter(key: str, unit: str | None):
        """Return a function from Netatmo's unit to the statistic's, or None."""
        source = HISTORY_TYPES[key].unit
        if unit is None or _SAME_UNIT.get(unit, unit) == source:
            return lambda value: value
        converter = STATISTIC_UNIT_TO_UNIT_CONVERTER.get(unit)
        if converter is None or source not in converter.VALID_UNITS:
            return None
        return lambda value: converter.convert(value, source, unit)

    async def _load_module(
        self, module: Module, keys: list[str], state: dict[str, Any]
    ) -> None:
        """Load one module, from its first hour at Netatmo up to now."""
        # A module loaded before only gets the hours missing since then. Its
        # running totals are left alone: Home Assistant continued them itself.
        gaps = bool(state.get("done")) and "next" in state
        if gaps:
            keys = [key for key in keys if HISTORY_TYPES[key].kind != TOTAL]
        entities = self._entities(module, keys)
        keys = [key for key in keys if key in entities]
        if not keys:
            return
        added_before = state.get("added", 0)
        metadata = await self._metadata(entities)
        convert = {}
        for key in list(keys):
            stored = metadata[key]
            convert[key] = self._converter(key, stored["unit_of_measurement"])
            reason = None
            if convert[key] is None:
                reason = f"its statistics use the unit {stored['unit_of_measurement']}"
            elif bool(stored.get("has_sum")) != (HISTORY_TYPES[key].kind == TOTAL):
                reason = "its statistics are of another kind"
            if reason:
                _LOGGER.info("History of %s is not loaded: %s", entities[key], reason)
                keys.remove(key)
        if not keys:
            state["done"] = True
            return

        types = request_types(keys)
        if "next" not in state:
            months = await self._request(module, types[:1], "1month", 0, limit=1)
            if not months:
                state["done"] = True
                return
            first = min(months)
            state["first"] = first - first % HOUR
            state["next"] = state["first"]
            state["added"] = 0
            await asyncio.sleep(HISTORY_REQUEST_SPACING.total_seconds())

        known = await self._known_hours(
            entities, state["next"] if gaps else state["first"]
        )
        totals = [key for key in keys if HISTORY_TYPES[key].kind == TOTAL]
        # A running total is only loaded up to Home Assistant's first value.
        # Remembered, because after the first answer the loaded hours are known too.
        before = (
            {}
            if gaps
            else state.setdefault(
                "before",
                {key: min(known[key]) if known[key] else None for key in totals},
            )
        )
        totals = [key for key in totals if key in before]
        running = {} if gaps else state.setdefault("totals", {})
        chunk = HISTORY_CHUNK_HOURS * HOUR
        _LOGGER.log(
            logging.DEBUG if gaps else logging.INFO,
            "Loading the history of %s from Netatmo, starting at %s",
            module.name,
            dt_util.utc_from_timestamp(state["next"]).date(),
        )

        def wanted(key: str, hour: int) -> bool:
            if key in before:
                return before[key] is None or hour <= before[key]
            return hour not in known[key]

        def day_of(start: int) -> str:
            return dt_util.as_local(dt_util.utc_from_timestamp(start)).date().isoformat()

        while True:
            newest = int(
                (dt_util.utcnow() - HISTORY_SKIP_RECENT).timestamp() // HOUR * HOUR
            )
            begin = state["next"]
            if begin > newest:
                break
            end = min(begin + chunk - HOUR, newest)
            hours = range(begin, end + HOUR, HOUR)
            if not any(wanted(key, hour) for key in keys for hour in hours):
                state["next"] = end + HOUR
                continue
            measurements = await self._request(
                module, types, "1hour", begin, end + HOUR, limit=HISTORY_CHUNK_HOURS
            )
            # Looked up again for every answer: an entity that got a new entity
            # ID meanwhile (an area was assigned) took its statistics along.
            entities = self._entities(module, keys)
            rows = build_rows(
                measurements,
                keys,
                {key: (set() if key in before else known[key]) for key in keys},
                newest,
            )
            for key, key_rows in rows.items():
                if key not in entities:
                    continue
                change = convert[key]
                if key in before:
                    data = [
                        StatisticData(
                            start=datetime.fromtimestamp(start, dt_util.UTC),
                            state=change(day_sum),
                            sum=change(total),
                        )
                        for start, day_sum, total in total_rows(
                            key_rows, running.setdefault(key, {}), before[key], day_of
                        )
                    ]
                elif HISTORY_TYPES[key].kind == ANGLE:
                    data = [
                        StatisticData(
                            start=datetime.fromtimestamp(start, dt_util.UTC),
                            mean=mean,
                            mean_weight=1.0,
                        )
                        for start, mean, _low, _high in key_rows
                    ]
                else:
                    data = [
                        StatisticData(
                            start=datetime.fromtimestamp(start, dt_util.UTC),
                            mean=change(mean),
                            min=change(low),
                            max=change(high),
                        )
                        for start, mean, low, high in key_rows
                    ]
                if not data:
                    continue
                async_import_statistics(
                    self.hass,
                    StatisticMetaData(**{**metadata[key], "statistic_id": entities[key]}),
                    data,
                )
                state["added"] = state.get("added", 0) + len(data)
            state["next"] = end + HOUR
            await self._store.async_save(self.progress)
            await asyncio.sleep(HISTORY_REQUEST_SPACING.total_seconds())

        for key in totals:
            total = running.get(key, {})
            entities = self._entities(module, keys)
            if key not in entities or before[key] is None or not total.get("sum") or total.get("raised"):
                continue
            # Let the existing sums continue where the loaded ones end.
            raise_by = convert[key](total["sum"] + total.get("junction", 0.0)) - (
                self._first_sum.get(key) or 0.0
            )
            get_instance(self.hass).async_adjust_statistics(
                entities[key],
                dt_util.utc_from_timestamp(before[key]),
                raise_by,
                metadata[key]["unit_of_measurement"] or HISTORY_TYPES[key].unit,
            )
            total["raised"] = True

        state["done"] = True
        if gaps:
            if (missing := state.get("added", 0) - added_before) > 0:
                _LOGGER.info(
                    "History of %s: %d missing hourly values added",
                    module.name,
                    missing,
                )
            return
        _LOGGER.info(
            "History of %s loaded: %d hourly values added",
            module.name,
            state.get("added", 0),
        )
