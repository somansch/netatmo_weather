"""Turn Netatmo answers and webhook events into plain values."""

from __future__ import annotations

from dataclasses import dataclass, field, replace
import math
from typing import Any

from .const import DEFAULT_NAMES

# Entity key -> the names Netatmo uses for that value. The first block is the
# spelling of /getstationsdata, the lower-case ones are what the status and
# webhook payloads use. A device event calls the pressure pressure_sea and
# pressure_abs, the trends trend_*, and the time of the measurement timestamp.
# Of its noise_avg and noise_current, noise_avg is the "Noise" of the API:
# in six events next to the API's values it was off by 5 dB in sum, the other
# by 17. /homestatus calls the time ts, the battery voltage battery_level and
# the firmware firmware_revision.
VALUE_SOURCES: dict[str, tuple[str, ...]] = {
    "temperature": ("Temperature", "temperature"),
    "temp_trend": ("temp_trend", "trend_temperature"),
    "co2": ("CO2", "co2"),
    "pressure": ("Pressure", "pressure", "pressure_sea"),
    "pressure_trend": ("pressure_trend", "trend_pressure"),
    "noise": ("Noise", "noise", "noise_avg"),
    "humidity": ("Humidity", "humidity"),
    "rain": ("Rain", "rain"),
    "sum_rain_1": ("sum_rain_1",),
    "sum_rain_24": ("sum_rain_24",),
    "battery_percent": ("battery_percent",),
    "windangle_value": ("WindAngle", "wind_angle"),
    "windstrength": ("WindStrength", "wind_strength"),
    "gustangle_value": ("GustAngle", "gust_angle"),
    "guststrength": ("GustStrength", "gust_strength"),
    "rf_status": ("rf_status", "rf_strength"),
    "wifi_status": ("wifi_status", "wifi_strength"),
    # What the built-in integration leaves out.
    "absolute_pressure": ("AbsolutePressure", "absolute_pressure", "pressure_abs"),
    "min_temp": ("min_temp",),
    "max_temp": ("max_temp",),
    "date_min_temp": ("date_min_temp",),
    "date_max_temp": ("date_max_temp",),
    "max_wind_strength": ("max_wind_str",),
    "max_wind_angle": ("max_wind_angle",),
    "date_max_wind": ("date_max_wind_str",),
    "last_measurement": ("time_utc", "timestamp", "ts"),
    "last_seen": ("last_seen", "last_status_store"),
    "last_setup": ("last_setup",),
    "battery_voltage": ("battery_vp", "battery_level"),
    "co2_calibrating": ("co2_calibrating",),
    "firmware": ("firmware", "firmware_revision"),
}

# Values that describe the link, not the weather: they do not count as a
# fresh measurement.
LINK_KEYS = {
    "rf_status",
    "wifi_status",
    "battery_percent",
    "battery_voltage",
    "last_seen",
    "last_setup",
    "co2_calibrating",
    "firmware",
}

# What a webhook event can bring newer than the API has it.
EVENT_KEYS = (
    "temperature",
    "temp_trend",
    "co2",
    "pressure",
    "pressure_trend",
    "absolute_pressure",
    "noise",
    "humidity",
    "rain",
    "last_measurement",
)

# What /homestatus has for a station but is left to the regular request: the
# pressure comes there as a whole number, without the decimal the API gives.
STATUS_SKIPPED = {"pressure"}

TEXT_KEYS = {"temp_trend", "pressure_trend"}
BOOL_KEYS = {"co2_calibrating"}


@dataclass(frozen=True)
class Module:
    """One station or one of its modules."""

    module_id: str
    module_type: str
    name: str
    parent_id: str | None = None
    reachable: bool | None = None
    values: dict[str, Any] = field(default_factory=dict)
    latitude: float | None = None
    longitude: float | None = None
    # The values an event or a live reading brought newer than the API has
    # them; the next answer of the API must not put its older ones in place.
    live: tuple[str, ...] = ()


def _is_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def extract_values(*sources: Any) -> dict[str, Any]:
    """Collect the known values from one or more Netatmo dictionaries."""
    found: dict[str, Any] = {}
    for source in sources:
        if not isinstance(source, dict):
            continue
        for key, names in VALUE_SOURCES.items():
            for name in names:
                value = source.get(name)
                if value is None:
                    continue
                if key in TEXT_KEYS:
                    if isinstance(value, str):
                        found[key] = value
                elif key in BOOL_KEYS:
                    if isinstance(value, bool):
                        found[key] = value
                elif _is_number(value):
                    found[key] = value
                break
    return found


def _location(device: dict[str, Any]) -> tuple[float | None, float | None]:
    """Return latitude and longitude of a station."""
    place = device.get("place")
    location = place.get("location") if isinstance(place, dict) else None
    if (
        isinstance(location, list)
        and len(location) == 2
        and all(_is_number(part) for part in location)
    ):
        return float(location[1]), float(location[0])
    return None, None


def _reachable(raw: dict[str, Any]) -> bool | None:
    value = raw.get("reachable")
    return value if isinstance(value, bool) else None


def _unique_names(
    modules: dict[str, Module], station_names: dict[str, str]
) -> dict[str, Module]:
    """Tell modules apart that carry the same name in the Netatmo app.

    Every module is called what the user called it there. Only where modules
    of different stations share a name does the station's name go in front.
    """
    stations: dict[str, set[str]] = {}
    for module in modules.values():
        stations.setdefault(module.name, set()).add(
            module.parent_id or module.module_id
        )
    result: dict[str, Module] = {}
    for module_id, module in modules.items():
        station = station_names.get(module.parent_id or module.module_id)
        if len(stations[module.name]) > 1 and station and station != module.name:
            module = replace(module, name=f"{station} {module.name}")
        result[module_id] = module
    return result


def parse_stations(
    devices: list[dict[str, Any]],
    previous: dict[str, Module] | None = None,
    names: dict[str, str] | None = None,
) -> dict[str, Module]:
    """Build the module table from a /getstationsdata answer.

    A module that is out of reach comes without measurements; its last values
    are kept so that nothing is lost when it returns. ``names`` holds the
    names the user gave during setup; they win over those of the Netatmo app.
    """
    previous = previous or {}
    modules: dict[str, Module] = {}
    station_names: dict[str, str] = {}
    for device in devices:
        if not isinstance(device, dict) or not isinstance(device.get("_id"), str):
            continue
        main_id = device["_id"]
        main_type = str(device.get("type") or "NAMain")
        main_name = str(
            device.get("module_name")
            or device.get("station_name")
            or DEFAULT_NAMES.get(main_type)
            or main_id
        )
        station_names[main_id] = str(device.get("station_name") or main_name)
        latitude, longitude = _location(device)
        old = previous.get(main_id)
        modules[main_id] = Module(
            module_id=main_id,
            module_type=str(device.get("type") or "NAMain"),
            name=main_name,
            reachable=_reachable(device),
            values={
                **(old.values if old else {}),
                **extract_values(device, device.get("dashboard_data")),
            },
            latitude=latitude,
            longitude=longitude,
        )
        for raw in device.get("modules") or []:
            if not isinstance(raw, dict) or not isinstance(raw.get("_id"), str):
                continue
            module_id = raw["_id"]
            old = previous.get(module_id)
            modules[module_id] = Module(
                module_id=module_id,
                module_type=str(raw.get("type") or ""),
                name=str(
                    raw.get("module_name")
                    or DEFAULT_NAMES.get(str(raw.get("type") or ""))
                    or module_id
                ),
                parent_id=main_id,
                reachable=_reachable(raw),
                values={
                    **(old.values if old else {}),
                    **extract_values(raw, raw.get("dashboard_data")),
                },
                latitude=latitude,
                longitude=longitude,
            )
    modules = _unique_names(modules, station_names)
    for module_id, name in (names or {}).items():
        if module_id in modules and name:
            modules[module_id] = replace(modules[module_id], name=name)
    return modules


def keep_newer(
    polled: dict[str, Module], before: dict[str, Module] | None
) -> dict[str, Module]:
    """Keep what an event or a live reading brought when the API's answer is older.

    Both are live readings; the API only knows the station's last regular
    measurement, which can lie before them. Only the values that came live
    are kept: what a live reading leaves out is taken from the answer.
    """
    if not before:
        return polled
    result = dict(polled)
    for module_id, module in polled.items():
        earlier = before.get(module_id)
        if earlier is None:
            continue
        kept: dict[str, Any] = {}
        live: tuple[str, ...] = ()
        new = module.values.get("last_measurement")
        known = earlier.values.get("last_measurement")
        if _is_number(new) and _is_number(known) and known > new:
            live = earlier.live or EVENT_KEYS
            kept = {
                key: earlier.values[key]
                for key in (*live, "last_measurement")
                if key in earlier.values
            }
        new = module.values.get("last_seen")
        known = earlier.values.get("last_seen")
        if _is_number(new) and _is_number(known) and known > new:
            kept["last_seen"] = known
        if kept:
            result[module_id] = replace(
                module, values={**module.values, **kept}, live=live
            )
    return result


def _outdated(module: Module, values: dict[str, Any]) -> bool:
    """Return True when an event is older than what the module already shows.

    Netatmo does not promise the order of its events and may send one twice.
    """
    for key in ("last_measurement", "last_seen"):
        new, known = values.get(key), module.values.get(key)
        if _is_number(new) and _is_number(known) and new < known:
            return True
    return False


def apply_event(
    modules: dict[str, Module], payload: dict[str, Any]
) -> tuple[dict[str, Module], bool]:
    """Merge a webhook device event into the module table.

    Returns the new table and whether the event carried a measurement.
    Modules the table does not know are ignored: they belong to other products.
    """
    extra = payload.get("extra_params")
    raw_modules = extra.get("modules") if isinstance(extra, dict) else None
    if not isinstance(raw_modules, list):
        return modules, False

    result = dict(modules)
    measured = False
    for raw in raw_modules:
        if not isinstance(raw, dict):
            continue
        module_id = raw.get("id") or raw.get("_id")
        module = result.get(module_id) if isinstance(module_id, str) else None
        if module is None:
            continue
        values = extract_values(raw, raw.get("dashboard_data"))
        reachable = _reachable(raw)
        if not values and reachable is None:
            continue
        if _outdated(module, values):
            continue
        # The station's event names no contact, but it reached Netatmo then.
        if "last_seen" not in values and _is_number(raw.get("timestamp")):
            values["last_seen"] = raw["timestamp"]
        live = module.live
        if any(key not in LINK_KEYS for key in values):
            measured = True
            # A module's event names no time of measurement; it sent just then.
            if "last_measurement" not in values and "last_seen" in values:
                values["last_measurement"] = values["last_seen"]
            live = tuple(sorted(key for key in values if key in EVENT_KEYS))
        result[module.module_id] = replace(
            module,
            values={**module.values, **values},
            reachable=module.reachable if reachable is None else reachable,
            live=live,
        )
    return result, measured


def apply_status(
    modules: dict[str, Module], raw_modules: list[dict[str, Any]]
) -> tuple[dict[str, Module], bool]:
    """Merge a /homestatus answer into the module table, for the stations only.

    A station reports what it measures at that moment. Its modules hand their
    measurements on every ten minutes, here as at the API, so they are left
    to the regular request. Returns the new table and whether a station
    brought a measurement.
    """
    result = dict(modules)
    measured = False
    for raw in raw_modules:
        module_id = raw.get("id") or raw.get("_id")
        module = result.get(module_id) if isinstance(module_id, str) else None
        if module is None or module.parent_id is not None:
            continue
        values = {
            key: value
            for key, value in extract_values(raw).items()
            if key not in STATUS_SKIPPED
        }
        if "last_measurement" not in values or _outdated(module, values):
            continue
        # The station answered itself at that moment.
        values["last_seen"] = max(
            values["last_measurement"], values.get("last_seen", 0)
        )
        if not any(key not in LINK_KEYS and key != "last_measurement" for key in values):
            continue
        measured = True
        result[module.module_id] = replace(
            module,
            values={**module.values, **values},
            live=tuple(sorted(key for key in values if key in EVENT_KEYS)),
        )
    return result, measured


def station_homes(
    homes: list[dict[str, Any]], station_ids: set[str]
) -> list[str]:
    """Return the ids of the homes that hold one of these stations."""
    found: list[str] = []
    for home in homes:
        home_id = home.get("id")
        modules = home.get("modules")
        if not isinstance(home_id, str) or not isinstance(modules, list):
            continue
        if any(
            isinstance(module, dict) and module.get("id") in station_ids
            for module in modules
        ):
            found.append(home_id)
    return found


# Public weather: entity key -> the measurement name in /getpublicdata.
PUBLIC_TYPED = {
    "temperature": "temperature",
    "humidity": "humidity",
    "pressure": "pressure",
}
PUBLIC_DIRECT = {
    "rain": "rain_live",
    "sum_rain_1": "rain_60min",
    "sum_rain_24": "rain_24h",
    "windangle_value": "wind_angle",
    "windstrength": "wind_strength",
    "gustangle_value": "gust_angle",
    "guststrength": "gust_strength",
}
PUBLIC_KEYS = (*PUBLIC_TYPED, *PUBLIC_DIRECT)
# Directions: averaged around the circle, so that 350° and 10° give north.
PUBLIC_ANGLES = {"windangle_value", "gustangle_value"}
# A direction counts by the strength of its wind: a strong wind says more
# about where the wind comes from than a light one, whose direction wanders.
PUBLIC_ANGLE_WEIGHTS = {
    "windangle_value": "wind_strength",
    "gustangle_value": "gust_strength",
}
# What Netatmo sends in place of a direction a wind gauge does not have: -1,
# and 359. Seen on 2026-12-09 around Poing: 8 of 17 wind gauges at exactly
# 359° with fresh measurements and 4 to 16 km/h of wind, none at 358°, 0° or
# 1° to 5°, while their neighbours and the weather services had the wind from
# the west - and two of them a gust from the west at the same moment.
NO_DIRECTION = 359


def weight_key(key: str) -> str:
    """Return where parse_public keeps the weights of a direction."""
    return f"{key}_weight"
# What describes the area's stations instead of the weather.
PUBLIC_STATIONS = "stations"
PUBLIC_STATIONS_RAIN = "stations_rain"
PUBLIC_STATIONS_WIND = "stations_wind"
PUBLIC_OLDEST = "oldest_measurement"
# Whether the day's rain of an area rose, fell or stayed since the last answer.
PUBLIC_RAIN_TREND = "sum_rain_24_trend"


def trend(previous: Any, current: Any) -> str | None:
    """Return whether a value rose, fell or stayed since the last answer."""
    if not _is_number(previous) or not _is_number(current):
        return None
    if current > previous:
        return "up"
    if current < previous:
        return "down"
    return "stable"


_METRES_PER_DEGREE = 111_320


def in_area(
    lat_ne: float,
    lon_ne: float,
    lat_sw: float,
    lon_sw: float,
    latitude: float | None,
    longitude: float | None,
) -> bool:
    """Return whether a place belongs to a public weather area.

    Netatmo answers with stations well outside the rectangle it was asked
    for, so the answer is cut down here. An area set up in this integration
    is a circle, stored as the square around it; that square is as high as
    it is wide, and then the circle inside it counts. Any other rectangle,
    like those of the built-in integration, counts as it is.
    """
    if latitude is None or longitude is None:
        return True
    if not (lat_sw <= latitude <= lat_ne and lon_sw <= longitude <= lon_ne):
        return False
    centre_lat = (lat_ne + lat_sw) / 2
    centre_lon = (lon_ne + lon_sw) / 2
    shrink = math.cos(math.radians(centre_lat))
    height = (lat_ne - lat_sw) / 2 * _METRES_PER_DEGREE
    width = (lon_ne - lon_sw) / 2 * _METRES_PER_DEGREE * shrink
    if height <= 0 or abs(width - height) > 0.01 * height:
        return True
    north = (latitude - centre_lat) * _METRES_PER_DEGREE
    east = (longitude - centre_lon) * _METRES_PER_DEGREE * shrink
    return math.hypot(north, east) <= height


@dataclass(frozen=True)
class PublicStation:
    """One public station of an area, as far as choosing between them needs."""

    station_id: str
    city: str | None
    altitude: float | None
    measured: int | None  # seconds since 1970 of its newest measurement
    temperature: float | None
    rain: bool
    wind: bool
    latitude: float | None = None
    longitude: float | None = None


def _measure_times(measure: dict[str, Any]) -> list[int]:
    """Return the times one block of measurements carries."""
    times: list[int] = []
    res = measure.get("res")
    if isinstance(res, dict):
        for key in res:
            try:
                times.append(int(key))
            except (TypeError, ValueError):
                continue
    for name in ("rain_timeutc", "wind_timeutc"):
        if _is_number(measure.get(name)):
            times.append(int(measure[name]))
    return times


def public_stations(stations: list[dict[str, Any]]) -> list[PublicStation]:
    """Describe every public station of an answer."""
    result: list[PublicStation] = []
    for station in stations:
        if not isinstance(station, dict) or not isinstance(station.get("_id"), str):
            continue
        measures = station.get("measures")
        if not isinstance(measures, dict):
            continue
        blocks = [block for block in measures.values() if isinstance(block, dict)]
        times = [time for block in blocks for time in _measure_times(block)]
        place = station.get("place") if isinstance(station.get("place"), dict) else {}
        temperature = parse_public([station])["temperature"]
        altitude = place.get("altitude")
        latitude, longitude = _location(station)
        result.append(
            PublicStation(
                station_id=station["_id"],
                city=place.get("city") if isinstance(place.get("city"), str) else None,
                altitude=float(altitude) if _is_number(altitude) else None,
                measured=max(times) if times else None,
                temperature=temperature[0] if temperature else None,
                rain=any("rain_live" in block for block in blocks),
                wind=any("wind_strength" in block for block in blocks),
                latitude=latitude,
                longitude=longitude,
            )
        )
    return result


def parse_public(
    stations: list[dict[str, Any]], excluded: set[str] | None = None
) -> dict[str, list[float]]:
    """Collect, per value, what every public station in the area reports.

    Stations the user excluded are left out.
    """
    values: dict[str, list[float]] = {key: [] for key in PUBLIC_KEYS}
    for key in PUBLIC_ANGLES:
        values[weight_key(key)] = []
    for station in stations:
        measures = station.get("measures") if isinstance(station, dict) else None
        if not isinstance(measures, dict):
            continue
        if excluded and station.get("_id") in excluded:
            continue
        for measure in measures.values():
            if not isinstance(measure, dict):
                continue
            types = measure.get("type")
            res = measure.get("res")
            if isinstance(types, list) and isinstance(res, dict) and res:
                try:
                    latest = res[max(res, key=int)]
                except (TypeError, ValueError):
                    continue
                if not isinstance(latest, list):
                    continue
                for name, value in zip(types, latest, strict=False):
                    for key, source in PUBLIC_TYPED.items():
                        if name == source and _is_number(value):
                            values[key].append(float(value))
            for key, source in PUBLIC_DIRECT.items():
                value = measure.get(source)
                if not _is_number(value):
                    continue
                if key in PUBLIC_ANGLES:
                    if value < 0 or value == NO_DIRECTION:
                        continue
                    strength = measure.get(PUBLIC_ANGLE_WEIGHTS[key])
                    values[weight_key(key)].append(
                        max(float(strength), 0.0) if _is_number(strength) else 0.0
                    )
                values[key].append(float(value))
    return values


def circular_mean(
    angles: list[float], weights: list[float] | None = None
) -> float | None:
    """Return the mean direction in degrees, or None when there is none.

    With weights every direction counts by its own: the strength of its wind.
    Without them, or when none of them is above zero, all count the same.
    Winds from opposite directions cancel out; then no direction is given.
    """
    if weights is None or len(weights) != len(angles) or not any(weights):
        weights = [1.0] * len(angles)
    east = sum(
        weight * math.sin(math.radians(angle))
        for angle, weight in zip(angles, weights, strict=True)
    )
    north = sum(
        weight * math.cos(math.radians(angle))
        for angle, weight in zip(angles, weights, strict=True)
    )
    if not angles or math.hypot(east, north) < 1e-6:
        return None
    return round(math.degrees(math.atan2(east, north)) % 360, 1) % 360


def aggregate(
    values: list[float],
    mode: str,
    key: str | None = None,
    weights: list[float] | None = None,
) -> float | None:
    """Reduce the stations' values to one, the way the area is set up.

    A direction has no highest or lowest value: it is always the mean
    direction, whatever the area is set to, weighted when weights are given.
    """
    if not values:
        return None
    if key in PUBLIC_ANGLES:
        return circular_mean(values, weights)
    if mode == "max":
        return max(values)
    if mode == "min":
        return min(values)
    return round(sum(values) / len(values), 1)
