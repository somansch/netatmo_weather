"""Diagnostics of the Netatmo Weather Station integration."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .const import (
    CONF_CLOUDHOOK_URL,
    CONF_LAT_NE,
    CONF_LAT_SW,
    CONF_LON_NE,
    CONF_LON_SW,
    CONF_WEBHOOK_ID,
)
from .coordinator import NetatmoConfigEntry

TO_REDACT = {
    "token",
    "access_token",
    "refresh_token",
    CONF_WEBHOOK_ID,
    CONF_CLOUDHOOK_URL,
    CONF_LAT_NE,
    CONF_LAT_SW,
    CONF_LON_NE,
    CONF_LON_SW,
    "latitude",
    "longitude",
    "excluded",
    "home_ids",
}

# What identifies the person, the home or a device in a webhook event, at any
# depth: Netatmo can nest the account, the home and the modules.
TO_REDACT_EVENT = TO_REDACT | {
    "user",
    "user_id",
    "email",
    "mail",
    "home",
    "home_id",
    "home_name",
    "device_id",
    "module_id",
    "bridge",
    "id",
    "_id",
    "name",
    "station_name",
    "module_name",
    "coordinates",
    "location",
    "place",
}


def _time(value: Any) -> str | None:
    return value.isoformat() if value is not None else None


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: NetatmoConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    about = {
        "data": async_redact_data(dict(entry.data), TO_REDACT),
        "options": async_redact_data(dict(entry.options), TO_REDACT),
    }
    runtime = getattr(entry, "runtime_data", None)
    if runtime is None:
        return {"entry": about, "state": str(entry.state), "reason": entry.reason}
    station = runtime.station
    hook = station.webhook
    return {
        "entry": about,
        "station": {
            "last_data": _time(station.last_data),
            "last_poll": _time(station.last_poll),
            "failed_requests_in_a_row": station.failures,
            "last_error": station.last_error,
            "poll_interval_s": (
                station.update_interval.total_seconds()
                if station.update_interval
                else None
            ),
            "live_interval_s": station.live_interval.total_seconds(),
            "live_last": _time(station.live_last),
            "live_failed_requests_in_a_row": station.live_failures,
            "live_last_error": station.live_error,
            "modules": [
                async_redact_data(asdict(module), TO_REDACT)
                for module in (station.data or {}).values()
            ],
        },
        "webhook": {
            "status": hook.status,
            "detail": hook.detail,
            "address_kind": hook.url_kind,
            "registered_at_netatmo": list(hook.registered),
            "replaced": list(hook.replaced),
            "activated": hook.activated,
            "events_received": hook.events_received,
            "events_rejected": hook.events_rejected,
            "last_event": _time(hook.last_event),
            "last_measurement": _time(hook.last_measurement),
            "recent_events": [
                async_redact_data(event, TO_REDACT_EVENT) for event in hook.recent
            ],
        },
        "requests": {
            "last_hour": runtime.api.requests_last_hour,
            "refused_as_too_many_since": runtime.api.rate_limited_since,
            "last_refusal": runtime.api.rate_limit_error,
        },
        "history": dict(runtime.history.progress) if runtime.history else None,
        "areas": {
            name: {
                "last_data": _time(coordinator.last_data),
                "failed_requests_in_a_row": coordinator.failures,
                "last_error": coordinator.last_error,
                "values": coordinator.data,
            }
            for name, coordinator in runtime.areas.items()
        },
    }
