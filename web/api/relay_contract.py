"""The site's relay contract: the error envelope, parameter guard, upstream read and version stamping.

Both the LinchMoot and the Palimpsest areas carry another service's payloads through this module.
A relayed object body gains relay_service_version only when it has none and keeps every upstream key;
every relayed response carries X-Relay-Service-Version. A body the site produced itself carries
service_version instead and is never stamped as a relay.
"""

import json
import time
from http import HTTPStatus
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request as UpstreamRequest
from urllib.request import urlopen

from fastapi import Request
from fastapi.responses import JSONResponse, Response
from fastapi.routing import APIRoute
from pylogger import log

# What a relayed response's version header and relay_service_version carry when no release was established.
UNKNOWN_VERSION = "unknown"
RELAY_VERSION_HEADER = "X-Relay-Service-Version"
RELAY_VERSION_KEY = "relay_service_version"


class OwnDataResponse(JSONResponse):
    """A body this site produced itself, from its own database read or its own files.

    It carries service_version and is never stamped as a relay: only relayed bodies carry relay_service_version.
    """


def failure(status: int, code: str, message: str) -> JSONResponse:
    """The site's error envelope for a relay: a stable code and a message naming what failed."""
    return JSONResponse({"error": {"code": code, "message": message}}, status_code=status)


def checked_query(
    request: Request, accepted: frozenset[str], controls: frozenset[str] = frozenset(),
) -> list[tuple[str, str]] | JSONResponse:
    """The query to forward: every parameter the caller sent except this route's own controls.

    A parameter the read does not accept is refused with 400 InvalidArgument naming it and the accepted set.
    """
    query = [(key, value) for key, value in request.query_params.multi_items() if key not in controls]
    unknown = sorted({key for key, _ in query if key not in accepted})
    if unknown:
        names = ", ".join(sorted(accepted | controls)) or "none"
        return failure(400, "InvalidArgument", f"{', '.join(unknown)} not accepted here; accepted: {names}.")
    return query


def status_phrase(code: int) -> str:
    """The standard reason phrase for an HTTP status, or a generic phrase for a code HTTPStatus does not name."""
    try:
        return HTTPStatus(code).phrase
    except ValueError:
        return "unknown status"


def upstream_refusal(error: HTTPError, service: str) -> JSONResponse:
    """The upstream's refusal, status and JSON body unchanged; a body that is not JSON becomes the site envelope."""
    with error:
        raw = error.read()
    try:
        return JSONResponse(json.loads(raw), status_code=error.code)
    except ValueError:
        return failure(error.code, "upstream_refused", f"{service} refused the request: {error.code} {status_phrase(error.code)}.")


def read_upstream(
    request: Request,
    area: str,
    path: str,
    query: list[tuple[str, str]] | None,
    timeout: float,
    service: str,
    *,
    headers: dict[str, str] | None = None,
    target_prefix: str = "",
) -> JSONResponse:
    """GET one path on an area's backend and return its payload and status unchanged.

    service names the reading component in the log and the error envelope ("LinchMoot", "Palimpsest V7").
    An unreachable backend is 503 backend_unavailable; a refusal keeps the upstream status and its own body.
    """
    backend = request.app.state.areas[area].backend_url
    if backend is None:
        log(f"{service} read unavailable: no backend URL configured for {area}", "error")
        return failure(503, "backend_unavailable", f"{service} is unavailable.")
    target = urlsplit(backend)
    diagnostic_target = f"{target_prefix}{target.scheme}://{target.hostname}:{target.port}{path}"
    names = ",".join(sorted({key for key, _ in query or []})) or "none"
    url = f"{backend.rstrip('/')}{path}" + (f"?{urlencode(query)}" if query else "")
    log(f"{service} read requested: target={diagnostic_target}, parameters={names}", "info")
    started = time.monotonic()
    try:
        with urlopen(UpstreamRequest(url, headers=headers or {}), timeout=timeout) as response:
            payload = json.load(response)
            status = response.status
    except HTTPError as error:
        elapsed = int((time.monotonic() - started) * 1000)
        log(
            f"{service} read refused: target={diagnostic_target}, error_type=HTTPError, "
            f"http_status={error.code}, reason={status_phrase(error.code)}, duration_ms={elapsed}", "warning",
        )
        return upstream_refusal(error, service)
    except (URLError, TimeoutError, ConnectionError) as error:
        cause = error.reason if isinstance(error, URLError) else error
        reason = getattr(cause, "strerror", None) or type(cause).__name__
        elapsed = int((time.monotonic() - started) * 1000)
        log(
            f"{service} read unavailable: target={diagnostic_target}, error_type={type(error).__name__}, "
            f"reason={reason}, duration_ms={elapsed}", "warning",
        )
        return failure(503, "backend_unavailable", f"{service} is unavailable.")
    except ValueError as error:
        elapsed = int((time.monotonic() - started) * 1000)
        log(f"{service} read unreadable: target={diagnostic_target}, error_type={type(error).__name__}, duration_ms={elapsed}", "error")
        return failure(502, "upstream_invalid_response", f"{service} answered with a body that is not JSON.")
    elapsed = int((time.monotonic() - started) * 1000)
    log(f"{service} read completed: target={diagnostic_target}, http_status={status}, duration_ms={elapsed}", "success")
    return JSONResponse(payload, status_code=status)


def loaded_version(request: Request) -> str:
    """The release loaded at startup for a relayed response, or "unknown" when none was established."""
    return getattr(request.app.state, "version", None) or UNKNOWN_VERSION


def own_body(request: Request, body: dict, status: int = 200) -> OwnDataResponse:
    """The body with service_version first, null when no release was established; its own keys are the SQL column names, unchanged."""
    return OwnDataResponse({"service_version": getattr(request.app.state, "version", None), **body}, status_code=status)


def own_failure(request: Request, status: int, code: str, message: str) -> OwnDataResponse:
    """The error envelope for a failure of this site's own read."""
    return own_body(request, {"error": {"code": code, "message": message}}, status)


def stamp_relay_version(request: Request, response: Response) -> Response:
    """Add this site's release to a relayed response without touching the relayed values.

    The X-Relay-Service-Version header goes on every response. A JSON object gains relay_service_version
    only when it has none; an upstream value stays as it is. Arrays, binary bodies and empty bodies get the header only.
    """
    if isinstance(response, OwnDataResponse):
        return response
    version = loaded_version(request)
    if isinstance(response, JSONResponse) and response.body:
        payload = json.loads(response.body)
        if isinstance(payload, dict) and RELAY_VERSION_KEY not in payload:
            stamped = JSONResponse({**payload, RELAY_VERSION_KEY: version}, status_code=response.status_code, background=response.background)
            stamped.raw_headers.extend(
                header for header in response.raw_headers if header[0].lower() not in (b"content-length", b"content-type")
            )
            response = stamped
    response.headers[RELAY_VERSION_HEADER] = version
    return response


class RelayRoute(APIRoute):
    """The route class of a relay route: each response it returns is stamped with this site's release."""

    def get_route_handler(self):
        handle = super().get_route_handler()

        async def stamped_handler(request: Request) -> Response:
            return stamp_relay_version(request, await handle(request))

        return stamped_handler
