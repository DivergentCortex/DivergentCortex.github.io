"""Framework error transport: one envelope for refused, invalid and failed requests.

A parameter or request that fails validation answers 400 InvalidArgument; any other HTTP error takes
its status name as its code. The envelope carries service_version unless the route set
request.state.relayed, which means it carries another service's data and stamps its own release.
No exception input, headers, locals or exception messages enter diagnostics for
unhandled errors. Stack coordinates preserve the failure site without secrets.
"""

from collections.abc import Mapping
from http import HTTPStatus
from http.client import responses
from traceback import extract_tb

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pylogger import log
from starlette.exceptions import HTTPException

INVALID_ARGUMENT = "InvalidArgument"
# Declaring the 4XX range keeps FastAPI from advertising a 422 for its own validation, which answers 400.
# A relayed upstream 422 keeps its status.
CLIENT_ERROR_RESPONSES: dict[int | str, dict[str, str]] = {
    "4XX": {"description": "Refused request, in the error envelope. Failed validation answers 400 InvalidArgument."},
}


def envelope(request: Request, status: int, code: str, message: str,
             headers: Mapping[str, str] | None = None) -> JSONResponse:
    """The error envelope: the release loaded at startup, null when none was established, beside the error."""
    body = {"error": {"code": code, "message": message}}
    if not getattr(request.state, "relayed", False):
        body = {"service_version": request.app.state.version, **body}
    return JSONResponse(body, status_code=status, headers=headers)


def error_code(status: int) -> str:
    """The stable code for an HTTP error status, or http_error for a status HTTPStatus does not name."""
    if status == HTTPStatus.BAD_REQUEST:
        return INVALID_ARGUMENT
    try:
        return HTTPStatus(status).name.lower()
    except ValueError:
        return "http_error"


async def http_error(request: Request, error: HTTPException) -> JSONResponse:
    code = error_code(error.status_code)
    if error.status_code == HTTPStatus.NOT_FOUND:
        message = (f"No resource at {request.method} {request.url.path}. "
                   "Check the route against GET /openapi.json.")
    else:
        message = error.detail if isinstance(error.detail, str) else responses.get(error.status_code, "HTTP error")
    log(
        f"HTTP request failed (method={request.method}, path={request.url.path}, "
        f"status={error.status_code}, code={code}, error_type={type(error).__name__})",
        "error",
    )
    return envelope(request, error.status_code, code, message, error.headers)


async def validation_error(request: Request, error: RequestValidationError) -> JSONResponse:
    first = error.errors()[0]
    field = ".".join(str(part) for part in first["loc"])
    reason = first["msg"]
    log(
        f"Request validation failed (method={request.method}, path={request.url.path}, "
        f"status=400, code={INVALID_ARGUMENT}, error_type={type(error).__name__}, "
        f"field={field}, reason_type={first['type']})",
        "error",
    )
    return envelope(request, HTTPStatus.BAD_REQUEST, INVALID_ARGUMENT,
                    f"Request failed validation: {field} {reason}. Correct the named field and retry.")


async def internal_error(request: Request, error: Exception) -> JSONResponse:
    stack = [(frame.filename, frame.lineno, frame.name) for frame in extract_tb(error.__traceback__)]
    code = "internal_error"
    log(
        f"Unhandled request failure (method={request.method}, path={request.url.path}, "
        f"status=500, code={code}, error_type={type(error).__name__}, stack={stack})",
        "error",
    )
    return envelope(request, HTTPStatus.INTERNAL_SERVER_ERROR, code,
                    f"The service failed while handling {request.method} {request.url.path}. "
                    "See the service log for the diagnostic.")
