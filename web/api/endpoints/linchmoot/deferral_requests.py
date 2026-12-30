"""LinchMoot deferral request reads: GET /api/linchmoot/requests?view=deferral&project_path=...

Read-only. LinchMoot serves its task deferral requests to a signed-in operator only, so the operator session this site
holds is relayed with the read (a missing or refused session is LinchMoot's own 403, returned with its reason). LinchMoot's
payload goes back under its own keys and status, unchanged; RelayRoute stamps the relay release on it.
"""

import time

from api.endpoints.linchmoot._relay import (
    ReadView,
    RelayRoute,
    checked_query,
    choose_view,
    read_linchmoot,
)
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pylogger import log

router = APIRouter(route_class=RelayRoute)

PROJECT_REQUIRED = frozenset({"project_path"})
REQUEST_VIEWS = {
    "deferral": ReadView("/api/task-deferral-requests", PROJECT_REQUIRED, PROJECT_REQUIRED, operator=True),
}


@router.get("/requests")
def read_requests(request: Request, view: str | None = None) -> JSONResponse:
    started = time.monotonic()
    log("LinchMoot requests read requested", "info")
    chosen = choose_view(REQUEST_VIEWS, view, "deferral")
    if isinstance(chosen, JSONResponse):
        log(f"LinchMoot requests read refused (reason=view_not_found, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return chosen
    query = checked_query(request, chosen, frozenset({"view"}))
    if isinstance(query, JSONResponse):
        log(f"LinchMoot requests read refused (reason=parameters, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return query
    response = read_linchmoot(request, chosen.path, query, operator=chosen.operator)
    # read_linchmoot has already logged an upstream refusal, outage or unreadable body once, with its own duration_ms.
    if response.status_code < 400:
        log(f"LinchMoot requests read served (view={view or 'deferral'}, status={response.status_code}, duration_ms={int((time.monotonic() - started) * 1000)})", "success")
    return response
