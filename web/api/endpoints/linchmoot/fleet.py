"""LinchMoot fleet reads: GET /api/linchmoot/fleet?view=health|services|locks|events|fleet_operations|token_burn|decisions|telemetry|work_status.

Read-only. A single-read view returns that LinchMoot read's payload under LinchMoot's own keys. A view of several reads
(locks, events, fleet_operations, telemetry) returns one object with each read's payload unchanged under the section
name the consolidated fleet.json uses: locks {file, system}, events {system, work_status},
fleet_operations {frames, summary, inventory, approval_alerts}, telemetry {event-bus, modules, postgres}.
"""

from api.endpoints.linchmoot._relay import (
    ReadView,
    RelayRoute,
    checked_query,
    choose_view,
    read_chosen,
)
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pylogger import log

router = APIRouter(route_class=RelayRoute)

CONTROL_PARAMETERS = frozenset({"view"})
NO_PARAMETERS: frozenset[str] = frozenset()
PROJECT_FILTER = frozenset({"project_path"})
FLEET_VIEWS = {
    "health": ReadView("/api/health", NO_PARAMETERS),
    "services": ReadView("/api/system/services", NO_PARAMETERS),
    "locks": {
        "file": ReadView("/api/file_locks", PROJECT_FILTER, PROJECT_FILTER),
        "system": ReadView("/api/system_locks", NO_PARAMETERS),
    },
    "events": {
        "system": ReadView("/api/system_events", frozenset({"project_path", "q", "page", "page_size"})),
        "work_status": ReadView("/api/work_status", PROJECT_FILTER),
    },
    "fleet_operations": {
        "frames": ReadView("/api/fleet-operations/terminal-frames", PROJECT_FILTER),
        "summary": ReadView("/api/fleet-operations/summary", PROJECT_FILTER),
        "inventory": ReadView("/api/fleet-operations/terminal-inventory", NO_PARAMETERS),
        "approval_alerts": ReadView("/api/fleet-operations/approval-alerts", frozenset({"before_message_id"})),
    },
    "token_burn": ReadView("/api/token-burn/alerts", PROJECT_FILTER),
    "decisions": ReadView("/api/decisions", frozenset({"project_path", "page", "page_size"})),
    "telemetry": {
        "event-bus": ReadView("/api/telemetry/event-bus", NO_PARAMETERS),
        "modules": ReadView("/api/telemetry/modules", NO_PARAMETERS),
        "postgres": ReadView("/api/telemetry/postgres", NO_PARAMETERS),
    },
    "work_status": ReadView("/api/work_status", PROJECT_FILTER),
}


@router.get("/fleet")
def read_fleet(request: Request, view: str | None = None) -> JSONResponse:
    chosen = choose_view(FLEET_VIEWS, view, "health")
    if isinstance(chosen, JSONResponse):
        log("LinchMoot fleet read refused: reason=view_not_found", "warning")
        return chosen
    query = checked_query(request, chosen, CONTROL_PARAMETERS)
    if isinstance(query, JSONResponse):
        log(f"LinchMoot fleet read refused: view={view or 'health'}, reason=parameters", "warning")
        return query
    log(f"LinchMoot fleet read requested: view={view or 'health'}", "info")
    return read_chosen(request, chosen, query)
