"""Read-only V7 transport. Payload keys, rows and completeness stay unchanged."""

import json
from collections.abc import Callable

from api import relay_contract
from api.relay_contract import RelayRoute, failure
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pylogger import log

router = APIRouter(route_class=RelayRoute)

READ_TIMEOUT_SECONDS = 3
# V7 takes 15 to 36 seconds to answer the per-agent daily usage read.
USAGE_READ_TIMEOUT_SECONDS = 45
# V7 answers the context read in about 6 seconds: it returns every session it has measured.
CONTEXT_READ_TIMEOUT_SECONDS = 20
# V7 answered the component and adapter reads in about 0.7 to 5 seconds in live reads; both scan engine state.
OPS_READ_TIMEOUT_SECONDS = 20
# The per-agent usage read forwards these; palimpsest-v7 validates every value.
USAGE_PARAMETERS = frozenset({"source", "agent_id", "agent_label", "attribution_states", "limit", "offset"})
NO_PARAMETERS: frozenset[str] = frozenset()


def checked_query(request: Request, parameters: frozenset[str], path: str) -> list[tuple[str, str]] | JSONResponse:
    """The query to forward, or a 400 InvalidArgument naming the parameters this read does not accept."""
    query = relay_contract.checked_query(request, parameters)
    if isinstance(query, JSONResponse):
        unknown = sorted(set(request.query_params.keys()) - parameters)
        log(f"V7 read refused: target={path}, reason=InvalidArgument, parameters={','.join(unknown)}", "warning")
    return query


def get_v7(request: Request, path: str, query: list[tuple[str, str]], timeout: float) -> JSONResponse:
    """GET one V7 path and return its payload and status unchanged."""
    return relay_contract.read_upstream(request, "palimpsest", path, query, timeout, "Palimpsest V7")


def read_v7(request: Request, path: str, timeout: float = READ_TIMEOUT_SECONDS, parameters: frozenset[str] | None = None) -> JSONResponse:
    """Relay one read-only V7 route; a path that already carries its query goes on unchanged."""
    if parameters is None:
        return get_v7(request, path, [], timeout)
    query = checked_query(request, parameters, path)
    if isinstance(query, JSONResponse):
        return query
    return get_v7(request, path, query, timeout)


def relay_handler(name: str, provider_path: str, timeout: float, parameters: frozenset[str]) -> Callable[[Request], JSONResponse]:
    """One route in the read table: the same relay body under the documented function name."""
    def read(request: Request) -> JSONResponse:
        """Relay one read-only V7 route; keys, rows and completeness stay unchanged."""
        return read_v7(request, provider_path, timeout, parameters)

    read.__name__ = name
    return read


READ_ROUTES = (
    ("/summary", "read_summary", "/api/health", READ_TIMEOUT_SECONDS, NO_PARAMETERS),
    ("/component-health", "read_component_health", "/api/operations?view=component-health", OPS_READ_TIMEOUT_SECONDS, NO_PARAMETERS),
    ("/adapter-status", "read_adapter_status", "/api/operations?view=adapter-status", OPS_READ_TIMEOUT_SECONDS, NO_PARAMETERS),
    ("/claude/context-sessions", "read_claude_context_sessions", "/api/cli?source=claude&view=context-sessions", CONTEXT_READ_TIMEOUT_SECONDS, NO_PARAMETERS),
)

for route_path, function_name, provider_path, timeout, parameters in READ_ROUTES:
    router.add_api_route(route_path, relay_handler(function_name, provider_path, timeout, parameters), methods=["GET"])


@router.get("/agent/usage-daily")
def read_agent_usage_daily(request: Request) -> JSONResponse:
    """V7's newest served local day, passed back unchanged as from and to; the page names that day tokens today."""
    query = checked_query(request, USAGE_PARAMETERS, "/api/agent?view=usage-daily")
    if isinstance(query, JSONResponse):
        return query
    selector = ("view", "usage-daily")
    day_source = get_v7(request, "/api/agent", [selector, ("limit", "1")], USAGE_READ_TIMEOUT_SECONDS)
    if day_source.status_code != 200:
        return day_source
    payload = json.loads(day_source.body) if day_source.body else None
    rows = payload.get("rows") if isinstance(payload, dict) else None
    day = rows[0].get("local_date") if isinstance(rows, list) and rows and isinstance(rows[0], dict) else None
    if not isinstance(day, str) or not day:
        log("V7 read refused: target=/api/agent?view=usage-daily, reason=day_unavailable", "warning")
        return failure(503, "day_unavailable", "Palimpsest V7 serves no usage day yet; retry after V7 records one.")
    return get_v7(request, "/api/agent", [selector, ("from", day), ("to", day), *query], USAGE_READ_TIMEOUT_SECONDS)
