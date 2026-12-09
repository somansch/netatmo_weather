"""Connectivity sensors of the Netatmo Weather Station integration."""

from __future__ import annotations

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import NetatmoConfigEntry
from .entity import NetatmoModuleEntity
from .sensor import MODULE_KEYS

PARALLEL_UPDATES = 0

CO2_CALIBRATING = "co2_calibrating"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: NetatmoConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up one connectivity sensor per station and module."""
    station = entry.runtime_data.station
    known: set[str] = set()

    @callback
    def add_new_modules() -> None:
        entities: list[BinarySensorEntity] = [
            NetatmoConnectivitySensor(station, module, "reachable")
            for module in (station.data or {}).values()
            if module.module_id not in known and module.module_type in MODULE_KEYS
        ]
        entities.extend(
            NetatmoCalibratingSensor(station, module, CO2_CALIBRATING)
            for module in (station.data or {}).values()
            if module.module_id not in known and module.module_type == "NAMain"
        )
        known.update((station.data or {}).keys())
        if entities:
            async_add_entities(entities)

    add_new_modules()
    entry.async_on_unload(station.async_add_listener(add_new_modules))


class NetatmoConnectivitySensor(NetatmoModuleEntity, BinarySensorEntity):
    """Whether Netatmo reaches the station or module."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    @property
    def is_on(self) -> bool | None:
        """Return True while the module is reachable."""
        module = self.module
        return module.reachable if module else None

    @property
    def available(self) -> bool:
        """Return True while recent data exists."""
        module = self.module
        return (
            module is not None
            and module.reachable is not None
            and self.coordinator.fresh
        )


class NetatmoCalibratingSensor(NetatmoModuleEntity, BinarySensorEntity):
    """Whether the station is calibrating its CO2 sensor right now."""

    _attr_translation_key = CO2_CALIBRATING
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def is_on(self) -> bool | None:
        """Return True while the calibration runs."""
        module = self.module
        value = module.values.get(CO2_CALIBRATING) if module else None
        return value if isinstance(value, bool) else None

    @property
    def available(self) -> bool:
        """Return True while recent data exists."""
        return self.is_on is not None and self.coordinator.fresh
