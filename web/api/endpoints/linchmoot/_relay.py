"""Read-only relay to LinchMoot's own HTTP API for the LinchMoot area's parameterized read routes.

Each route names the LinchMoot path a view reads, the query parameters it forwards and the ones it requires.
LinchMoot's payload goes back under its own keys and status, unchanged. A request that names an unknown view,
an unexpected parameter or lacks a required one is refused with the error envelope before LinchMoot is called.
The file starts with an underscore, so the endpoint loader does not mount it as a route module.
"""

import json
import re
from typing import NamedTuple

from api import relay_contract

# Re-exported for the LinchMoot modules that import them from this relay module; their one definition is the shared relay contract.
from api.relay_contract import (  # noqa: F401
    OwnDataResponse,
    RelayRoute,
    failure,
    own_body,
    own_failure,
    read_upstream,
    status_phrase,
    upstream_refusal,
)
from fastapi import Request
from fastapi.responses import JSONResponse

# The slowest reads LinchMoot serves are the token burn alerts and the task list, a few megabytes each.
READ_TIMEOUT_SECONDS = 20

# LinchMoot keys tasks and sessions by 64-bit integer; eighteen digits always fit.
MAX_ID_DIGITS = 18
POSITIVE_ID = re.compile(rf"[1-9][0-9]{{0,{MAX_ID_DIGITS - 1}}}")
# An agent id starts with a letter or digit and holds no slash or leading dot, so it stays one path segment.
AGENT_ID = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,127}")

# LinchMoot's operator session cookie, and the name this site stores the relayed value under.
UPSTREAM_SESSION_COOKIE = "operator_session"
SITE_SESSION_COOKIE = "linchmoot_operator_session"


class ReadView(NamedTuple):
    """One view of a read route: the LinchMoot path it reads, the parameters it forwards and the ones it requires.

    An operator view is one LinchMoot serves only to a signed-in operator: the session this site holds is relayed with it.
    """

    path: str
    allowed: frozenset[str]
    required: frozenset[str] = frozenset()
    operator: bool = False


# A view that is several LinchMoot reads: each read's payload goes back unchanged under the section name the
# consolidated config files use for it.
Sections = dict[str, ReadView]


def choose_view(
    views: dict[str, ReadView | Sections], view: str | None, default: str,
) -> ReadView | Sections | JSONResponse:
    """The named view, the default when none is named, or a 400 naming the views that exist."""
    name = default if view is None else view
    chosen = views.get(name)
    if chosen is None:
        return failure(400, "view_not_found", f"view must be one of {', '.join(sorted(views))}.")
    return chosen


def positive_id(value: str | None, name: str) -> int | None | JSONResponse:
    """None when the caller sent no id, the id as an integer, or a 400 when it is not a positive whole number of at most 18 digits."""
    if value is None:
        return None
    if POSITIVE_ID.fullmatch(value) is None:
        return failure(400, "invalid_id", f"{name} must be a positive whole number of at most {MAX_ID_DIGITS} digits.")
    return int(value)


def checked_query(
    request: Request, view: ReadView | Sections, controls: frozenset[str],
) -> list[tuple[str, str]] | JSONResponse:
    """The query parameters LinchMoot receives: every one the caller sent except this route's own controls.

    A parameter the view does not forward is a 400 InvalidArgument naming it and the accepted set; a required
    parameter the request lacks is a 400 parameter_required naming it. A view of several reads accepts what
    any of its reads accepts and requires what any of them requires.
    """
    if isinstance(view, dict):
        view = ReadView(
            "", frozenset().union(*(read.allowed for read in view.values())),
            frozenset().union(*(read.required for read in view.values())),
        )
    query = relay_contract.checked_query(request, view.allowed, controls)
    if isinstance(query, JSONResponse):
        return query
    missing = sorted(view.required - {key for key, _ in query})
    if missing:
        return failure(400, "parameter_required", f"{', '.join(missing)} required.")
    return query


def read_linchmoot(
    request: Request, path: str, query: list[tuple[str, str]] | None = None, operator: bool = False,
) -> JSONResponse:
    """GET one LinchMoot path and return its payload and status unchanged.

    With operator set, the session cookie this site holds goes upstream; it is never logged or returned.
    An unreachable LinchMoot is 503 backend_unavailable; a refusal keeps LinchMoot's status and its own reason.
    """
    headers = {}
    session = request.cookies.get(SITE_SESSION_COOKIE) if operator else None
    if session:
        headers["Cookie"] = f"{UPSTREAM_SESSION_COOKIE}={session}"
    return read_upstream(
        request, "linchmoot", path, query, READ_TIMEOUT_SECONDS, "LinchMoot", headers=headers, target_prefix="GET ",
    )


def read_sections(request: Request, sections: Sections, query: list[tuple[str, str]]) -> JSONResponse:
    """GET each section's LinchMoot path and return one object holding every payload unchanged under its section name.

    Each read receives only the parameters it accepts. The first read LinchMoot refuses ends the request with that error.
    """
    body = {}
    for name, read in sections.items():
        forwarded = [(key, value) for key, value in query if key in read.allowed]
        answer = read_linchmoot(request, read.path, forwarded or None, operator=read.operator)
        if answer.status_code != 200:
            return answer
        body[name] = json.loads(answer.body)
    return JSONResponse(body)


def read_chosen(
    request: Request, chosen: ReadView | Sections, query: list[tuple[str, str]], path: str | None = None,
) -> JSONResponse:
    """Read one view: its single LinchMoot path (or the path given with its id filled in) or all of its sections."""
    if isinstance(chosen, dict):
        return read_sections(request, chosen, query)
    return read_linchmoot(request, path or chosen.path, query, operator=chosen.operator)
