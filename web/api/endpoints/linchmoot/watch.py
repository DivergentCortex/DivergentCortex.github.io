"""LinchMoot transport for the Watch Board: reads, the operator session and the operator's thread writes.

Payload keys stay unchanged in both directions. The operator session is LinchMoot's own: this site keeps the
session value in an httpOnly cookie of its own and relays it, with the browser's CSRF token, on each write.
Neither value is logged or returned in a response body.
"""

import json
import re
from collections import Counter
from http import HTTPStatus
from http.cookies import SimpleCookie
from pathlib import Path
from typing import Annotated, Any, Literal
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlsplit
from urllib.request import Request as UpstreamRequest
from urllib.request import urlopen
from uuid import uuid4

from api.endpoints.linchmoot._codex_models import read_codex_models
from api.endpoints.linchmoot._relay import (
    SITE_SESSION_COOKIE,
    UPSTREAM_SESSION_COOKIE,
    RelayRoute,
    failure,
    own_body,
    own_failure,
    status_phrase,
    upstream_refusal,
)
from api.endpoints.linchmoot._views import (
    read_agent_view,
    read_project_view,
    read_thread_view,
)
from fastapi import APIRouter, Body, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, SecretStr, StrictBool, StrictInt, StrictStr
from pylogger import log

router = APIRouter(route_class=RelayRoute)

UPSTREAM_TIMEOUT_SECONDS = 5
# The largest pages LinchMoot serves; each response carries its own total and completeness fields.
AGENTS_PATH = "/api/agents?project_path=__all__&page_size=100"
THREAD_PATH = "/api/thread?project_path=__all__&page_size=200"
# One row per terminal session LinchMoot watches: its newest movement and tool reading. LinchMoot keeps no history of them.
TERMINAL_FRAMES_PATH = "/api/fleet-operations/terminal-frames"
SITE_SESSION_PATH = "/api/linchmoot"
UPSTREAM_READ_SESSION_PATH = "/upstream/linchmoot/api/linchmoot"
# LinchMoot fixes an operator session at twelve hours; the relayed cookie lives no longer.
SESSION_TTL_SECONDS = 12 * 60 * 60
CSRF_HEADER = "X-CSRF-Token"
# A plugin project declares its MCP servers in this file at its top level.
PLUGIN_MCP_FILE = ".mcp.json"
MCP_SERVERS_KEY = "mcpServers"
# A server name is typed into an agent's terminal, so only plain names are accepted.
MCP_SERVER_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]*")
# "/mcp reconnect" is a Claude Code command; other clients have no such control.
MCP_RECONNECT_CLIENT = "claude"
# LinchMoot stores screenshots only, and checks the bytes itself; these are the types it names.
ATTACHMENT_TYPES = frozenset({"image/png", "image/jpeg", "image/webp", "image/gif"})
# LinchMoot's own limit for one attachment.
MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024
# The names LinchMoot gives stored attachments: letters, digits and underscores with one extension.
ATTACHMENT_NAME = re.compile(r"[A-Za-z0-9_]+\.[a-z0-9]+")
PROJECT_PATH_HEADER = "X-Project-Path"
# A project path goes into a form field upstream, so it may hold no line break or quote.
FORM_SAFE_PATH = re.compile(r"[^\r\n\"]+")


class SentMarks(BaseModel):
    message_ids: list[int]


class OperatorLogin(BaseModel):
    operator_token: SecretStr


class McpReconnect(BaseModel):
    target_agent_id: str
    server_name: str
    plugin_name: str | None = None


def mcp_server_names(path: Path, wrapped_only: bool) -> list[str]:
    """The server names one configuration file declares. Only names are read: never a command, argument or environment value.

    The user-level file keeps its servers under "mcpServers" beside unrelated settings, so wrapped_only stops its other keys
    being taken for servers. A plugin's file may hold the servers under that key or at its top level.
    """
    try:
        with path.open(encoding="utf-8") as handle:
            document = json.load(handle)
    except (OSError, ValueError) as error:
        log(f"MCP configuration unreadable: file={path}, error_type={type(error).__name__}", "warning")
        return []
    servers = document.get(MCP_SERVERS_KEY, {} if wrapped_only else document) if isinstance(document, dict) else {}
    if not isinstance(servers, dict):
        return []
    names = sorted(name for name in servers if MCP_SERVER_NAME.fullmatch(name))
    if len(names) != len(servers):
        log(f"MCP server names skipped: file={path}, skipped={len(servers) - len(names)}, reason=not_a_plain_name", "warning")
    return names


def scan_mcp_servers(request: Request) -> list[dict[str, str | None]] | None:
    """Every MCP server configured right now, read from the files on each call. None when the area names no files."""
    area = request.app.state.areas["linchmoot"]
    if area.mcp_claude_config is None or area.mcp_plugin_root is None:
        return None
    log(f"MCP server scan requested: claude_config={area.mcp_claude_config}, plugin_root={area.mcp_plugin_root}", "info")
    servers: list[dict[str, str | None]] = [
        {"server_name": name, "plugin_name": None, "plugin_dir": None}
        for name in mcp_server_names(Path(area.mcp_claude_config), wrapped_only=True)
    ]
    for declared in sorted(Path(area.mcp_plugin_root).glob(f"*/{PLUGIN_MCP_FILE}")):
        servers.extend(
            {"server_name": name, "plugin_name": declared.parent.name, "plugin_dir": str(declared.parent)}
            for name in mcp_server_names(declared, wrapped_only=False)
        )
    log(f"MCP server scan completed: servers={len(servers)}", "success")
    return servers


def mcp_reconnect_command(server: dict[str, str | None], project_path: str) -> str:
    """A plugin's server takes the plugin prefix unless the agent works inside that plugin's own project."""
    plugin_dir = server["plugin_dir"]
    if plugin_dir is None or Path(project_path).is_relative_to(plugin_dir):
        return f"/mcp reconnect {server['server_name']}"
    return f"/mcp reconnect plugin:{server['plugin_name']}:{server['server_name']}"


def call_linchmoot(
    request: Request, path: str, method: str = "GET", body: dict[str, Any] | None = None, operator: bool = False,
    form: tuple[bytes, str] | None = None,
) -> tuple[JSONResponse, SimpleCookie]:
    """Own the upstream request and report safe context at its failure boundary.

    With operator set, the relayed session cookie and the browser's CSRF token go upstream.
    With form set, its bytes go upstream under its content type in place of a JSON body.
    Returns the response for the browser and the cookies LinchMoot set.
    """
    area = request.app.state.areas["linchmoot"]
    backend = area.backend_url
    if area.grouped_backend_url and path.startswith("/api/linchmoot/"):
        backend = area.grouped_backend_url
        path = path.removeprefix("/api/linchmoot")
    if backend is None:
        log("LinchMoot call unavailable: no backend URL configured", "error")
        return failure(503, "backend_unavailable", "LinchMoot is unavailable."), SimpleCookie()
    target = urlsplit(backend)
    diagnostic_target = f"{method} {target.scheme}://{target.hostname}:{target.port}{path}"
    log(f"LinchMoot call requested: target={diagnostic_target}, operator={operator}", "info")
    headers = {"Content-Type": "application/json"}
    if operator:
        session = request.cookies.get(SITE_SESSION_COOKIE)
        if session:
            headers["Cookie"] = f"{UPSTREAM_SESSION_COOKIE}={session}"
        csrf = request.headers.get(CSRF_HEADER)
        if csrf:
            headers[CSRF_HEADER] = csrf
    data = None if method == "GET" else json.dumps(body or {}).encode()
    if form is not None:
        data, headers["Content-Type"] = form
    upstream = UpstreamRequest(f"{backend.rstrip('/')}{path}", data=data, method=method, headers=headers)
    cookies: SimpleCookie = SimpleCookie()
    try:
        with urlopen(upstream, timeout=UPSTREAM_TIMEOUT_SECONDS) as response:
            payload = json.load(response)
            status = response.status
            for header in response.headers.get_all("Set-Cookie") or []:
                cookies.load(header)
    except HTTPError as error:
        refusal = upstream_refusal(error, "LinchMoot")
        reason = status_phrase(error.code)
        log(f"LinchMoot call refused: target={diagnostic_target}, error_type=HTTPError, http_status={error.code}, reason={reason}", "warning")
        return refusal, cookies
    except (URLError, TimeoutError, ConnectionError) as error:
        cause = error.reason if isinstance(error, URLError) else error
        reason = getattr(cause, "strerror", None) or type(cause).__name__
        log(f"LinchMoot call unavailable: target={diagnostic_target}, error_type={type(error).__name__}, reason={reason}", "warning")
        return JSONResponse({"error": {
            "code": "backend_unavailable", "message": "LinchMoot is unavailable.",
        }}, status_code=503), cookies
    log(f"LinchMoot call completed: target={diagnostic_target}, http_status={status}", "success")
    return JSONResponse(payload, status_code=status), cookies


def read(request: Request, path: str) -> JSONResponse:
    return call_linchmoot(request, path)[0]


def operator_write(request: Request, path: str, body: dict[str, Any] | None = None, method: str = "POST") -> JSONResponse:
    return call_linchmoot(request, path, method, body, operator=True)[0]


@router.get("/projects")
def read_projects(request: Request) -> JSONResponse:
    """With no query parameters, every project. ?view=list|settings and ?path= select a view-backed read."""
    if request.query_params:
        return read_project_view(request)
    return read(request, "/api/projects")


@router.get("/agents")
def read_agents(request: Request) -> JSONResponse:
    """With no query parameters, every project's agents. ?view=roster|readiness|performance|scoreboard|tokens|activity|detail and ?id= select a view-backed read."""
    if request.query_params:
        return read_agent_view(request)
    return read(request, AGENTS_PATH)


@router.get("/thread")
def read_thread(request: Request) -> JSONResponse:
    """With no query parameters, the newest messages of every project. ?view=messages|messages_read|transcript|topics|read_state selects a view-backed read."""
    if request.query_params:
        return read_thread_view(request)
    return read(request, THREAD_PATH)


@router.get("/thread/topics")
def read_thread_topics(request: Request) -> JSONResponse:
    query = request.url.query
    path = f"/api/thread/topics?{query}" if query else "/api/thread/topics"
    return read(request, path)


@router.get("/terminal-frames")
def read_terminal_frames(request: Request) -> JSONResponse:
    return read(request, TERMINAL_FRAMES_PATH)


@router.post("/thread/advisor_sent")
def mark_advisor_sent(request: Request, marks: SentMarks) -> JSONResponse:
    return call_linchmoot(request, "/api/thread/advisor_sent", "POST", {"message_ids": marks.message_ids})[0]


@router.post("/thread/{message_id}/advisor_unsent")
def clear_advisor_sent(request: Request, message_id: int) -> JSONResponse:
    return call_linchmoot(request, f"/api/thread/{message_id}/advisor_unsent", "POST")[0]


@router.get("/operator/session")
def read_operator_session(request: Request) -> JSONResponse:
    response, _ = call_linchmoot(request, "/api/operator/session", operator=True)
    response.headers["Cache-Control"] = "no-store"
    session = request.cookies.get(SITE_SESSION_COOKIE)
    if session and response.status_code == HTTPStatus.OK:
        payload = json.loads(response.body)
        if isinstance(payload, dict) and payload.get("authenticated") is True:
            # Restore grouped reads for sessions opened before the upstream cookie was issued.
            response.set_cookie(
                UPSTREAM_SESSION_COOKIE, session, path=UPSTREAM_READ_SESSION_PATH,
                httponly=True, samesite="strict",
            )
    return response


@router.post("/operator/session")
def open_operator_session(request: Request, login: OperatorLogin) -> JSONResponse:
    """Sign in with the operator token. The session LinchMoot grants is relayed in this site's httpOnly cookie."""
    response, cookies = call_linchmoot(
        request, "/api/operator/session", "POST", {"operator_token": login.operator_token.get_secret_value()},
    )
    granted = cookies.get(UPSTREAM_SESSION_COOKIE)
    if granted is not None:
        for name, path in (
            (SITE_SESSION_COOKIE, SITE_SESSION_PATH),
            (UPSTREAM_SESSION_COOKIE, UPSTREAM_READ_SESSION_PATH),
        ):
            response.set_cookie(
                name, granted.value, max_age=SESSION_TTL_SECONDS, path=path,
                httponly=True, samesite="strict",
            )
    return response


@router.get("/operator/codex-models")
def read_operator_codex_models(request: Request) -> JSONResponse:
    session, _ = call_linchmoot(request, "/api/operator/session", operator=True)
    if session.status_code != HTTPStatus.OK:
        return session
    payload = json.loads(session.body)
    if not isinstance(payload, dict) or payload.get("authenticated") is not True:
        return failure(403, "operator_session_required", "Sign in to browse the Codex model catalog.")
    try:
        catalog = read_codex_models()
    except (OSError, ValueError, TypeError, KeyError, AttributeError) as error:
        log(f"Codex model catalog unavailable: {type(error).__name__}", "warning")
        return failure(503, "codex_catalog_unavailable", "Codex has no readable local model catalog.")
    return JSONResponse(catalog, headers={"Cache-Control": "no-store"})


@router.post("/operator/session/refresh")
def refresh_operator_session(request: Request) -> JSONResponse:
    return operator_write(request, "/api/operator/session/refresh")


@router.post("/operator/session/logout")
def close_operator_session(request: Request) -> JSONResponse:
    response = operator_write(request, "/api/operator/session/logout")
    response.delete_cookie(SITE_SESSION_COOKIE, path=SITE_SESSION_PATH)
    response.delete_cookie(UPSTREAM_SESSION_COOKIE, path=UPSTREAM_READ_SESSION_PATH)
    return response


@router.post("/thread/message")
def post_thread_message(request: Request, message: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/thread/message", message)


@router.post("/advisor/message")
def post_advisor_message(request: Request, message: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/advisor/message", message)


@router.post("/thread/attachment")
async def upload_thread_attachment(request: Request) -> JSONResponse:
    """Store one pasted screenshot with LinchMoot for the next post to that project's thread.

    The browser sends the image as the request body and names the project in a header. LinchMoot takes a form upload,
    checks the bytes itself and answers with the stored name the post then refers to.
    """
    project_path = request.headers.get(PROJECT_PATH_HEADER, "")
    content_type = request.headers.get("Content-Type", "")
    if FORM_SAFE_PATH.fullmatch(project_path) is None:
        return failure(400, "project_path_required", "Name the project whose thread the screenshot is for.")
    if content_type not in ATTACHMENT_TYPES:
        log(f"Thread attachment refused: project={project_path}, reason=type_not_accepted", "warning")
        return failure(415, "attachment_type_not_accepted", "Only PNG, JPEG, WEBP and GIF screenshots are accepted.")
    content = await request.body()
    if len(content) > MAX_ATTACHMENT_BYTES:
        log(f"Thread attachment refused: project={project_path}, reason=too_large, bytes={len(content)}", "warning")
        return failure(413, "attachment_too_large", "A screenshot may be at most 8 MiB.")
    boundary = uuid4().hex
    form = (
        f'--{boundary}\r\nContent-Disposition: form-data; name="project_path"\r\n\r\n{project_path}\r\n'
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="screenshot"\r\n'
        f"Content-Type: {content_type}\r\n\r\n"
    ).encode() + content + f"\r\n--{boundary}--\r\n".encode()
    answer, _ = await run_in_threadpool(
        call_linchmoot, request, "/api/thread/attachment", "POST", None, False, (form, f"multipart/form-data; boundary={boundary}"),
    )
    return answer


@router.get("/attachments/{name}")
def read_attachment(request: Request, name: str) -> Response:
    """One stored screenshot, as LinchMoot serves it. LinchMoot serves only attachments a thread message refers to."""
    if ATTACHMENT_NAME.fullmatch(name) is None:
        return failure(404, "attachment_not_found", "No such attachment.")
    backend = request.app.state.areas["linchmoot"].backend_url
    if backend is None:
        log("LinchMoot attachment unavailable: no backend URL configured", "error")
        return failure(503, "backend_unavailable", "LinchMoot is unavailable.")
    log(f"LinchMoot attachment requested: name={name}", "info")
    try:
        with urlopen(f"{backend.rstrip('/')}/api/attachments/{name}", timeout=UPSTREAM_TIMEOUT_SECONDS) as upstream:
            content = upstream.read()
            media_type = upstream.headers.get_content_type()
    except HTTPError as error:
        refusal = upstream_refusal(error, "LinchMoot")
        log(f"LinchMoot attachment refused: name={name}, http_status={error.code}", "warning")
        return refusal
    except (URLError, TimeoutError, ConnectionError) as error:
        log(f"LinchMoot attachment unavailable: name={name}, error_type={type(error).__name__}", "warning")
        return failure(503, "backend_unavailable", "LinchMoot is unavailable.")
    log(f"LinchMoot attachment served: name={name}, bytes={len(content)}", "success")
    return Response(content=content, media_type=media_type)


@router.get("/tasks/{task_id}")
def read_task(request: Request, task_id: int) -> JSONResponse:
    return read(request, f"/api/tasks/{task_id}")


@router.post("/thread/operator_read")
def advance_operator_read(request: Request, cursor: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/thread/operator_read", cursor)


@router.patch("/thread/{message_id}")
def revise_thread_message(request: Request, message_id: int, revision: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, f"/api/thread/{message_id}", revision, "PATCH")


@router.post("/thread/{message_id}/delete")
def delete_thread_message(request: Request, message_id: int, deletion: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, f"/api/thread/{message_id}/delete", deletion)


@router.get("/skills")
def read_skill_catalog(request: Request) -> JSONResponse:
    return call_linchmoot(request, "/api/operator/skills/catalog", operator=True)[0]


@router.get("/skills/recent-usage")
def read_skill_recent_usage(request: Request) -> JSONResponse:
    """Rank skill options from one page of LinchMoot's operator-only dispatch audit."""
    response, _ = call_linchmoot(request, "/api/operator/skills/invocations", operator=True)
    if response.status_code != 200:
        return response

    payload = json.loads(response.body)
    rows = payload.get("invocations") if isinstance(payload, dict) and payload.get("ok") is True else None
    if not isinstance(rows, list) or any(
        not isinstance(row, dict) or not isinstance(row.get("skill_id"), str)
        or not isinstance(row.get("delivery_outcome"), str)
        for row in rows
    ):
        log("Skill usage read failed: invalid LinchMoot invocation audit response", "error")
        return own_failure(request, 502, "InvalidSkillAudit", "LinchMoot returned an invalid skill audit response.")

    dispatch_counts = Counter(row["skill_id"] for row in rows if row["delivery_outcome"] == "dispatched")
    return own_body(request, {
        "ok": True,
        "skills": [
            {"skill_id": skill_id, "dispatch_count": count}
            for skill_id, count in sorted(dispatch_counts.items(), key=lambda entry: (-entry[1], entry[0]))
        ],
    })


@router.post("/skills/invoke")
def invoke_skill(request: Request, invocation: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/operator/skills/invoke", invocation)


@router.get("/settings/quota-gate")
def read_quota_gate(request: Request) -> JSONResponse:
    """The operator's quota-gate modes and readings, relayed from LinchMoot with the operator session."""
    if request.query_params:
        log("Quota gate read refused: reason=InvalidArgument", "warning")
        return failure(
            400, "InvalidArgument",
            f"{', '.join(sorted(request.query_params))} not accepted; this read takes no query parameters.",
        )
    return call_linchmoot(request, "/api/settings/quota-gate", operator=True)[0]


class GlobalSettingOverride(BaseModel):
    key: str
    value: StrictBool | StrictInt | StrictStr


@router.get("/settings/catalog")
def read_operator_settings_catalog(request: Request) -> JSONResponse:
    return call_linchmoot(request, "/api/linchmoot/settings?view=catalog", operator=True)[0]


@router.get("/settings/codex-compaction")
def read_codex_compaction_status(request: Request) -> JSONResponse:
    return call_linchmoot(request, "/api/linchmoot/settings?view=codex-compaction", operator=True)[0]


@router.post("/agents/{agent_id}/compact")
def queue_codex_compaction(request: Request, agent_id: str) -> JSONResponse:
    return operator_write(request, f"/api/linchmoot/settings/codex-compaction/{quote(agent_id, safe='')}")


@router.post("/settings/override")
def write_global_setting(request: Request, payload: GlobalSettingOverride) -> JSONResponse:
    return operator_write(request, "/api/settings/override", {
        "key": payload.key, "scope_type": "global", "value": payload.value,
    })


class FleetDispatchSetting(BaseModel):
    enabled: StrictBool


@router.post("/settings/dispatch/{stage}")
def write_fleet_dispatch(
    request: Request, stage: Literal["review", "documentation", "sync"], payload: FleetDispatchSetting,
) -> JSONResponse:
    return operator_write(request, f"/api/dispatch/fleet/{stage}", {"enabled": payload.enabled})


class ProjectDispatchSetting(FleetDispatchSetting):
    project_path: str


@router.post("/settings/project/{setting}")
def write_project_setting(
    request: Request,
    setting: Literal["auto_sync", "auto_wait", "review_dispatch", "documentation_dispatch"],
    payload: ProjectDispatchSetting,
) -> JSONResponse:
    project_path = payload.project_path.strip()
    if project_path in {"", "*", "global", "__all__"}:
        return failure(400, "InvalidArgument", "Select a specific project.")
    return operator_write(request, f"/api/projects/{setting}", {
        "project_path": project_path, "enabled": payload.enabled,
    })


@router.post("/settings/quota-gate")
def write_quota_gate(request: Request, payload: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    """Set one surface and provider's quota mode through LinchMoot; the body and any refusal pass through unchanged."""
    unknown = sorted(set(request.query_params) | (set(payload) - {"surface", "provider", "mode"}))
    if unknown:
        log("Quota gate write refused: reason=InvalidArgument", "warning")
        return failure(
            400, "InvalidArgument",
            f"{', '.join(unknown)} not accepted; the body takes surface, provider and mode.",
        )
    return operator_write(request, "/api/settings/quota-gate", payload)


@router.get("/mcp-servers")
def read_mcp_servers(request: Request) -> JSONResponse:
    """This site's own read of the configured MCP server names; the body carries service_version, not a relay version."""
    servers = scan_mcp_servers(request)
    if servers is None:
        return own_failure(request, 503, "mcp_not_configured", "The LinchMoot area names no MCP configuration files in site.json.")
    rows = [{"server_name": server["server_name"], "plugin_name": server["plugin_name"]} for server in servers]
    return own_body(request, {"ok": True, "servers": rows, "returned": len(rows), "available": len(rows), "complete": True})


@router.post("/mcp-servers/reconnect")
def reconnect_mcp_server(request: Request, reconnect: McpReconnect) -> JSONResponse:
    """Type the reconnect command for one configured server into one Claude agent's terminal, as the operator."""
    servers = scan_mcp_servers(request)
    if servers is None:
        return failure(503, "mcp_not_configured", "The LinchMoot area names no MCP configuration files in site.json.")
    server = next((entry for entry in servers
                   if entry["server_name"] == reconnect.server_name and entry["plugin_name"] == reconnect.plugin_name), None)
    if server is None:
        log(f"MCP reconnect refused: agent={reconnect.target_agent_id}, reason=server_not_configured", "warning")
        return failure(404, "mcp_server_not_configured", "That MCP server is not in the configuration files now.")
    listing = read(request, AGENTS_PATH)
    if listing.status_code != HTTPStatus.OK:
        return listing
    agent = next((row for row in json.loads(listing.body)["items"] if row["agent_id"] == reconnect.target_agent_id), None)
    if agent is None:
        log(f"MCP reconnect refused: agent={reconnect.target_agent_id}, reason=agent_not_online", "warning")
        return failure(404, "agent_not_online", "LinchMoot lists no online agent with that id.")
    if agent["presentation"]["runtime_client"] != MCP_RECONNECT_CLIENT:
        log(f"MCP reconnect refused: agent={reconnect.target_agent_id}, reason=not_a_claude_agent", "warning")
        return failure(409, "not_a_claude_agent", "/mcp reconnect is a Claude Code command; this agent runs another client.")
    command = mcp_reconnect_command(server, agent["project_path"])
    sent = operator_write(request, "/api/session-input/send", {
        "target_agent_id": reconnect.target_agent_id, "text": command, "submit": True,
    })
    if sent.status_code != HTTPStatus.OK:
        return sent
    return JSONResponse({**json.loads(sent.body), "command": command})


@router.post("/command/send-message")
def send_agent_message(request: Request, message: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/command/send-message", message)


@router.post("/session-input/send")
def send_session_input(request: Request, delivery: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/session-input/send", delivery)


@router.post("/agents/{agent_id}/relieve")
def relieve_seat(request: Request, agent_id: str, relief: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, f"/api/agents/{quote(agent_id, safe='')}/relieve", relief)


@router.post("/deliberation/pause")
def pause_project(request: Request, pause: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/deliberation/pause", pause)


@router.post("/operator/assess-relieve-idle-agents")
def assess_relieve_idle_agents(request: Request) -> JSONResponse:
    return operator_write(request, "/api/operator/assess-relieve-idle-agents")


@router.post("/operator/relieve-idle-agents")
def relieve_idle_agents(request: Request, payload: Annotated[dict[str, Any], Body()]) -> JSONResponse:
    return operator_write(request, "/api/operator/relieve-idle-agents", payload)

