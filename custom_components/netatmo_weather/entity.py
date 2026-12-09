"""Base classes of the Netatmo Weather Station entities."""

from __future__ import annotations

from typing import Any

from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_AREA_NAME,
    DOMAIN,
    MANUFACTURER,
    MODEL_NAMES,
    URL_PUBLIC_WEATHER,
    URL_WEATHER,
)
from .coordinator import PublicAreaCoordinator, StationCoordinator
from .models import Module


def module_unique_id(module_id: str, key: str) -> str:
    """Return the unique id of a module value.

    Same scheme as the integration built into Home Assistant, so that its
    entities can be taken over one to one.
    """
    return f"{module_id}-{key}"


def area_unique_id(area_name: str, key: str) -> str:
    """Return the unique id of a public weather value (same scheme as above)."""
    return f"{area_name.replace(' ', '-')}-{key}"


def module_device_info(module: Module) -> dict[str, Any]:
    """Return how a station or module is described in the device registry."""
    info: dict[str, Any] = {
        "identifiers": {(DOMAIN, module.module_id)},
        "name": module.name,
        "manufacturer": MANUFACTURER,
        "model": MODEL_NAMES.get(module.module_type, module.module_type),
        "configuration_url": URL_WEATHER,
    }
    if (firmware := module.values.get("firmware")) is not None:
        info["sw_version"] = str(firmware)
    return info


def _find_device(coordinator: StationCoordinator, module_id: str) -> dr.DeviceEntry | None:
    """Return the registered device of a station."""
    dev_reg = dr.async_get(coordinator.hass)
    identifier = (DOMAIN, module_id)
    if hasattr(dev_reg, "async_get_device_by_identifier"):
        return dev_reg.async_get_device_by_identifier(
            identifier, coordinator.config_entry.entry_id
        )
    # Home Assistant versions before identifiers became per config entry.
    return dev_reg.async_get_device(identifiers={identifier})


class NetatmoModuleEntity(CoordinatorEntity[StationCoordinator]):
    """An entity of the station or one of its modules."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: StationCoordinator, module: Module, key: str) -> None:
        """Set up the entity."""
        super().__init__(coordinator)
        self._module_id = module.module_id
        self._key = key
        self._attr_unique_id = module_unique_id(module.module_id, key)
        info: dict[str, Any] = module_device_info(module)
        if module.parent_id and (
            parent := _find_device(coordinator, module.parent_id)
        ):
            info["via_device_id"] = parent.id
        self._attr_device_info = DeviceInfo(**info)

    @property
    def module(self) -> Module | None:
        """Return the current data of this entity's module."""
        return (self.coordinator.data or {}).get(self._module_id)


class NetatmoAreaEntity(CoordinatorEntity[PublicAreaCoordinator]):
    """An entity of a public weather area."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: PublicAreaCoordinator, key: str) -> None:
        """Set up the entity."""
        super().__init__(coordinator)
        area = coordinator.area
        name = area[CONF_AREA_NAME]
        self._key = key
        self._attr_unique_id = area_unique_id(name, key)
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, name)},
            name=name,
            manufacturer=MANUFACTURER,
            model="Public Weather station",
            configuration_url=URL_PUBLIC_WEATHER,
        )
