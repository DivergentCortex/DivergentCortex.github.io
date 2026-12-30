"""Direct synapse_v33 reads for the LinchMoot area: agent activity, agent detail and thread messages.

Each read runs one SQL statement over a public view or page function through the stored reader credential named by
the LinchMoot area's reader_secret in site.json, and returns the SQL columns under their own names. The page functions
compute items, returned, available, complete, page, page_size and next_page; the detail view is read through a
page so its counts come from SQL too. Nothing here counts, filters or reshapes a value.

v_agent_detail holds one row per agent_id, so the detail read is always complete and needs no continuation.

Reads require the signed-in LinchMoot operator: the session cookie this site holds is checked with LinchMoot before the
database is touched. This is a read-only permission and grants no write. The file starts with an underscore, so the
endpoint loader does not mount it as a route module.
"""

import json
import time

from api.endpoints.linchmoot._relay import (
    AGENT_ID,
    SITE_SESSION_COOKIE,
    OwnDataResponse,
    own_body,
    own_failure,
    read_linchmoot,
)
from fastapi import Request
from pylogger import log
from pypostgres import DatabaseError, get_db

OPERATOR_SESSION_PATH = "/api/operator/session"
DEFAULT_PAGE = 1
DEFAULT_PAGE_SIZE = 50
MAX_PAGE_SIZE = 200
# The page functions take an integer page; PostgreSQL's integer ceiling bounds it.
MAX_PAGE = 2147483647
MAX_TEXT_LENGTH = 512

PAGE_COLUMNS = "items, returned, available, complete, page, page_size, next_page"
ACTIVITY_SQL = f"SELECT {PAGE_COLUMNS} FROM public.fn_agent_activity_page(%s, %s, %s, %s)"
MESSAGES_SQL = f"SELECT {PAGE_COLUMNS} FROM public.fn_thread_messages_page(%s, %s, %s, %s)"
DETAIL_SQL = "SELECT * FROM public.v_agent_detail WHERE agent_id = %s ORDER BY agent_id"

ACTIVITY_PARAMETERS = frozenset({"view", "project_path", "activity", "page", "page_size"})
MESSAGES_PARAMETERS = frozenset({"view", "project_path", "topic", "page", "page_size"})
DETAIL_PARAMETERS = frozenset({"view", "id"})
# Neither page function takes a filter or an order argument; each is refused by name until SQL supplies one.
UNSUPPORTED_SELECTORS = ("filter", "order")


def refuse(request: Request, route: str, status: int, code: str, message: str, started: float) -> OwnDataResponse:
    """Log the refusal and return it in the error envelope."""
    log(f"{route} refused (code={code}, status={status}, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
    return own_failure(request, status, code, message)


def require_operator(request: Request) -> OwnDataResponse | None:
    """None when LinchMoot confirms the signed-in operator; a 401 when there is no session or it is not valid; a 503 when LinchMoot cannot say.

    The cookie and LinchMoot's answer are never logged or returned.
    """
    if request.cookies.get(SITE_SESSION_COOKIE) is None:
        return own_failure(request, 401, "authentication_required", "Sign in as the LinchMoot operator to read this view.")
    answer = read_linchmoot(request, OPERATOR_SESSION_PATH, operator=True)
    if answer.status_code in (401, 403):
        return own_failure(request, 401, "authentication_required", "The LinchMoot operator session is not valid; sign in again.")
    if answer.status_code != 200:
        return own_failure(request, 503, "backend_unavailable", "LinchMoot could not confirm the operator session.")
    try:
        confirmed = json.loads(answer.body).get("authenticated")
    except (ValueError, AttributeError):
        return own_failure(request, 503, "backend_unavailable", "LinchMoot answered the operator session check with an unreadable body.")
    if confirmed is not True:
        return own_failure(request, 401, "authentication_required", "The LinchMoot operator session is not valid; sign in again.")
    return None


def unaccepted(request: Request, allowed: frozenset[str]) -> str | None:
    """The sorted names of the query parameters this view does not accept, joined, or None."""
    names = sorted({key for key in request.query_params if key not in allowed})
    return ", ".join(names) if names else None


def bounded_integer(value: str | None, name: str, default: int, minimum: int, maximum: int) -> int | str:
    """The integer, the default when none was sent, or the refusal message naming the limit."""
    if value is None:
        return default
    try:
        number = int(value)
    except ValueError:
        return f"{name} must be a whole number from {minimum} through {maximum}."
    if number < minimum or number > maximum:
        return f"{name} must be from {minimum} through {maximum}."
    return number


def text_problem(value: str | None, name: str) -> str | None:
    """The refusal message when a sent value is blank or longer than the limit; None when it is acceptable or not sent."""
    if value is not None and (not value.strip() or len(value) > MAX_TEXT_LENGTH):
        return f"{name} must be 1 through {MAX_TEXT_LENGTH} characters."
    return None


def reader_ready(request: Request) -> bool:
    """Whether the LinchMoot area names a stored reader credential."""
    return request.app.state.areas["linchmoot"].reader_secret is not None


def read_page_function(
    request: Request, route: str, statement: str, sql: str, arguments: tuple[object, ...], started: float,
) -> OwnDataResponse:
    """Run one page function and return its single row, the SQL columns under their own names."""
    database = request.app.state.areas["linchmoot"].id
    try:
        rows = get_db(database).query(statement, sql, arguments)
    except DatabaseError as error:
        log(
            f"{route} read failed (view={statement}, error_type={type(error).__name__}, "
            f"duration_ms={int((time.monotonic() - started) * 1000)})", "error",
        )
        return own_failure(request, 503, "view_unavailable", f"{statement} could not be read; retry, or check the API log.")
    if len(rows) != 1:
        log(f"{route} read invalid (view={statement}, reason=page_row_count, duration_ms={int((time.monotonic() - started) * 1000)})", "error")
        return own_failure(request, 502, "view_invalid_response", f"{statement} did not return one page row.")
    row = rows[0]
    log(
        f"{route} served (view={statement}, returned={row['returned']}, available={row['available']}, "
        f"complete={row['complete']}, duration_ms={int((time.monotonic() - started) * 1000)})", "success",
    )
    return own_body(request, row)


def paged_arguments(request: Request, route: str, started: float, filter_name: str) -> tuple[object, ...] | OwnDataResponse:
    """The project, filter, page and page size for a page function, or the refusal naming the first bad parameter."""
    project = request.query_params.get("project_path")
    chosen = request.query_params.get(filter_name)
    page = bounded_integer(request.query_params.get("page"), "page", DEFAULT_PAGE, 1, MAX_PAGE)
    size = bounded_integer(request.query_params.get("page_size"), "page_size", DEFAULT_PAGE_SIZE, 1, MAX_PAGE_SIZE)
    problems = (
        text_problem(project, "project_path"), text_problem(chosen, filter_name),
        page if isinstance(page, str) else None, size if isinstance(size, str) else None,
    )
    for problem in problems:
        if problem is not None:
            return refuse(request, route, 400, "invalid_parameter", problem, started)
    return (project, chosen, page, size)


def read_direct(request: Request, route: str, allowed: frozenset[str], statement: str, sql: str, filter_name: str) -> OwnDataResponse:
    """The shared path of the two paged reads: validate, authorize, then read."""
    started = time.monotonic()
    log(f"{route} requested", "info")
    selectors = [name for name in UNSUPPORTED_SELECTORS if name in request.query_params]
    if selectors:
        return refuse(
            request, route, 400, "InvalidArgument",
            f"{' and '.join(selectors)} not available: {statement} takes only {', '.join(sorted(allowed - {'view'}))}, "
            "and has no filter or sort argument.", started,
        )
    extra = unaccepted(request, allowed)
    if extra is not None:
        return refuse(request, route, 400, "InvalidArgument", f"{extra} not accepted here; accepted: {', '.join(sorted(allowed))}.", started)
    arguments = paged_arguments(request, route, started, filter_name)
    if isinstance(arguments, OwnDataResponse):
        return arguments
    denied = require_operator(request)
    if denied is not None:
        log(f"{route} refused (code=operator_session, status={denied.status_code}, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return denied
    if not reader_ready(request):
        log(f"{route} unavailable (reason=reader_secret_not_configured, duration_ms={int((time.monotonic() - started) * 1000)})", "error")
        return own_failure(request, 503, "view_unavailable", "The LinchMoot area names no stored reader credential in site.json (reader_secret).")
    project, chosen, page, size = arguments
    return read_page_function(request, route, statement, sql, (project, chosen, page, size), started)


def read_agent_activity(request: Request) -> OwnDataResponse:
    """GET ?view=activity: public.fn_agent_activity_page; activity matches the activity column exactly."""
    return read_direct(request, "LinchMoot agent activity read", ACTIVITY_PARAMETERS, "fn_agent_activity_page", ACTIVITY_SQL, "activity")


def read_thread_messages(request: Request) -> OwnDataResponse:
    """GET ?view=messages_read: public.fn_thread_messages_page; topic matches the topic column exactly."""
    return read_direct(request, "LinchMoot thread messages read", MESSAGES_PARAMETERS, "fn_thread_messages_page", MESSAGES_SQL, "topic")


def read_agent_detail(request: Request) -> OwnDataResponse:
    """GET ?view=detail&id=: public.v_agent_detail for one exact agent_id, paged so SQL supplies returned, available and complete."""
    route = "LinchMoot agent detail read"
    started = time.monotonic()
    agent_id = request.query_params.get("id")
    log(f"{route} requested", "info")
    extra = unaccepted(request, DETAIL_PARAMETERS)
    if extra is not None:
        return refuse(request, route, 400, "InvalidArgument", f"{extra} not accepted here; accepted: id, view.", started)
    if agent_id is None:
        return refuse(request, route, 400, "parameter_required", "id required for this view.", started)
    if AGENT_ID.fullmatch(agent_id) is None:
        return refuse(
            request, route, 400, "invalid_id",
            "id must be an agent id of letters, digits, dot, underscore and hyphen, starting with a letter or digit.", started,
        )
    denied = require_operator(request)
    if denied is not None:
        log(f"{route} refused (code=operator_session, status={denied.status_code}, duration_ms={int((time.monotonic() - started) * 1000)})", "warning")
        return denied
    if not reader_ready(request):
        log(f"{route} unavailable (reason=reader_secret_not_configured, duration_ms={int((time.monotonic() - started) * 1000)})", "error")
        return own_failure(request, 503, "view_unavailable", "The LinchMoot area names no stored reader credential in site.json (reader_secret).")
    try:
        page = get_db(request.app.state.areas["linchmoot"].id).query_page("v_agent_detail", DETAIL_SQL, (agent_id,))
    except DatabaseError as error:
        log(
            f"{route} read failed (view=v_agent_detail, error_type={type(error).__name__}, "
            f"duration_ms={int((time.monotonic() - started) * 1000)})", "error",
        )
        return own_failure(request, 503, "view_unavailable", "v_agent_detail could not be read; retry, or check the API log.")
    if page.returned == 0:
        return refuse(request, route, 404, "not_found", "No agent has that id.", started)
    log(
        f"{route} served (view=v_agent_detail, returned={page.returned}, available={page.available}, "
        f"complete={page.complete}, duration_ms={int((time.monotonic() - started) * 1000)})", "success",
    )
    return own_body(request, {"rows": page.rows, "returned": page.returned, "available": page.available, "complete": page.complete})
