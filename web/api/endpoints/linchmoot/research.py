"""LinchMoot research reads: GET /api/linchmoot/research?view=search and ?id=<research_id>.

Read-only. Without id, view=search (the default) reads LinchMoot's research search with the filters it accepts; the
page comes back under LinchMoot's own keys (rows, returned, available, complete, continuation). With id, the read is
that research record, optionally at one revision_seq. LinchMoot serves research to a signed-in operator only, so the
operator session this site holds is relayed with each read (a missing or refused session is LinchMoot's own 403,
returned with its reason). Payloads and statuses are unchanged; RelayRoute stamps the relay release on them.
"""

import time

from api.endpoints.linchmoot._relay import (
    ReadView,
    RelayRoute,
    checked_query,
    choose_view,
    failure,
    positive_id,
    read_linchmoot,
)
from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse
from pylogger import log

router = APIRouter(route_class=RelayRoute)

CONTROL_PARAMETERS = frozenset({"id", "view"})
RESEARCH_VIEWS = {
    "search": ReadView(
        "/api/research",
        frozenset({
            "project_path", "query", "task_id", "task_revision_id", "message_id", "research_id", "author_id",
            "source_kind", "limit", "offset",
        }),
        operator=True,
    ),
}
RESEARCH_RECORD = ReadView("/api/research/{id}", frozenset({"project_path", "revision_seq"}), operator=True)


@router.get("/research")
def read_research(request: Request, id_value: str | None = Query(default=None, alias="id"), view: str | None = None) -> JSONResponse:
    started = time.monotonic()
    log("LinchMoot research read requested", "info")
    research_id = positive_id(id_value, "id")
    if isinstance(research_id, JSONResponse):
        return refused(research_id, "invalid_id", started)
    if research_id is not None and view is not None:
        return refused(failure(400, "InvalidArgument", "view is not accepted with id."), "view_with_id", started)
    chosen = RESEARCH_RECORD if research_id is not None else choose_view(RESEARCH_VIEWS, view, "search")
    if isinstance(chosen, JSONResponse):
        return refused(chosen, "view_not_found", started)
    query = checked_query(request, chosen, CONTROL_PARAMETERS)
    if isinstance(query, JSONResponse):
        return refused(query, "parameters", started)
    path = chosen.path.replace("{id}", str(research_id)) if research_id is not None else chosen.path
    response = read_linchmoot(request, path, query, operator=chosen.operator)
    # read_linchmoot has already logged an upstream refusal, outage or unreadable body once, with its own duration_ms.
    if response.status_code < 400:
        log(f"LinchMoot research read served (view={view or 'search'}, status={response.status_code}, duration_ms={int((time.monotonic() - started) * 1000)})", "success")
    return response


def refused(response: JSONResponse, reason: str, started: float) -> JSONResponse:
    """Log a refusal made before LinchMoot was called, once, and return it."""
    log(f"LinchMoot research read refused (reason={reason}, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
    return response
