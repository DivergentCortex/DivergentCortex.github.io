"""?view= reads for the projects, agents and thread routes. A request with no query parameters never reaches here.

Each view relays one LinchMoot read and returns its payload under LinchMoot's own keys. The projects settings and
thread read_state views read several LinchMoot paths; their response holds one key per read, each carrying that
read's payload unchanged, under the names projects.json and messages.json use. LinchMoot serves no per-agent
group_by, thread topic filter or thread cursor, so those parameters are refused by name.
"""

from urllib.parse import quote

from api.endpoints.linchmoot._direct import (
    read_agent_activity,
    read_agent_detail,
    read_thread_messages,
)
from api.endpoints.linchmoot._relay import (
    AGENT_ID,
    ReadView,
    checked_query,
    choose_view,
    failure,
    read_chosen,
    read_sections,
    read_linchmoot,
)
from fastapi import Request
from fastapi.responses import JSONResponse
from pylogger import log

# Views read straight from the synapse_v33 database (see _direct.py) rather than relayed from LinchMoot's HTTP API.
DIRECT_AGENT_VIEWS = ("activity", "detail")
DIRECT_THREAD_VIEWS = ("messages_read",)
PROJECT_ONLY = frozenset({"project_path"})
PERFORMANCE_FILTERS = frozenset({"agent_persona", "model_provider", "limit", "offset"})

# activity_group selects the projects that have a seat in one roster group; LinchMoot owns the four values and the refusal.
PROJECT_LIST = ReadView("/api/projects", frozenset({"activity_group"}))
PROJECT_SETTINGS = {
    "auto_sync": ReadView("/api/projects/auto_sync", PROJECT_ONLY, PROJECT_ONLY),
    "auto_wait": ReadView("/api/projects/auto_wait", PROJECT_ONLY, PROJECT_ONLY),
    "review_dispatch": ReadView("/api/projects/review_dispatch", PROJECT_ONLY, PROJECT_ONLY),
    "documentation_dispatch": ReadView("/api/projects/documentation_dispatch", PROJECT_ONLY, PROJECT_ONLY),
    "review_quota_override": ReadView("/api/projects/review_quota_override", PROJECT_ONLY),
}
AGENT_VIEWS = {
    "roster": ReadView("/api/agents", frozenset({"project_path", "q", "lifecycle", "status", "only_online", "page", "page_size", "activity_group"})),
    "readiness": ReadView("/api/agents/{id}/readiness", frozenset({"project_path", "lease_token"})),
    "performance": ReadView("/api/agent-performance", PERFORMANCE_FILTERS | PROJECT_ONLY, operator=True),
    "scoreboard": ReadView("/api/agent-performance/scoreboard", PERFORMANCE_FILTERS, operator=True),
    "tokens": ReadView("/api/agent-performance/tokens", frozenset({"agent_id", "model_provider", "limit", "offset"}), operator=True),
}
THREAD_VIEWS = {
    "messages": ReadView("/api/thread", frozenset({
        "project_path", "session_id", "q", "kind", "sender_id", "page", "page_size", "show_hidden",
        "response_requested", "selected_message_ids",
    })),
    "transcript": ReadView("/api/thread_transcript", frozenset({"project_path", "sender_id", "limit"})),
    "topics": ReadView("/api/thread/topics", frozenset({"project_path", "limit"})),
    "read_state": {
        "agents": ReadView("/api/thread/read_state", PROJECT_ONLY, PROJECT_ONLY),
        "operator": ReadView("/api/thread/operator_read_state", PROJECT_ONLY, PROJECT_ONLY),
    },
}


def read_project_view(request: Request) -> JSONResponse:
    view = request.query_params.get("view")
    path = request.query_params.get("path")
    name = "list" if view is None else view
    if name not in {"list", "settings"}:
        log("LinchMoot projects read refused: reason=view_not_found", "warning")
        return failure(400, "view_not_found", "view must be one of list, settings.")
    if name == "list":
        if path is not None:
            log("LinchMoot projects read refused: view=list, reason=path_not_accepted", "warning")
            return failure(400, "InvalidArgument", "path is not accepted by list.")
        query = checked_query(request, PROJECT_LIST, frozenset({"view"}))
        if isinstance(query, JSONResponse):
            log("LinchMoot projects read refused: view=list, reason=parameters", "warning")
            return query
        log("LinchMoot projects read requested: view=list", "info")
        return read_linchmoot(request, PROJECT_LIST.path, query)
    if path is None:
        log("LinchMoot projects read refused: view=settings, reason=path_required", "warning")
        return failure(400, "parameter_required", "path required for view settings.")
    unknown = sorted(set(request.query_params.keys()) - {"view", "path"})
    if unknown:
        log("LinchMoot projects read refused: view=settings, reason=parameters", "warning")
        return failure(400, "InvalidArgument", f"{', '.join(unknown)} not accepted; accepted: path, view.")
    log("LinchMoot projects read requested: view=settings", "info")
    return read_sections(request, PROJECT_SETTINGS, [("project_path", path)])


def read_agent_view(request: Request) -> JSONResponse:
    view = request.query_params.get("view")
    agent_id = request.query_params.get("id")
    if view == "activity":
        return read_agent_activity(request)
    if view == "detail":
        return read_agent_detail(request)
    named = view if view is not None else ("readiness" if agent_id is not None else None)
    chosen = choose_view(AGENT_VIEWS, named, "roster")
    if isinstance(chosen, JSONResponse):
        log("LinchMoot agents read refused: reason=view_not_found", "warning")
        return failure(400, "view_not_found", f"view must be one of {', '.join(sorted({*AGENT_VIEWS, *DIRECT_AGENT_VIEWS}))}.")
    needs_id = "{id}" in chosen.path
    if needs_id != (agent_id is not None):
        log(f"LinchMoot agents read refused: view={named or 'roster'}, reason=id_mismatch", "warning")
        if needs_id:
            return failure(400, "parameter_required", "id required for this view.")
        return failure(400, "InvalidArgument", "id is accepted only with readiness.")
    if agent_id is not None and AGENT_ID.fullmatch(agent_id) is None:
        log("LinchMoot agents read refused: reason=invalid_id", "warning")
        return failure(400, "invalid_id", "id must be an agent id of letters, digits, dot, underscore and hyphen, starting with a letter or digit.")
    query = checked_query(request, chosen, frozenset({"view", "id"}))
    if isinstance(query, JSONResponse):
        log(f"LinchMoot agents read refused: view={named or 'roster'}, reason=parameters", "warning")
        return query
    log(f"LinchMoot agents read requested: view={named or 'roster'}, id={agent_id}", "info")
    path = chosen.path.replace("{id}", quote(agent_id, safe="")) if needs_id else chosen.path
    return read_linchmoot(request, path, query, operator=chosen.operator)


def read_thread_view(request: Request) -> JSONResponse:
    view = request.query_params.get("view")
    if view == "messages_read":
        return read_thread_messages(request)
    chosen = choose_view(THREAD_VIEWS, view, "messages")
    if isinstance(chosen, JSONResponse):
        log("LinchMoot thread read refused: reason=view_not_found", "warning")
        return failure(400, "view_not_found", f"view must be one of {', '.join(sorted({*THREAD_VIEWS, *DIRECT_THREAD_VIEWS}))}.")
    query = checked_query(request, chosen, frozenset({"view"}))
    if isinstance(query, JSONResponse):
        log(f"LinchMoot thread read refused: view={view or 'messages'}, reason=parameters", "warning")
        return query
    log(f"LinchMoot thread read requested: view={view or 'messages'}", "info")
    return read_chosen(request, chosen, query)
