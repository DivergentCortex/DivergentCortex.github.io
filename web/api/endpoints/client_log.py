"""Receive one browser log record through canonical pylogger."""

import json
import time

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, Response
from pylogger import CLIENT_LOG_CROSS_ORIGIN, ingest_client_log, log
from starlette.concurrency import run_in_threadpool

router = APIRouter()


@router.post("/api/client-log", status_code=204)
async def receive_client_log(request: Request) -> Response:
    started = time.monotonic()
    log("Client log ingestion requested", "info")
    try:
        body = await request.body()
        try:
            record = json.loads(body)
        except (ValueError, UnicodeDecodeError):
            log(
                "Client log ingestion failed (reason=invalid_json, "
                f"duration_ms={int((time.monotonic() - started) * 1000)})",
                "error",
            )
            return JSONResponse(
                {"service_version": None, "error": {
                    "code": "client_log_invalid_json",
                    "message": "Invalid JSON record; correct the body and retry.",
                }},
                status_code=400,
            )
        refusal = await run_in_threadpool(
            ingest_client_log,
            record,
            origin=request.headers.get("origin"),
            host=request.headers.get("host"),
            body_length=len(body),
            target="default",
            default_component="browser",
        )
        if refusal is not None:
            status = 403 if refusal.code == CLIENT_LOG_CROSS_ORIGIN else 400
            log(
                f"Client log ingestion failed (code={refusal.code}, "
                f"duration_ms={int((time.monotonic() - started) * 1000)})",
                "error",
            )
            return JSONResponse(
                {"service_version": None, "error": {
                    "code": refusal.code,
                    "message": f"{refusal.reason}; correct the request and retry.",
                }},
                status_code=status,
            )
    except Exception as error:
        log(
            f"Client log ingestion failed (error_type={type(error).__name__}, "
            f"duration_ms={int((time.monotonic() - started) * 1000)})",
            "error",
        )
        raise
    log(f"Client log accepted (duration_ms={int((time.monotonic() - started) * 1000)})", "success")
    return Response(status_code=204)
