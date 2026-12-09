"""Take over the weather entities of the integration built into Home Assistant.

History and statistics hang on the entity id. Handing the existing registry
entries to this integration, instead of creating new entities, keeps the ids,
the names, the areas, the settings and everything that refers to them.
"""

from __future__ import annotations

from dataclasses import dataclass
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryDisabler
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.entity import entity_sources

from .const import CONF_AREA_NAME, CONF_WEATHER_AREAS, CORE_DOMAIN, DOMAIN
from .entity import area_unique_id, module_unique_id
from .models import PUBLIC_KEYS
from .sensor import MODULE_KEYS

_LOGGER = logging.getLogger(__name__)


@dataclass
class TakeOverPlan:
    """What would move from the built-in integration to this one."""

    entities: list[er.RegistryEntry]
    devices: dict[str, str]  # device id -> identifier inside the built-in integration
    entry_ids: set[str]


@callback
def core_weather_areas(hass: HomeAssistant) -> dict[str, Any]:
    """Return the public weather areas set up in the built-in integration."""
    areas: dict[str, Any] = {}
    for entry in hass.config_entries.async_entries(CORE_DOMAIN):
        stored = entry.options.get(CONF_WEATHER_AREAS)
        if isinstance(stored, dict):
            areas.update(
                {
                    name: dict(area)
                    for name, area in stored.items()
                    if isinstance(area, dict) and area.get(CONF_AREA_NAME)
                }
            )
    return areas


@callback
def async_plan(
    hass: HomeAssistant, module_types: dict[str, str], area_names: list[str]
) -> TakeOverPlan:
    """Find the built-in integration's entities this integration provides too."""
    # Per platform, because the built-in integration uses "<id>-reachable" for
    # a sensor and for the connectivity binary sensor. Only the latter is kept.
    unique_ids: set[str] = set()
    connectivity: set[str] = set()
    device_keys: set[str] = set()
    for module_id, module_type in module_types.items():
        keys = MODULE_KEYS.get(module_type)
        if keys is None:
            continue
        device_keys.add(module_id)
        unique_ids.update(module_unique_id(module_id, key) for key in keys)
        connectivity.add(module_unique_id(module_id, "reachable"))
    for name in area_names:
        device_keys.add(name)
        unique_ids.update(area_unique_id(name, key) for key in PUBLIC_KEYS)

    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    entities: list[er.RegistryEntry] = []
    devices: dict[str, str] = {}
    for old in hass.config_entries.async_entries(CORE_DOMAIN):
        entities.extend(
            entity
            for entity in er.async_entries_for_config_entry(ent_reg, old.entry_id)
            if entity.platform == CORE_DOMAIN
            and (
                (entity.domain == "sensor" and entity.unique_id in unique_ids)
                or (
                    entity.domain == "binary_sensor"
                    and entity.unique_id in connectivity
                )
            )
        )
        for device in dr.async_entries_for_config_entry(dev_reg, old.entry_id):
            for domain, key in device.identifiers:
                if domain == CORE_DOMAIN and key in device_keys:
                    devices[device.id] = key

    return TakeOverPlan(
        entities=entities,
        devices=devices,
        entry_ids={
            entity.config_entry_id for entity in entities if entity.config_entry_id
        },
    )


async def async_take_over(
    hass: HomeAssistant,
    entry: ConfigEntry,
    module_types: dict[str, str],
    area_names: list[str],
    renamed: bool = False,
) -> int:
    """Move the entities and their devices to this integration.

    The built-in integration has to stop first, because Home Assistant only
    hands over entities that are not running. It is switched off, not deleted:
    whatever else it provides (thermostats, cameras) is back as soon as it is
    switched on again.

    With ``renamed`` the stations and modules lose the name the user gave them
    in Home Assistant, so that the name chosen during setup shows.
    """
    plan = async_plan(hass, module_types, area_names)
    if not plan.entities and not plan.devices:
        return 0

    for entry_id in plan.entry_ids:
        old = hass.config_entries.async_get_entry(entry_id)
        if old is not None and old.disabled_by is None:
            _LOGGER.info("Switching off the built-in Netatmo integration")
            await hass.config_entries.async_set_disabled_by(
                entry_id, ConfigEntryDisabler.USER
            )

    ent_reg = er.async_get(hass)
    dev_reg = dr.async_get(hass)
    running = entity_sources(hass)

    moved = 0
    for entity in plan.entities:
        current = ent_reg.async_get(entity.entity_id)
        if current is None or current.platform != CORE_DOMAIN:
            continue
        if entity.entity_id in running:
            _LOGGER.warning(
                "%s is still running in the built-in integration, not taken over",
                entity.entity_id,
            )
            continue
        ent_reg.async_update_entity_platform(
            entity.entity_id, DOMAIN, new_config_entry_id=entry.entry_id
        )
        if current.disabled_by in (
            er.RegistryEntryDisabler.CONFIG_ENTRY,
            # Here every entity is on by default, also those the built-in
            # integration created switched off. What the user switched off stays off.
            er.RegistryEntryDisabler.INTEGRATION,
        ):
            ent_reg.async_update_entity(entity.entity_id, disabled_by=None)
        moved += 1

    # The devices follow their entities. The other way round Home Assistant
    # would delete the entities that still belong to the old integration.
    for device_id, key in plan.devices.items():
        device = dev_reg.async_get(device_id)
        if device is None:
            continue
        identifiers = {
            identifier
            for identifier in device.identifiers
            if identifier[0] != CORE_DOMAIN
        } | {(DOMAIN, key)}
        _move_device(dev_reg, device, entry.entry_id, identifiers)
        if renamed and key in module_types and device.name_by_user:
            dev_reg.async_update_device(device.id, name_by_user=None)

    _LOGGER.info(
        "Took over %d entities on %d devices from the built-in Netatmo integration",
        moved,
        len(plan.devices),
    )
    return moved


def _move_device(
    dev_reg: dr.DeviceRegistry,
    device: dr.DeviceEntry,
    entry_id: str,
    identifiers: set[tuple[str, str]],
) -> None:
    """Hand a device to this integration's config entry."""
    try:
        dev_reg.async_update_device(
            device.id, new_config_entry_id=entry_id, new_identifiers=identifiers
        )
    except TypeError:
        # Home Assistant versions in which a device can belong to several entries.
        dev_reg.async_update_device(
            device.id, add_config_entry_id=entry_id, new_identifiers=identifiers
        )
        for old_entry_id in device.config_entries - {entry_id}:
            dev_reg.async_update_device(device.id, remove_config_entry_id=old_entry_id)
    moved = dev_reg.async_get(device.id)
    if moved is not None and moved.disabled_by is dr.DeviceEntryDisabler.CONFIG_ENTRY:
        dev_reg.async_update_device(device.id, disabled_by=None)
