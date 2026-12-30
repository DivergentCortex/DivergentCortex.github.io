"""LinchMoot task reads: GET /api/linchmoot/tasks?view=list|attention|lanes|filters and ?id=&include=ledger,accountability,axon_operations.

Read-only. Without id, view selects one LinchMoot task read (default list); attention with bucket reads that bucket's
rows. With id, the response is the task's own LinchMoot record with one key added per include name, each holding that
LinchMoot read's payload unchanged: ledger under ledger_bundle, and accountability, axon_operations, status_history and
reviews under their own names (axon_operations takes revision_id, after_seq, after_id, snapshot_id and page_limit), the
keys the tasks.json detail entries use. A failed section fails the whole read with that section's error.
"""

import json
import re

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

CONTROL_PARAMETERS = frozenset({"id", "view", "include", "bucket"})
# An attention bucket name is lowercase words joined by underscores, so it stays one path segment.
ATTENTION_BUCKET = re.compile(r"[a-z][a-z_]{0,39}")
TASK_LIST_FILTERS = frozenset({
    "project_path", "session_id", "q", "status", "statuses", "date_from", "date_to", "updated_from", "updated_to",
    "activity_from", "activity_to", "limit", "lane", "owner_id", "milestone", "age_severity", "sort", "direction",
    "sort_by", "sort_dir", "page", "page_size",
})
TASK_VIEWS = {
    "list": ReadView("/api/tasks", TASK_LIST_FILTERS),
    "attention": ReadView("/api/tasks/attention", frozenset({"project_path", "seat_id"}), frozenset({"project_path"})),
    "lanes": ReadView("/api/tasks/lanes", frozenset()),
    "filters": ReadView("/api/tasks/filter-options", frozenset({"project_path"})),
}
ATTENTION_BUCKET_VIEW = ReadView(
    "/api/tasks/attention/{bucket}", frozenset({"project_path"}), frozenset({"project_path"}),
)
TASK_RECORD = ReadView("/api/tasks/{id}", frozenset())
AWLWRITE_OPERATION_FILTERS = frozenset({"revision_id", "after_seq", "after_id", "snapshot_id", "page_limit"})
TASK_SECTIONS = {
    "ledger": ReadView("/api/tasks/{id}/ledger", frozenset()),
    "accountability": ReadView("/api/tasks/{id}/accountability", frozenset()),
    "axon_operations": ReadView("/api/tasks/{id}/awlwrite-operations", AWLWRITE_OPERATION_FILTERS),
    "status_history": ReadView("/api/tasks/{id}/status-history", frozenset()),
    "reviews": ReadView("/api/tasks/{id}/reviews", frozenset()),
}
# The key a section's payload sits under in a tasks.json detail entry, where it differs from the include name.
SECTION_KEYS = {"ledger": "ledger_bundle"}


def requested_sections(include: str | None) -> list[str] | JSONResponse:
    """The section names in the order sent, or a 400 naming the ones that exist. An empty or unknown name is refused."""
    names = [] if include is None else include.split(",")
    if include is not None and any(name not in TASK_SECTIONS for name in names):
        return failure(400, "include_not_found", f"include must be a comma list of {', '.join(sorted(TASK_SECTIONS))}.")
    return list(dict.fromkeys(names))


def read_task_record(request: Request, task_id: int, sections: list[str], query: list[tuple[str, str]]) -> JSONResponse:
    record = read_linchmoot(request, TASK_RECORD.path.replace("{id}", str(task_id)))
    if not sections or record.status_code != 200:
        return record
    body = json.loads(record.body)
    for name in sections:
        section = TASK_SECTIONS[name]
        forwarded = query if section.allowed else None
        answer = read_linchmoot(request, section.path.replace("{id}", str(task_id)), forwarded)
        if answer.status_code != 200:
            return answer
        body[SECTION_KEYS.get(name, name)] = json.loads(answer.body)
    return JSONResponse(body)


@router.get("/tasks")
def read_tasks(
    request: Request, id_value: str | None = Query(default=None, alias="id"), view: str | None = None,
    include: str | None = None, bucket: str | None = None,
) -> JSONResponse:
    task_id = positive_id(id_value, "id")
    if isinstance(task_id, JSONResponse):
        log("LinchMoot tasks read refused: reason=invalid_id", "warning")
        return task_id
    sections = requested_sections(include)
    if isinstance(sections, JSONResponse):
        log("LinchMoot tasks read refused: reason=include_not_found", "warning")
        return sections
    if task_id is None:
        if sections:
            log("LinchMoot tasks read refused: reason=include_needs_id", "warning")
            return failure(400, "parameter_required", "include needs id.")
        chosen = choose_view(TASK_VIEWS, view, "list")
        if isinstance(chosen, JSONResponse):
            log("LinchMoot tasks read refused: reason=view_not_found", "warning")
            return chosen
        path = chosen.path
        if bucket is not None:
            if view != "attention":
                log("LinchMoot tasks read refused: reason=bucket_needs_attention_view", "warning")
                return failure(400, "InvalidArgument", "bucket is accepted only with view=attention.")
            if ATTENTION_BUCKET.fullmatch(bucket) is None:
                log("LinchMoot tasks read refused: reason=invalid_bucket", "warning")
                return failure(400, "invalid_bucket", "bucket must be lowercase letters and underscores, starting with a letter.")
            chosen = ATTENTION_BUCKET_VIEW
            path = chosen.path.replace("{bucket}", bucket)
        query = checked_query(request, chosen, CONTROL_PARAMETERS)
        if isinstance(query, JSONResponse):
            log(f"LinchMoot tasks read refused: view={view or 'list'}, reason=parameters", "warning")
            return query
        log(f"LinchMoot tasks read requested: view={view or 'list'}, bucket={bucket}", "info")
        return read_linchmoot(request, path, query)
    if view is not None:
        log("LinchMoot tasks read refused: reason=view_with_id", "warning")
        return failure(400, "InvalidArgument", "view is not accepted with id; use include.")
    if bucket is not None:
        log("LinchMoot tasks read refused: reason=bucket_needs_attention_view", "warning")
        return failure(400, "InvalidArgument", "bucket is accepted only with view=attention.")
    record_filters = ReadView(TASK_RECORD.path, AWLWRITE_OPERATION_FILTERS if "axon_operations" in sections else frozenset())
    query = checked_query(request, record_filters, CONTROL_PARAMETERS)
    if isinstance(query, JSONResponse):
        log(f"LinchMoot tasks read refused: id={task_id}, reason=parameters", "warning")
        return query
    log(f"LinchMoot tasks read requested: id={task_id}, include={','.join(sections) or 'none'}", "info")
    return read_task_record(request, task_id, sections, query)
