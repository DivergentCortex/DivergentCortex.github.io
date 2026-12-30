"""LinchMoot session reads: GET /api/linchmoot/sessions?view=list|active|summary and ?id=<session_id>&include=agents,recap.

Read-only. The list, active and summary views need project_path and return that LinchMoot read's payload under LinchMoot's
own keys. With id, the response is one object shaped like a sessions.json detail entry: session holds the session's
own LinchMoot record, and each include name (agents, recap) adds one key holding that LinchMoot read's payload unchanged.
"""

import json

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

CONTROL_PARAMETERS = frozenset({"id", "view", "include"})
PROJECT_REQUIRED = frozenset({"project_path"})
SESSION_RECORD = ReadView("/api/sessions/{id}", frozenset())
SESSION_VIEWS = {
    "list": ReadView("/api/sessions", PROJECT_REQUIRED, PROJECT_REQUIRED),
    "active": ReadView("/api/sessions/active", PROJECT_REQUIRED, PROJECT_REQUIRED),
    "summary": ReadView("/api/session_summary", frozenset({"project_path", "hours"}), PROJECT_REQUIRED),
}
SESSION_SECTIONS = {
    "agents": ReadView("/api/sessions/{id}/agents", frozenset()),
    "recap": ReadView("/api/sessions/{id}/recap", frozenset()),
}


@router.get("/sessions")
def read_sessions(
    request: Request, id_value: str | None = Query(default=None, alias="id"), view: str | None = None,
    include: str | None = None,
) -> JSONResponse:
    session_id = positive_id(id_value, "id")
    if isinstance(session_id, JSONResponse):
        log("LinchMoot sessions read refused: reason=invalid_id", "warning")
        return session_id
    if session_id is None:
        if include is not None:
            log("LinchMoot sessions read refused: reason=include_needs_id", "warning")
            return failure(400, "parameter_required", "include needs id.")
        chosen = choose_view(SESSION_VIEWS, view, "list")
        if isinstance(chosen, JSONResponse):
            log("LinchMoot sessions read refused: reason=view_not_found", "warning")
            return chosen
        query = checked_query(request, chosen, CONTROL_PARAMETERS)
        if isinstance(query, JSONResponse):
            log(f"LinchMoot sessions read refused: view={view or 'list'}, reason=parameters", "warning")
            return query
        log(f"LinchMoot sessions read requested: view={view or 'list'}", "info")
        return read_linchmoot(request, chosen.path, query)
    if view is not None:
        log(f"LinchMoot sessions read refused: id={session_id}, reason=view_with_id", "warning")
        return failure(400, "InvalidArgument", "view is not accepted with id; use include.")
    names = [] if include is None else include.split(",")
    if any(name not in SESSION_SECTIONS for name in names):
        log(f"LinchMoot sessions read refused: id={session_id}, reason=include_not_found", "warning")
        return failure(400, "include_not_found", f"include must be a comma list of {', '.join(sorted(SESSION_SECTIONS))}.")
    query = checked_query(request, SESSION_RECORD, CONTROL_PARAMETERS)
    if isinstance(query, JSONResponse):
        log(f"LinchMoot sessions read refused: id={session_id}, reason=parameters", "warning")
        return query
    sections = list(dict.fromkeys(names))
    log(f"LinchMoot sessions read requested: id={session_id}, include={','.join(sections) or 'none'}", "info")
    record = read_linchmoot(request, SESSION_RECORD.path.replace("{id}", str(session_id)))
    if record.status_code != 200:
        return record
    body = {"session": json.loads(record.body)}
    for name in sections:
        answer = read_linchmoot(request, SESSION_SECTIONS[name].path.replace("{id}", str(session_id)))
        if answer.status_code != 200:
            return answer
        body[name] = json.loads(answer.body)
    return JSONResponse(body)
