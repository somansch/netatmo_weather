"""Small client for the parts of the Netatmo API a weather station needs."""

from __future__ import annotations

import asyncio
from collections import deque
from collections.abc import Callable
import logging
import time
from typing import Any

import aiohttp

from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryNotReady
from homeassistant.helpers import config_entry_oauth2_flow

from .const import API_BASE, API_TIMEOUT, ERROR_USAGE_REACHED

_LOGGER = logging.getLogger(__name__)


class NetatmoApiError(Exception):
    """Netatmo did not answer, or answered with an error."""

    def __init__(
        self,
        message: str,
        status: int | None = None,
        *,
        code: int | None = None,
        retry_after: float | None = None,
    ) -> None:
        """Keep the HTTP status and Netatmo's own error code next to the message."""
        super().__init__(message)
        self.status = status
        self.code = code
        self.retry_after = retry_after

    @property
    def rate_limited(self) -> bool:
        """Return True when Netatmo refused because too many requests came.

        Netatmo answers with HTTP 429, or with its error code 26 ("User usage
        reached") under another status.
        """
        return self.status == 429 or self.code == ERROR_USAGE_REACHED


class NetatmoAuthError(NetatmoApiError):
    """Netatmo refused the access token."""


class NetatmoApi:
    """Talk to api.netatmo.com with the token of a config entry."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        oauth_session: config_entry_oauth2_flow.OAuth2Session,
    ) -> None:
        """Store the sessions."""
        self._session = session
        self._oauth_session = oauth_session
        # When each request of the last hour went out (clock time, so that
        # the count can be kept over a restart).
        self._sent: deque[int] = deque()
        self.on_request: Callable[[], None] | None = None
        # Called once when Netatmo starts to refuse requests as too many.
        self.on_rate_limit: Callable[[NetatmoApiError, str], None] | None = None
        self.rate_limited_since: int | None = None
        self.rate_limit_error: str | None = None

    @property
    def requests_last_hour(self) -> int:
        """Return how many requests went to Netatmo in the last 60 minutes."""
        limit = time.time() - 3600
        while self._sent and self._sent[0] < limit:
            self._sent.popleft()
        return len(self._sent)

    @property
    def sent(self) -> list[int]:
        """Return when the requests of the last hour went out."""
        self.requests_last_hour  # noqa: B018 - drops the old ones
        return list(self._sent)

    def restore(self, sent: list[Any]) -> None:
        """Take over the requests counted before a restart."""
        now = time.time()
        self._sent = deque(
            sorted(
                int(stamp)
                for stamp in sent
                if isinstance(stamp, (int, float)) and now - 3600 <= stamp <= now
            )
        )

    async def _token(self) -> str:
        """Return a valid access token, refreshing it when needed."""
        try:
            await self._oauth_session.async_ensure_token_valid()
        except ConfigEntryAuthFailed as err:
            raise NetatmoAuthError(f"Token refresh refused: {err!r}") from err
        except aiohttp.ClientResponseError as err:
            # Home Assistant versions that do not sort the refresh errors yet
            # hand over the bare HTTP error.
            if err.status in (400, 401, 403) and not isinstance(
                err, ConfigEntryNotReady
            ):
                raise NetatmoAuthError(
                    f"Token refresh refused ({err.status})", err.status
                ) from err
            raise NetatmoApiError(
                f"Token refresh failed ({err.status})", err.status
            ) from err
        except (aiohttp.ClientError, TimeoutError) as err:
            raise NetatmoApiError(f"Token refresh failed: {err!r}") from err
        return str(self._oauth_session.token["access_token"])

    async def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json: Any = None,
    ) -> Any:
        """Send one request, and write down how it went.

        Every request leaves one debug line, the successful ones too, so that
        the log shows what Netatmo answered and when. The parameters are left
        out: they hold the place of a weather area. Nothing is held back
        here: whether there were too many requests is for Netatmo to say.
        """
        started = time.monotonic()
        # Counted whether it succeeds or not: Netatmo counts it either way.
        self._sent.append(int(time.time()))
        if self.on_request is not None:
            self.on_request()
        try:
            payload = await self._send(method, path, params=params, json=json)
        except NetatmoApiError as err:
            _LOGGER.debug(
                "Request %s %s failed after %d ms: %s",
                method,
                path,
                (time.monotonic() - started) * 1000,
                err,
            )
            if err.rate_limited:
                self._rate_limited(err, path)
            raise
        if self.rate_limited_since is not None:
            _LOGGER.info("Netatmo accepts requests again (%s %s)", method, path)
            self.rate_limited_since = None
        _LOGGER.debug(
            "Request %s %s ok in %d ms",
            method,
            path,
            (time.monotonic() - started) * 1000,
        )
        return payload

    def _rate_limited(self, err: NetatmoApiError, path: str) -> None:
        """Netatmo refused a request as one too many: say so once.

        Until a request is answered again, further refusals stay quiet.
        """
        self.rate_limit_error = str(err)
        if self.rate_limited_since is not None:
            return
        self.rate_limited_since = int(time.time())
        _LOGGER.warning(
            "Netatmo refused %s because too many requests were sent: %s. "
            "%d requests went out in the last 60 minutes; "
            "longer update intervals bring the number down",
            path,
            err,
            self.requests_last_hour,
        )
        if self.on_rate_limit is not None:
            self.on_rate_limit(err, path)

    async def _send(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | None = None,
        json: Any = None,
    ) -> Any:
        """Send one request and return the decoded answer."""
        token = await self._token()
        try:
            async with asyncio.timeout(API_TIMEOUT):
                response = await self._session.request(
                    method,
                    f"{API_BASE}{path}",
                    params=params,
                    json=json,
                    headers={"Authorization": f"Bearer {token}"},
                )
                try:
                    payload = await response.json(content_type=None)
                except ValueError:
                    payload = None
        except TimeoutError as err:
            raise NetatmoApiError(f"No answer within {API_TIMEOUT} s") from err
        except aiohttp.ClientError as err:
            raise NetatmoApiError(f"Connection failed: {err!r}") from err

        if response.status >= 400:
            message = _error_text(payload) or f"HTTP {response.status}"
            if response.status in (401, 403) and _is_token_error(payload):
                raise NetatmoAuthError(message, response.status)
            raise NetatmoApiError(
                f"{message} (HTTP {response.status})",
                response.status,
                code=_error_code(payload),
                retry_after=_retry_after(response.headers.get("Retry-After")),
            )
        if not isinstance(payload, dict):
            raise NetatmoApiError("Answer is not JSON", response.status)
        return payload

    async def async_get_stations(self) -> list[dict[str, Any]]:
        """Return the user's own weather stations."""
        payload = await self._request(
            "GET",
            "/api/getstationsdata",
            params={"get_favorites": "false"},
        )
        devices = (payload.get("body") or {}).get("devices")
        if not isinstance(devices, list):
            raise NetatmoApiError("Answer holds no station list")
        return devices

    async def async_get_homes(self) -> list[dict[str, Any]]:
        """Return the user's homes with the ids of their modules."""
        payload = await self._request("GET", "/api/homesdata")
        homes = (payload.get("body") or {}).get("homes")
        if not isinstance(homes, list):
            raise NetatmoApiError("Answer holds no list of homes")
        return [home for home in homes if isinstance(home, dict)]

    async def async_get_home_status(self, home_id: str) -> list[dict[str, Any]]:
        """Return what the devices of a home report right now.

        Unlike /getstationsdata this is read from the devices, not from what
        they last stored at Netatmo.
        """
        payload = await self._request(
            "GET", "/api/homestatus", params={"home_id": home_id}
        )
        home = (payload.get("body") or {}).get("home")
        modules = home.get("modules") if isinstance(home, dict) else None
        if not isinstance(modules, list):
            raise NetatmoApiError("Answer holds no module list")
        return [module for module in modules if isinstance(module, dict)]

    async def async_get_public(
        self, lat_ne: float, lon_ne: float, lat_sw: float, lon_sw: float
    ) -> list[dict[str, Any]]:
        """Return the public stations inside a rectangle."""
        payload = await self._request(
            "GET",
            "/api/getpublicdata",
            params={
                "lat_ne": lat_ne,
                "lon_ne": lon_ne,
                "lat_sw": lat_sw,
                "lon_sw": lon_sw,
                "filter": "false",
            },
        )
        body = payload.get("body")
        if not isinstance(body, list):
            raise NetatmoApiError("Answer holds no public station list")
        return body

    async def async_get_measure(
        self,
        device_id: str,
        module_id: str | None,
        types: list[str],
        scale: str,
        begin: int,
        end: int | None = None,
        limit: int = 1024,
    ) -> dict[int, list[Any]]:
        """Return stored measurements, keyed by the start of each period.

        The periods begin at ``begin``, so a begin on the full hour gives
        hours that match Home Assistant's statistics.
        """
        params: dict[str, Any] = {
            "device_id": device_id,
            "scale": scale,
            "type": ",".join(types),
            "date_begin": str(begin),
            "limit": str(limit),
            "optimize": "false",
            "real_time": "true",
        }
        if module_id and module_id != device_id:
            params["module_id"] = module_id
        if end is not None:
            params["date_end"] = str(end)
        payload = await self._request("GET", "/api/getmeasure", params=params)
        body = payload.get("body")
        if isinstance(body, list) and not body:
            return {}
        if not isinstance(body, dict):
            raise NetatmoApiError("Answer holds no measurements")
        result: dict[int, list[Any]] = {}
        for key, values in body.items():
            try:
                start = int(key)
            except (TypeError, ValueError):
                continue
            if isinstance(values, list):
                result[start] = values
        return result

    async def async_list_webhooks(self) -> list[str]:
        """Return the webhook addresses registered for this user and app."""
        payload = await self._request("GET", "/webhooks/v1/")
        body = payload.get("body")
        if isinstance(body, dict):
            body = body.get("webhooks")
        if not isinstance(body, list):
            return []
        urls: list[str] = []
        for item in body:
            if isinstance(item, str):
                urls.append(item)
            elif isinstance(item, dict):
                url = item.get("url") or item.get("webhook_url")
                if url:
                    urls.append(str(url))
        return urls

    async def async_add_webhook(self, url: str) -> None:
        """Register a webhook address for this user."""
        await self._request("POST", "/webhooks/v1/", json={"url": url})

    async def async_set_webhooks(self, urls: list[str]) -> None:
        """Replace every webhook address of this user and app by these."""
        await self._request(
            "PUT", "/webhooks/v1/", json=[{"url": url} for url in urls]
        )

    async def async_delete_webhooks(self) -> None:
        """Remove every webhook address of this user and app."""
        await self._request("DELETE", "/webhooks/v1/")

    async def async_add_webhook_legacy(self, url: str) -> None:
        """Register a webhook the older way (manual subscription)."""
        await self._request("POST", "/api/addwebhook", params={"url": url})

    async def async_drop_webhook_legacy(self) -> None:
        """Remove the webhook registered the older way."""
        await self._request("POST", "/api/dropwebhook")


def _error_text(payload: Any) -> str | None:
    """Pull the error message out of an error answer."""
    if not isinstance(payload, dict):
        return None
    error = payload.get("error")
    if isinstance(error, dict):
        message = error.get("message")
        code = error.get("code")
        if message and code is not None:
            return f"{message} (code {code})"
        return str(message) if message else None
    if isinstance(error, str):
        return error
    return None


def _error_code(payload: Any) -> int | None:
    """Pull Netatmo's own error code out of an error answer."""
    error = payload.get("error") if isinstance(payload, dict) else None
    code = error.get("code") if isinstance(error, dict) else None
    if isinstance(code, bool):
        return None
    if isinstance(code, int):
        return code
    if isinstance(code, str) and code.isdigit():
        return int(code)
    return None


def _retry_after(header: str | None) -> float | None:
    """Return the seconds a Retry-After header asks to wait, if it names any."""
    try:
        seconds = float(header) if header else None
    except ValueError:
        return None
    return seconds if seconds is not None and 0 < seconds <= 86400 else None


def _is_token_error(payload: Any) -> bool:
    """Return True when the answer says the access token is not accepted.

    Netatmo codes: 1 missing token, 2 invalid token, 3 expired token.
    A 403 can also mean "over the limit" or "not allowed for this app",
    which a new sign-in would not cure.
    """
    if not isinstance(payload, dict):
        return False
    error = payload.get("error")
    if isinstance(error, dict):
        return error.get("code") in (1, 2, 3)
    return error in ("invalid_token", "invalid_grant")
