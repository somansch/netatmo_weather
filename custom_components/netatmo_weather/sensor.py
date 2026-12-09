"""Sensors of the Netatmo Weather Station integration.

Keys, units and state classes of the weather values match the integration
built into Home Assistant, so that taken-over entities keep their statistics.
Every entity is enabled by default. Signals are decibel values and states are
translated, as Home Assistant expects it.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import (
    RestoreSensor,
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import (
    DEGREE,
    PERCENTAGE,
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    EntityCategory,
    UnitOfElectricPotential,
    UnitOfPrecipitationDepth,
    UnitOfPressure,
    UnitOfSoundPressure,
    UnitOfSpeed,
    UnitOfTemperature,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import StateType
from homeassistant.util import dt as dt_util

try:
    from homeassistant.const import UnitOfRatio

    PARTS_PER_MILLION = UnitOfRatio.PARTS_PER_MILLION
except ImportError:  # Home Assistant before the unit moved
    from homeassistant.const import CONCENTRATION_PARTS_PER_MILLION

    PARTS_PER_MILLION = CONCENTRATION_PARTS_PER_MILLION

from .coordinator import NetatmoConfigEntry, PublicAreaCoordinator, StationCoordinator
from .entity import NetatmoAreaEntity, NetatmoModuleEntity
from .models import (
    PUBLIC_OLDEST,
    PUBLIC_RAIN_TREND,
    PUBLIC_STATIONS,
    PUBLIC_STATIONS_RAIN,
    PUBLIC_STATIONS_WIND,
    Module,
)

PARALLEL_UPDATES = 0


TRENDS = ["up", "stable", "down"]


def _signal(strength: Any) -> int | None:
    """Return a signal in dBm. Netatmo sends it without the minus sign."""
    if not isinstance(strength, (int, float)) or isinstance(strength, bool):
        return None
    return -abs(int(strength))


def _timestamp(seconds: Any) -> datetime | None:
    """Return a point in time from Netatmo's seconds since 1970."""
    if not isinstance(seconds, (int, float)) or isinstance(seconds, bool):
        return None
    if seconds <= 0:
        return None
    return dt_util.utc_from_timestamp(seconds)


def _trend(value: Any) -> str | None:
    """Return a trend Home Assistant has a translation for."""
    return value if value in TRENDS else None


@dataclass(frozen=True, kw_only=True)
class NetatmoSensorDescription(SensorEntityDescription):
    """Describes a sensor of a station or module."""

    value_fn: Callable[[Any], StateType | datetime] = lambda value: value


MODULE_SENSORS: dict[str, NetatmoSensorDescription] = {
    description.key: description
    for description in (
        NetatmoSensorDescription(
            key="temperature",
            native_unit_of_measurement=UnitOfTemperature.CELSIUS,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.TEMPERATURE,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="temp_trend",
            translation_key="temp_trend",
            device_class=SensorDeviceClass.ENUM,
            options=TRENDS,
            value_fn=_trend,
        ),
        NetatmoSensorDescription(
            key="co2",
            native_unit_of_measurement=PARTS_PER_MILLION,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.CO2,
        ),
        NetatmoSensorDescription(
            key="pressure",
            native_unit_of_measurement=UnitOfPressure.HPA,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.ATMOSPHERIC_PRESSURE,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="pressure_trend",
            translation_key="pressure_trend",
            device_class=SensorDeviceClass.ENUM,
            options=TRENDS,
            value_fn=_trend,
        ),
        NetatmoSensorDescription(
            key="noise",
            translation_key="noise",
            native_unit_of_measurement=UnitOfSoundPressure.DECIBEL,
            device_class=SensorDeviceClass.SOUND_PRESSURE,
            state_class=SensorStateClass.MEASUREMENT,
        ),
        NetatmoSensorDescription(
            key="humidity",
            native_unit_of_measurement=PERCENTAGE,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.HUMIDITY,
        ),
        NetatmoSensorDescription(
            key="rain",
            translation_key="rain",
            native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
            device_class=SensorDeviceClass.PRECIPITATION,
            state_class=SensorStateClass.MEASUREMENT,
        ),
        NetatmoSensorDescription(
            key="sum_rain_1",
            translation_key="sum_rain_1",
            # What fell in the last 60 minutes rises and falls, so it is a
            # measurement and not a total. The unit stays mm, as in the
            # built-in integration, so that its statistics carry on.
            native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
            device_class=SensorDeviceClass.PRECIPITATION,
            state_class=SensorStateClass.MEASUREMENT,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="sum_rain_24",
            translation_key="sum_rain_24",
            native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
            device_class=SensorDeviceClass.PRECIPITATION,
            state_class=SensorStateClass.TOTAL_INCREASING,
        ),
        NetatmoSensorDescription(
            key="battery_percent",
            entity_category=EntityCategory.DIAGNOSTIC,
            native_unit_of_measurement=PERCENTAGE,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.BATTERY,
        ),
        NetatmoSensorDescription(
            key="windangle_value",
            native_unit_of_measurement=DEGREE,
            state_class=SensorStateClass.MEASUREMENT_ANGLE,
            device_class=SensorDeviceClass.WIND_DIRECTION,
        ),
        NetatmoSensorDescription(
            key="windstrength",
            native_unit_of_measurement=UnitOfSpeed.KILOMETERS_PER_HOUR,
            device_class=SensorDeviceClass.WIND_SPEED,
            state_class=SensorStateClass.MEASUREMENT,
        ),
        NetatmoSensorDescription(
            key="gustangle_value",
            translation_key="gust_angle",
            native_unit_of_measurement=DEGREE,
            state_class=SensorStateClass.MEASUREMENT_ANGLE,
            device_class=SensorDeviceClass.WIND_DIRECTION,
        ),
        NetatmoSensorDescription(
            key="guststrength",
            translation_key="gust_strength",
            native_unit_of_measurement=UnitOfSpeed.KILOMETERS_PER_HOUR,
            device_class=SensorDeviceClass.WIND_SPEED,
            state_class=SensorStateClass.MEASUREMENT,
        ),
        NetatmoSensorDescription(
            key="rf_status",
            translation_key="rf_strength",
            entity_category=EntityCategory.DIAGNOSTIC,
            native_unit_of_measurement=SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
            device_class=SensorDeviceClass.SIGNAL_STRENGTH,
            state_class=SensorStateClass.MEASUREMENT,
            value_fn=_signal,
        ),
        NetatmoSensorDescription(
            key="wifi_status",
            translation_key="wifi_strength",
            entity_category=EntityCategory.DIAGNOSTIC,
            native_unit_of_measurement=SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
            device_class=SensorDeviceClass.SIGNAL_STRENGTH,
            state_class=SensorStateClass.MEASUREMENT,
            value_fn=_signal,
        ),
        # From here on: what the built-in integration does not offer.
        NetatmoSensorDescription(
            key="absolute_pressure",
            translation_key="absolute_pressure",
            native_unit_of_measurement=UnitOfPressure.HPA,
            state_class=SensorStateClass.MEASUREMENT,
            device_class=SensorDeviceClass.ATMOSPHERIC_PRESSURE,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="min_temp",
            translation_key="min_temp",
            native_unit_of_measurement=UnitOfTemperature.CELSIUS,
            device_class=SensorDeviceClass.TEMPERATURE,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="max_temp",
            translation_key="max_temp",
            native_unit_of_measurement=UnitOfTemperature.CELSIUS,
            device_class=SensorDeviceClass.TEMPERATURE,
            suggested_display_precision=1,
        ),
        NetatmoSensorDescription(
            key="date_min_temp",
            translation_key="date_min_temp",
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="date_max_temp",
            translation_key="date_max_temp",
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="max_wind_strength",
            translation_key="max_wind_strength",
            native_unit_of_measurement=UnitOfSpeed.KILOMETERS_PER_HOUR,
            device_class=SensorDeviceClass.WIND_SPEED,
        ),
        NetatmoSensorDescription(
            key="max_wind_angle",
            translation_key="max_wind_angle",
            native_unit_of_measurement=DEGREE,
            device_class=SensorDeviceClass.WIND_DIRECTION,
        ),
        NetatmoSensorDescription(
            key="date_max_wind",
            translation_key="date_max_wind",
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="last_measurement",
            translation_key="last_measurement",
            entity_category=EntityCategory.DIAGNOSTIC,
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="last_seen",
            translation_key="last_seen",
            entity_category=EntityCategory.DIAGNOSTIC,
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="last_setup",
            translation_key="last_setup",
            entity_category=EntityCategory.DIAGNOSTIC,
            device_class=SensorDeviceClass.TIMESTAMP,
            value_fn=_timestamp,
        ),
        NetatmoSensorDescription(
            key="battery_voltage",
            translation_key="battery_voltage",
            entity_category=EntityCategory.DIAGNOSTIC,
            native_unit_of_measurement=UnitOfElectricPotential.MILLIVOLT,
            suggested_unit_of_measurement=UnitOfElectricPotential.VOLT,
            suggested_display_precision=2,
            device_class=SensorDeviceClass.VOLTAGE,
            state_class=SensorStateClass.MEASUREMENT,
        ),
    )
}

_STATUS = ("last_measurement", "last_seen", "last_setup")
_BATTERY_MODULE = ("battery_percent", "battery_voltage", "rf_status", *_STATUS)
_DAY_TEMPERATURE = ("min_temp", "max_temp", "date_min_temp", "date_max_temp")

# Which values each kind of module has.
MODULE_KEYS: dict[str, tuple[str, ...]] = {
    "NAMain": (
        "temperature",
        "temp_trend",
        *_DAY_TEMPERATURE,
        "co2",
        "pressure",
        "absolute_pressure",
        "pressure_trend",
        "noise",
        "humidity",
        "wifi_status",
        *_STATUS,
    ),
    "NAModule1": (
        "temperature",
        "temp_trend",
        *_DAY_TEMPERATURE,
        "humidity",
        *_BATTERY_MODULE,
    ),
    "NAModule2": (
        "windangle_value",
        "windstrength",
        "gustangle_value",
        "guststrength",
        "max_wind_strength",
        "max_wind_angle",
        "date_max_wind",
        *_BATTERY_MODULE,
    ),
    "NAModule3": ("rain", "sum_rain_1", "sum_rain_24", *_BATTERY_MODULE),
    "NAModule4": (
        "temperature",
        "temp_trend",
        *_DAY_TEMPERATURE,
        "co2",
        "humidity",
        *_BATTERY_MODULE,
    ),
}

# Sensors of earlier versions and of the built-in integration that are gone:
# the connectivity binary sensor says whether a module is reachable, and the
# angle sensors show the compass direction themselves.
# Netatmo's "last_upgrade" stays at the set-up time, whatever the firmware.
REMOVED_KEYS = (
    "reachable",
    "windangle",
    "gustangle",
    "last_upgrade",
    "sum_rain_24_value",
)

# What the webhook delivers, on the station. Not part of the built-in integration.
WEBHOOK_EVENTS = "webhook_events"
WEBHOOK_LAST_EVENT = "webhook_last_event"
WEBHOOK_SENSORS: tuple[SensorEntityDescription, ...] = (
    SensorEntityDescription(
        key=WEBHOOK_EVENTS,
        translation_key=WEBHOOK_EVENTS,
        entity_category=EntityCategory.DIAGNOSTIC,
        state_class=SensorStateClass.TOTAL_INCREASING,
    ),
    SensorEntityDescription(
        key=WEBHOOK_LAST_EVENT,
        translation_key=WEBHOOK_LAST_EVENT,
        entity_category=EntityCategory.DIAGNOSTIC,
        device_class=SensorDeviceClass.TIMESTAMP,
    ),
)

# How many decimals a value shows by default, the same for a module and for
# a public weather area. A temperature shows one indoors and none outdoors.
DECIMALS: dict[str, int] = {
    "pressure": 0,
    "absolute_pressure": 0,
    "humidity": 0,
    "rain": 1,
    "sum_rain_1": 1,
    "sum_rain_24": 1,
    "windangle_value": 0,
    "gustangle_value": 0,
    "max_wind_angle": 0,
    "windstrength": 0,
    "guststrength": 0,
    "max_wind_strength": 0,
}
TEMPERATURES = ("temperature", "min_temp", "max_temp")
INDOOR_TYPES = ("NAMain", "NAModule4")


def decimals(key: str, indoors: bool) -> int | None:
    """Return the default number of decimals of a value, if it has one."""
    if key in TEMPERATURES:
        return 1 if indoors else 0
    return DECIMALS.get(key)


# How many requests went to Netatmo in the last 60 minutes, on the station.
API_REQUESTS = "api_requests"
API_REQUESTS_REFRESH = timedelta(minutes=1)
API_REQUESTS_SENSOR = SensorEntityDescription(
    key=API_REQUESTS,
    translation_key=API_REQUESTS,
    entity_category=EntityCategory.DIAGNOSTIC,
    state_class=SensorStateClass.MEASUREMENT,
)

PUBLIC_SENSORS: tuple[SensorEntityDescription, ...] = (
    SensorEntityDescription(
        key="temperature",
        native_unit_of_measurement=UnitOfTemperature.CELSIUS,
        state_class=SensorStateClass.MEASUREMENT,
        device_class=SensorDeviceClass.TEMPERATURE,
        suggested_display_precision=1,
    ),
    SensorEntityDescription(
        key="pressure",
        native_unit_of_measurement=UnitOfPressure.HPA,
        state_class=SensorStateClass.MEASUREMENT,
        device_class=SensorDeviceClass.ATMOSPHERIC_PRESSURE,
        suggested_display_precision=1,
    ),
    SensorEntityDescription(
        key="humidity",
        native_unit_of_measurement=PERCENTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        device_class=SensorDeviceClass.HUMIDITY,
    ),
    SensorEntityDescription(
        key="rain",
        translation_key="rain",
        native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
        device_class=SensorDeviceClass.PRECIPITATION,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key="sum_rain_1",
        translation_key="sum_rain_1",
        native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
        device_class=SensorDeviceClass.PRECIPITATION,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=1,
    ),
    SensorEntityDescription(
        key="sum_rain_24",
        translation_key="sum_rain_24",
        native_unit_of_measurement=UnitOfPrecipitationDepth.MILLIMETERS,
        device_class=SensorDeviceClass.PRECIPITATION,
        # A value over stations that come and go can fall, so it is a
        # measurement here and not a rising total as on the user's own gauge.
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=1,
    ),
    SensorEntityDescription(
        key="windangle_value",
        native_unit_of_measurement=DEGREE,
        state_class=SensorStateClass.MEASUREMENT_ANGLE,
        device_class=SensorDeviceClass.WIND_DIRECTION,
    ),
    SensorEntityDescription(
        key="windstrength",
        native_unit_of_measurement=UnitOfSpeed.KILOMETERS_PER_HOUR,
        device_class=SensorDeviceClass.WIND_SPEED,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key="gustangle_value",
        translation_key="gust_angle",
        native_unit_of_measurement=DEGREE,
        state_class=SensorStateClass.MEASUREMENT_ANGLE,
        device_class=SensorDeviceClass.WIND_DIRECTION,
    ),
    SensorEntityDescription(
        key="guststrength",
        translation_key="gust_strength",
        native_unit_of_measurement=UnitOfSpeed.KILOMETERS_PER_HOUR,
        device_class=SensorDeviceClass.WIND_SPEED,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key=PUBLIC_RAIN_TREND,
        translation_key=PUBLIC_RAIN_TREND,
        device_class=SensorDeviceClass.ENUM,
        options=TRENDS,
    ),
    # How many stations a value rests on, and how old their oldest value is.
    SensorEntityDescription(
        key=PUBLIC_STATIONS,
        translation_key=PUBLIC_STATIONS,
        entity_category=EntityCategory.DIAGNOSTIC,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key=PUBLIC_STATIONS_RAIN,
        translation_key=PUBLIC_STATIONS_RAIN,
        entity_category=EntityCategory.DIAGNOSTIC,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key=PUBLIC_STATIONS_WIND,
        translation_key=PUBLIC_STATIONS_WIND,
        entity_category=EntityCategory.DIAGNOSTIC,
        state_class=SensorStateClass.MEASUREMENT,
    ),
    SensorEntityDescription(
        key=PUBLIC_OLDEST,
        translation_key=PUBLIC_OLDEST,
        entity_category=EntityCategory.DIAGNOSTIC,
        device_class=SensorDeviceClass.TIMESTAMP,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: NetatmoConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the sensors, and add those of modules that appear later."""
    runtime = entry.runtime_data
    station = runtime.station
    known: set[str] = set()

    @callback
    def add_new_modules() -> None:
        entities: list[SensorEntity] = [
            NetatmoModuleSensor(station, module, MODULE_SENSORS[key])
            for module in (station.data or {}).values()
            if module.module_id not in known
            for key in MODULE_KEYS.get(module.module_type, ())
        ]
        entities.extend(
            NetatmoWebhookSensor(station, module, description)
            for module in (station.data or {}).values()
            if module.module_id not in known and module.module_type == "NAMain"
            for description in WEBHOOK_SENSORS
        )
        entities.extend(
            NetatmoRequestsSensor(station, module, API_REQUESTS_SENSOR)
            for module in (station.data or {}).values()
            if module.module_id not in known and module.module_type == "NAMain"
        )
        known.update((station.data or {}).keys())
        if entities:
            async_add_entities(entities)

    add_new_modules()
    entry.async_on_unload(station.async_add_listener(add_new_modules))

    async_add_entities(
        NetatmoPublicSensor(coordinator, description)
        for coordinator in runtime.areas.values()
        for description in PUBLIC_SENSORS
    )


class NetatmoModuleSensor(NetatmoModuleEntity, SensorEntity):
    """A value of the station or one of its modules."""

    entity_description: NetatmoSensorDescription

    def __init__(
        self,
        coordinator: StationCoordinator,
        module: Module,
        description: NetatmoSensorDescription,
    ) -> None:
        """Set up the sensor."""
        super().__init__(coordinator, module, description.key)
        self.entity_description = description
        places = decimals(description.key, module.module_type in INDOOR_TYPES)
        if places is not None:
            self._attr_suggested_display_precision = places

    @property
    def native_value(self) -> StateType | datetime:
        """Return the value."""
        module = self.module
        if module is None:
            return None
        return self.entity_description.value_fn(module.values.get(self._key))

    @property
    def available(self) -> bool:
        """Return True while a recent value exists."""
        module = self.module
        if module is None or not self.coordinator.fresh:
            return False
        if self.entity_description.entity_category is EntityCategory.DIAGNOSTIC:
            # When a module was last seen matters most while it is out of reach.
            return self.native_value is not None
        return module.reachable is not False and self.native_value is not None


class NetatmoWebhookSensor(NetatmoModuleEntity, RestoreSensor):
    """How many webhook events arrived, or when the last one did.

    Both carry on from their last value after a restart.
    """

    def __init__(
        self,
        coordinator: StationCoordinator,
        module: Module,
        description: SensorEntityDescription,
    ) -> None:
        """Set up the sensor."""
        super().__init__(coordinator, module, description.key)
        self.entity_description = description
        self._restored: StateType | datetime = None

    async def async_added_to_hass(self) -> None:
        """Read the value from before the restart."""
        await super().async_added_to_hass()
        if (last := await self.async_get_last_sensor_data()) is not None:
            self._restored = last.native_value

    @property
    def native_value(self) -> StateType | datetime:
        """Return the value."""
        hook = self.coordinator.webhook
        if self._key == WEBHOOK_LAST_EVENT:
            if hook.last_event is not None:
                return hook.last_event
            return self._restored if isinstance(self._restored, datetime) else None
        before = self._restored if isinstance(self._restored, (int, float)) else 0
        return int(before) + hook.events_received

    @property
    def available(self) -> bool:
        """Return True: these describe the integration, not the station."""
        return True

    @property
    def extra_state_attributes(self) -> None:
        """Return no attributes."""
        return None


class NetatmoRequestsSensor(NetatmoModuleEntity, SensorEntity):
    """How many requests went to Netatmo in the last 60 minutes.

    Counts every request of the integration: the station, the public weather
    areas, the history and the webhook registration. The count is kept over
    a restart.
    """

    def __init__(
        self,
        coordinator: StationCoordinator,
        module: Module,
        description: SensorEntityDescription,
    ) -> None:
        """Set up the sensor."""
        super().__init__(coordinator, module, description.key)
        self.entity_description = description

    async def async_added_to_hass(self) -> None:
        """Keep the value moving between the answers of the station."""
        await super().async_added_to_hass()

        @callback
        def refresh(_now: datetime) -> None:
            self.async_write_ha_state()

        self.async_on_remove(
            async_track_time_interval(self.hass, refresh, API_REQUESTS_REFRESH)
        )

    @property
    def native_value(self) -> int:
        """Return the number of requests."""
        return self.coordinator.api.requests_last_hour

    @property
    def available(self) -> bool:
        """Return True: this describes the integration, not the station."""
        return True


class NetatmoPublicSensor(NetatmoAreaEntity, SensorEntity):
    """A value of a public weather area."""

    def __init__(
        self,
        coordinator: PublicAreaCoordinator,
        description: SensorEntityDescription,
    ) -> None:
        """Set up the sensor."""
        super().__init__(coordinator, description.key)
        self.entity_description = description
        if (places := decimals(description.key, False)) is not None:
            self._attr_suggested_display_precision = places

    @property
    def native_value(self) -> StateType | datetime:
        """Return the value."""
        value = (self.coordinator.data or {}).get(self._key)
        if self.entity_description.device_class is SensorDeviceClass.TIMESTAMP:
            return _timestamp(value)
        return value

    @property
    def available(self) -> bool:
        """Return True while a recent value exists."""
        return self.coordinator.fresh and self.native_value is not None
