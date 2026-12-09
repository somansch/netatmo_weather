"""Receive Netatmo's webhook events and register the address with Netatmo."""

from __future__ import annotations

import hashlib
import hmac
import json
import logging
from typing import Any
from urllib.parse import urlsplit

from aiohttp import web

from homeassistant.components import cloud, webhook
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import config_entry_oauth2_flow
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.network import NoURLAvailableError, get_url
from homeassistant.util import dt as dt_util

from .api import NetatmoApi, NetatmoApiError
from .const import (
    CONF_CLOUDHOOK_URL,
    CONF_WEBHOOK_ID,
    CONF_WEBHOOK_REGISTERED,
    DOMAIN,
    WEBHOOK_PORTS,
    WEBHOOK_RETRY_FIRST,
    WEBHOOK_RETRY_LONGEST,
)
from .coordinator import NetatmoConfigEntry, StationCoordinator, WebhookState

_LOGGER = logging.getLogger(__name__)

SIGNATURE_HEADER = "X-Netatmo-secret"
# Top-level fields of an event that identify the person or the home.
_PRIVATE_FIELDS = ("user_id", "home_id", "home_name", "device_id")


def _redacted(payload: dict[str, Any]) -> dict[str, Any]:
    """Return an event without the fields that identify the user."""
    return {
        key: ("**REDACTED**" if key in _PRIVATE_FIELDS else value)
        for key, value in payload.items()
    }


async def _client_secret(hass: HomeAssistant, entry: NetatmoConfigEntry) -> str | None:
    """Return the secret of the user's Netatmo app, which signs the events."""
    implementation = (
        await config_entry_oauth2_flow.async_get_config_entry_implementation(
            hass, entry
        )
    )
    secret = getattr(implementation, "client_secret", None)
    return secret if isinstance(secret, str) and secret else None


async def _webhook_url(
    hass: HomeAssistant, entry: NetatmoConfigEntry
) -> tuple[str | None, str]:
    """Return the public address Netatmo can call, and what kind it is."""
    webhook_id = entry.data[CONF_WEBHOOK_ID]
    if "cloud" in hass.config.components and cloud.async_active_subscription(hass):
        if CONF_CLOUDHOOK_URL not in entry.data:
            try:
                url = await cloud.async_get_or_create_cloudhook(hass, webhook_id)
            except cloud.CloudNotAvailable:
                return None, "cloud_unavailable"
            hass.config_entries.async_update_entry(
                entry, data={**entry.data, CONF_CLOUDHOOK_URL: url}
            )
        return entry.data[CONF_CLOUDHOOK_URL], "cloud"
    try:
        base = get_url(
            hass,
            allow_internal=False,
            allow_ip=False,
            require_ssl=True,
            prefer_external=True,
        )
    except NoURLAvailableError:
        return None, "no_external_url"
    if (urlsplit(base).port or 443) not in WEBHOOK_PORTS:
        return None, "port_not_accepted"
    return f"{base}{webhook.async_generate_path(webhook_id)}", "external"


async def async_setup_webhook(hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
    """Start listening, then tell Netatmo where to send the events."""
    station = entry.runtime_data.station
    secret = await _client_secret(hass, entry)

    async def handle(
        hass: HomeAssistant, webhook_id: str, request: web.Request
    ) -> web.Response:
        return await _async_handle(station, secret, request)

    webhook.async_register(
        hass,
        DOMAIN,
        "Netatmo Weather Station",
        entry.data[CONF_WEBHOOK_ID],
        handle,
        allowed_methods=["POST"],
    )
    entry.async_on_unload(
        lambda: webhook.async_unregister(hass, entry.data[CONF_WEBHOOK_ID])
    )

    state = station.webhook
    url, kind = await _webhook_url(hass, entry)
    state.url_kind = kind
    if url is None:
        state.status = "no_public_address"
        if kind == "port_not_accepted":
            _LOGGER.warning(
                "Netatmo only sends webhook events to the ports %s, and the "
                "external address of this instance uses another one; "
                "the station is read by polling only",
                ", ".join(str(port) for port in WEBHOOK_PORTS),
            )
        else:
            _LOGGER.info(
                "No public https address for this instance (%s); "
                "the station is read by polling only",
                kind,
            )
        return

    cancel_retry: CALLBACK_TYPE | None = None

    @callback
    def stop_retry() -> None:
        if cancel_retry is not None:
            cancel_retry()

    entry.async_on_unload(stop_retry)

    async def register(delay: float) -> None:
        """Tell Netatmo the address; try again later if it is only busy."""
        nonlocal cancel_retry
        cancel_retry = None
        err = await _async_register(entry, url)
        if err is None:
            # Remembered, so that the address can be taken back when the
            # webhook is switched off later.
            kind = "legacy" if state.status == "registered_legacy" else "v1"
            if entry.data.get(CONF_WEBHOOK_REGISTERED) != kind:
                hass.config_entries.async_update_entry(
                    entry, data={**entry.data, CONF_WEBHOOK_REGISTERED: kind}
                )
            return
        passing = err.status is None or err.rate_limited or err.status >= 500
        if not passing:
            _LOGGER.warning(
                "Netatmo did not accept the webhook address (%s); "
                "the station is read by polling only",
                err,
            )
            return
        _LOGGER.info(
            "Netatmo did not take the webhook address right now (%s); "
            "trying again in %d minutes",
            err,
            delay // 60,
        )

        async def again(_now: Any) -> None:
            await register(min(delay * 2, WEBHOOK_RETRY_LONGEST.total_seconds()))

        cancel_retry = async_call_later(hass, delay, again)

    await register(WEBHOOK_RETRY_FIRST.total_seconds())


async def _async_register(
    entry: NetatmoConfigEntry, url: str
) -> NetatmoApiError | None:
    """Register the address once. Returns the error, or None when it worked."""
    api = entry.runtime_data.api
    state = entry.runtime_data.station.webhook
    try:
        try:
            listed = await api.async_list_webhooks()
            state.registered = [_shown(item, url) for item in listed]
            if url not in listed:
                try:
                    await api.async_add_webhook(url)
                except NetatmoApiError as err:
                    if not _limit_reached(err):
                        raise
                    await _async_replace(api, state, listed, url)
                state.registered = [_shown(url, url)]
            state.status = "registered"
        except NetatmoApiError as err:
            if err.status not in (403, 404, 405):
                raise
            # The app may not use the new webhook API: fall back to the old call.
            _LOGGER.debug("New webhook API refused (%s), trying the old one", err)
            await api.async_add_webhook_legacy(url)
            state.status = "registered_legacy"
    except NetatmoApiError as err:
        state.status = "registration_failed"
        state.detail = str(err)
        return err
    state.detail = None
    return None


def _shown(address: str, own: str) -> str:
    """Return an address for the log and the diagnostics.

    The path of a webhook address is its password, so only the host is kept.
    """
    if address == own:
        return "this instance"
    return urlsplit(address).hostname or "unknown"


def _limit_reached(err: NetatmoApiError) -> bool:
    """Return True when Netatmo holds as many addresses as the app may have."""
    return err.status == 409 or "WH009" in str(err)


async def _async_replace(
    api: NetatmoApi, state: WebhookState, listed: list[str], url: str
) -> None:
    """Put this instance's address in the place of the ones Netatmo holds.

    Netatmo keeps an address until it is taken back, also when the instance
    behind it is long gone, and it refuses a new one while the app's places
    are taken. An address registered the older way is not in the list, so it
    is dropped as well.
    """
    for drop in (api.async_delete_webhooks, api.async_drop_webhook_legacy):
        try:
            await drop()
        except NetatmoApiError as err:
            _LOGGER.debug("Nothing taken back by %s (%s)", drop.__name__, err)
    await api.async_add_webhook(url)
    state.replaced = [_shown(item, url) for item in listed if item != url]
    _LOGGER.warning(
        "Netatmo had no free place for the webhook address of this instance; "
        "replaced the address(es) it held: %s",
        ", ".join(state.replaced) or "one that Netatmo does not list",
    )


def _own_url(hass: HomeAssistant, entry: NetatmoConfigEntry) -> str | None:
    """Return the address this instance registered, without creating one."""
    if CONF_CLOUDHOOK_URL in entry.data:
        return str(entry.data[CONF_CLOUDHOOK_URL])
    try:
        base = get_url(
            hass,
            allow_internal=False,
            allow_ip=False,
            require_ssl=True,
            prefer_external=True,
        )
    except NoURLAvailableError:
        return None
    return f"{base}{webhook.async_generate_path(entry.data[CONF_WEBHOOK_ID])}"


async def async_switch_off_webhook(
    hass: HomeAssistant, entry: NetatmoConfigEntry
) -> None:
    """The user switched the webhook off: take this instance's address back.

    Only the own address is taken back. Others stay as they are: they may
    belong to the built-in Netatmo integration, which the user keeps for
    other devices.
    """
    state = entry.runtime_data.station.webhook
    state.status = "switched_off"
    kind = entry.data.get(CONF_WEBHOOK_REGISTERED)
    if not kind:
        return
    api = entry.runtime_data.api
    url = _own_url(hass, entry)
    try:
        if kind == "legacy":
            await api.async_drop_webhook_legacy()
        else:
            listed = await api.async_list_webhooks()
            others = [item for item in listed if item != url]
            state.registered = [_shown(item, url or "") for item in others]
            if url in listed:
                if others:
                    await api.async_set_webhooks(others)
                else:
                    await api.async_delete_webhooks()
    except NetatmoApiError as err:
        state.detail = str(err)
        _LOGGER.info(
            "The webhook address of this instance could not be taken back at "
            "Netatmo (%s); trying again at the next start",
            err,
        )
        return
    _LOGGER.info("The webhook is switched off; its address is taken back at Netatmo")
    data = dict(entry.data)
    data.pop(CONF_WEBHOOK_REGISTERED, None)
    hass.config_entries.async_update_entry(entry, data=data)


async def async_remove_webhook(hass: HomeAssistant, entry: NetatmoConfigEntry) -> None:
    """Take the address back when the integration is removed."""
    if CONF_CLOUDHOOK_URL in entry.data and "cloud" in hass.config.components:
        try:
            await cloud.async_delete_cloudhook(hass, entry.data[CONF_WEBHOOK_ID])
        except cloud.CloudNotAvailable:
            pass


def _signature_ok(secret: str, body: bytes, signature: str | None) -> bool:
    """Check that an event was signed with the secret of the user's app."""
    if not signature:
        return False
    expected = hmac.new(secret.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature.strip().lower())


async def _async_handle(
    station: StationCoordinator, secret: str | None, request: web.Request
) -> web.Response:
    """Check and process one event. Netatmo expects an answer within 5 seconds."""
    state = station.webhook
    body = await request.read()
    if secret and not _signature_ok(secret, body, request.headers.get(SIGNATURE_HEADER)):
        state.events_rejected += 1
        _LOGGER.debug("Webhook call with a missing or wrong signature rejected")
        return web.Response(status=401)
    try:
        payload = json.loads(body)
    except ValueError:
        state.events_rejected += 1
        return web.Response(status=400)
    if not isinstance(payload, dict):
        state.events_rejected += 1
        return web.Response(status=400)

    state.events_received += 1
    state.last_event = dt_util.utcnow()
    state.recent.append(_redacted(payload))
    push_type = payload.get("push_type")
    _LOGGER.debug("Webhook event %s received", push_type)

    if push_type == "webhook_activation":
        state.activated = True
        state.status = "active"
    elif push_type == "webhook_deletion":
        state.activated = False
        state.status = "deleted_at_netatmo"
    elif push_type == "device_event":
        state.activated = True
        state.status = "active"
        station.async_handle_event(payload)
    # The webhook sensors show every event, not only those with values.
    station.async_update_listeners()
    return web.Response(status=200)
