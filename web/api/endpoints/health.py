"""GET /health. Reports the service and its version. No database check until pypostgres is adopted."""

from __future__ import annotations

import time

from fastapi import APIRouter, Request
from pydantic import BaseModel
from pylogger import log

STATUS_OK = "ok"

router = APIRouter()


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str | None
    service_version: str | None


@router.get("/health", response_model=HealthResponse)
def read_health(request: Request) -> HealthResponse:
    started = time.monotonic()
    service_name = request.app.state.service_name
    log(f"Health probe requested (path=/health, service={service_name})", "info")
    try:
        response = HealthResponse(
            status=STATUS_OK,
            service=service_name,
            version=request.app.state.version,
            service_version=request.app.state.version,
        )
    except Exception as error:
        log(
            f"Health probe failed (path=/health, service={service_name}, "
            f"error_type={type(error).__name__}, duration_ms={int((time.monotonic() - started) * 1000)})",
            "error",
        )
        raise
    log(
        f"Health probe answered (path=/health, status={response.status}, version={response.version}, "
        f"duration_ms={int((time.monotonic() - started) * 1000)})",
        "info",
    )
    return response
