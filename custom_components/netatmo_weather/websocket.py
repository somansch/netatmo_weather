"""What the dashboard card reads, over Home Assistant's own websocket.

The card reads every figure it shows from the integration's entities. What it
asks for here is the frame around them: which modules belong to which station,
and which entity holds which value. The figures ride along for an entity that
has been disabled. Nothing in this file writes to Netatmo.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util

from .bundle import CARD_VERSION_DATA
from .const import DOMAIN, SIGNAL_ENTRY_LOADED, URL_WEATHER
from .coordinator import NetatmoConfigEntry, StationCoordinator
from .entity import module_unique_id
from .models import Module
from .sensor import MODULE_KEYS

# The connectivity sensor of every station and module.
_REACHABLE = "reachable"


def _loaded(hass: HomeAssistant) -> dict[str, NetatmoConfigEntry]:
    """Return the entries that are set up and running."""
    return {
        entry.entry_id: entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.state is ConfigEntryState.LOADED
    }


def _stations(coordinator: StationCoordinator) -> list[Module]:
    """Return the stations of an entry, without their modules."""
    return [
        module
        for module in (coordinator.data or {}).values()
        if module.parent_id is None
    ]


def _number(value: Any) -> int | float | None:
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return value
    return None


def _iso(seconds: Any) -> str | None:
    """Return Netatmo's seconds since 1970 as a point in time."""
    stamp = _number(seconds)
    if stamp is None or stamp <= 0:
        return None
    return dt_util.utc_from_timestamp(stamp).isoformat()


def _signal(strength: Any) -> int | None:
    """Return a signal in dBm. Netatmo sends it without the minus sign."""
    value = _number(strength)
    return None if value is None else -abs(int(value))


def _device(registry: er.EntityRegistry, module: Module) -> dict[str, Any]:
    """Describe one station or module the way the card reads it."""
    values = module.values
    sensors = {
        key: registry.async_get_entity_id(
            "sensor", DOMAIN, module_unique_id(module.module_id, key)
        )
        for key in MODULE_KEYS.get(module.module_type, ())
    }
    sensors[_REACHABLE] = registry.async_get_entity_id(
        "binary_sensor", DOMAIN, module_unique_id(module.module_id, _REACHABLE)
    )
    volts = _number(values.get("battery_voltage"))
    firmware = values.get("firmware")
    return {
        "id": module.module_id,
        "type": module.module_type,
        "name": module.name,
        "reachable": module.reachable,
        "signal": _signal(
            values.get("wifi_status")
            if module.parent_id is None
            else values.get("rf_status")
        ),
        "battery": _number(values.get("battery_percent")),
        "battery_voltage": None if volts is None else volts / 1000,
        "last_seen": _iso(values.get("last_seen")),
        "last_measurement": _iso(values.get("last_measurement")),
        "last_setup": _iso(values.get("last_setup")),
        "firmware": None if firmware is None else str(firmware),
        "sensors": sensors,
    }


def _snapshot(
    hass: HomeAssistant, entry: NetatmoConfigEntry, station_id: str | None
) -> dict[str, Any] | None:
    """Return one station with its modules, or None when it is not there."""
    coordinator = entry.runtime_data.station
    stations = _stations(coordinator)
    station = next(
        (item for item in stations if not station_id or item.module_id == station_id),
        None,
    )
    if station is None:
        return None
    registry = er.async_get(hass)
    modules = [
        module
        for module in (coordinator.data or {}).values()
        if module.parent_id == station.module_id and module.module_type in MODULE_KEYS
    ]
    return {
        "entry_id": entry.entry_id,
        "name": station.name,
        # Whether Netatmo delivers: recent data, as the entities go by.
        "ok": coordinator.fresh,
        "updated": coordinator.last_data.isoformat() if coordinator.last_data else None,
        "failures": coordinator.failures,
        "error": coordinator.last_error,
        "url": URL_WEATHER,
        "station": _device(registry, station),
        "modules": [_device(registry, module) for module in modules],
    }


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/stations"})
@callback
def websocket_stations(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The stations the card can be pointed at, each with its modules."""
    connection.send_result(
        msg["id"],
        [
            {
                "id": station.module_id,
                "name": station.name,
                "modules": [
                    {"id": module.module_id, "name": module.name}
                    for module in (entry.runtime_data.station.data or {}).values()
                    if module.parent_id == station.module_id
                    and module.module_type in MODULE_KEYS
                ],
            }
            for entry in _loaded(hass).values()
            for station in _stations(entry.runtime_data.station)
        ],
    )


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/subscribe", vol.Optional("station"): str}
)
@callback
def websocket_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """A station now, and again after every answer and webhook event.

    The subscription outlives the coordinator it reads from: an entry that is
    reloaded comes back with a new one, and the card moves over to it. An
    entry still setting up is waited for.
    """
    wanted = msg.get("station")
    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries or all(entry.disabled_by for entry in entries):
        connection.send_error(
            msg["id"], "not_found", "No Netatmo Weather Station entry is set up"
        )
        return
    loaded = _loaded(hass)
    if wanted and loaded and not any(
        station.module_id == wanted
        for entry in loaded.values()
        for station in _stations(entry.runtime_data.station)
    ):
        connection.send_error(
            msg["id"], "station_gone", "The station this card shows is not there"
        )
        return
    listening: list[Any] = []

    @callback
    def _attach(entry_id: str) -> None:
        entry = _loaded(hass).get(entry_id)
        if entry is None:
            return
        coordinator = entry.runtime_data.station
        if _snapshot(hass, entry, wanted) is None:
            return
        if listening:
            listening[0]()

        @callback
        def _send() -> None:
            if entry.state is not ConfigEntryState.LOADED:
                return
            snapshot = _snapshot(hass, entry, wanted)
            if snapshot is not None:
                connection.send_message(
                    websocket_api.event_message(msg["id"], snapshot)
                )

        listening[:] = [coordinator.async_add_listener(_send)]
        _send()

    unsub_signal = async_dispatcher_connect(hass, SIGNAL_ENTRY_LOADED, _attach)

    @callback
    def _unsubscribe() -> None:
        unsub_signal()
        if listening:
            listening[0]()

    connection.subscriptions[msg["id"]] = _unsubscribe
    connection.send_result(msg["id"])
    for entry_id in loaded:
        _attach(entry_id)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/card_version"})
@callback
def websocket_card_version(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The version the card is served under right now.

    The loader in an open page asks for it after Home Assistant has
    restarted, to fetch a newer card without anyone reloading the page.
    """
    connection.send_result(
        msg["id"], {"version": hass.data.get(CARD_VERSION_DATA) or 0}
    )


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands the card uses."""
    websocket_api.async_register_command(hass, websocket_stations)
    websocket_api.async_register_command(hass, websocket_subscribe)
    websocket_api.async_register_command(hass, websocket_card_version)
