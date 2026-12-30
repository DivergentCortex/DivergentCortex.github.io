"""Single-read LinchMoot resource routes."""

import time

from api.endpoints.linchmoot._relay import (
    ReadView,
    RelayRoute,
    checked_query,
    choose_view,
    failure,
    read_linchmoot,
)
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pylogger import log

router = APIRouter(route_class=RelayRoute)
PROJECT = frozenset({"project_path"})
NONE: frozenset[str] = frozenset()
RESOURCES = {
    "token-burn": {"alerts": ReadView("/api/token-burn/alerts", PROJECT)},
    "decisions": {"list": ReadView("/api/decisions", frozenset({"project_path", "page", "page_size"}))},
    "work-status": {"list": ReadView("/api/work_status", PROJECT)},
    "file-locks": {"list": ReadView("/api/file_locks", PROJECT, PROJECT)},
    "system-locks": {"list": ReadView("/api/system_locks", NONE)},
    "system-events": {"list": ReadView("/api/system_events", frozenset({"project_path", "q", "page", "page_size"}))},
    "fleet-operations": {
        "frames": ReadView("/api/fleet-operations/terminal-frames", PROJECT),
        "summary": ReadView("/api/fleet-operations/summary", PROJECT),
        "inventory": ReadView("/api/fleet-operations/terminal-inventory", NONE),
        "approval_alerts": ReadView("/api/fleet-operations/approval-alerts", frozenset({"before_message_id"})),
    },
    "telemetry": {
        "event-bus": ReadView("/api/telemetry/event-bus", NONE),
        "modules": ReadView("/api/telemetry/modules", NONE),
        "postgres": ReadView("/api/telemetry/postgres", NONE),
    },
}


@router.get("/token-burn")
@router.get("/decisions")
@router.get("/work-status")
@router.get("/file-locks")
@router.get("/system-locks")
@router.get("/system-events")
@router.get("/fleet-operations")
@router.get("/telemetry")
def read_resource(request: Request, view: str | None = None) -> JSONResponse:
    started = time.monotonic()
    resource = request.url.path.rsplit("/", 1)[-1]
    log(f"LinchMoot resource read requested (resource={resource})", "info")
    if view is None:
        log(f"LinchMoot resource read refused (resource={resource}, reason=view_required, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return failure(400, "parameter_required", "view required.")
    chosen = choose_view(RESOURCES[resource], view, "")
    if isinstance(chosen, JSONResponse):
        log(f"LinchMoot resource read refused (resource={resource}, reason=view_not_found, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return chosen
    query = checked_query(request, chosen, frozenset({"view"}))
    if isinstance(query, JSONResponse):
        log(f"LinchMoot resource read refused (resource={resource}, reason=parameters, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return query
    response = read_linchmoot(request, chosen.path, query)
    # read_linchmoot has already logged an upstream refusal, outage or unreadable body once, with its own duration_ms.
    if response.status_code < 400:
        log(f"LinchMoot resource read served (resource={resource}, status={response.status_code}, duration_ms={int((time.monotonic() - started) * 1000)})", "success")
    return response
