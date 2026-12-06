"""Framework error transport for the recorded Decision 364 contract.

No exception input, headers, locals or exception messages enter diagnostics for
unhandled errors. Stack coordinates preserve the failure site without secrets.
"""

from http import HTTPStatus
from http.client import responses
from traceback import extract_tb

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pylogger import log
from starlette.exceptions import HTTPException


async def http_error(request: Request, error: HTTPException) -> JSONResponse:
    if error.status_code == HTTPStatus.NOT_FOUND:
        code = "not_found"
        message = (f"No resource at {request.method} {request.url.path}. "
                   "Check the route against GET /openapi.json.")
    else:
        code = f"http_{error.status_code}"
        message = error.detail if isinstance(error.detail, str) else responses.get(error.status_code, "HTTP error")
    log(
        f"HTTP request failed (method={request.method}, path={request.url.path}, "
        f"status={error.status_code}, code={code}, error_type={type(error).__name__})",
        "error",
    )
    return JSONResponse({"error": {"code": code, "message": message}},
                        status_code=error.status_code, headers=error.headers)


async def validation_error(request: Request, error: RequestValidationError) -> JSONResponse:
    first = error.errors()[0]
    field = ".".join(str(part) for part in first["loc"])
    reason = first["msg"]
    code = "invalid_request"
    log(
        f"Request validation failed (method={request.method}, path={request.url.path}, "
        f"status=422, code={code}, error_type={type(error).__name__}, "
        f"field={field}, reason_type={first['type']})",
        "error",
    )
    return JSONResponse(
        {"error": {"code": code, "message":
                   f"Request failed validation: {field} {reason}. Correct the named field and retry."}},
        status_code=HTTPStatus.UNPROCESSABLE_ENTITY,
    )


async def internal_error(request: Request, error: Exception) -> JSONResponse:
    stack = [(frame.filename, frame.lineno, frame.name) for frame in extract_tb(error.__traceback__)]
    code = "internal_error"
    log(
        f"Unhandled request failure (method={request.method}, path={request.url.path}, "
        f"status=500, code={code}, error_type={type(error).__name__}, stack={stack})",
        "error",
    )
    return JSONResponse(
        {"error": {"code": code, "message":
                   f"The service failed while handling {request.method} {request.url.path}. "
                   "See the service log for the diagnostic."}},
        status_code=HTTPStatus.INTERNAL_SERVER_ERROR,
    )
