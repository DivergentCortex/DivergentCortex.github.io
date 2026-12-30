"""Authenticated snapshot of peer-connected TCP and UDP sockets on the Visage host."""

from shutil import which

from api.endpoints.linchmoot._direct import require_operator
from api.endpoints.telemetry._sockets import socket_applications
from api.relay_contract import OwnDataResponse, checked_query, own_body, own_failure
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pylogger import log
from pyprocess import ProcessError, run_command

router = APIRouter()


@router.get("/operator/network-sockets")
def read_network_sockets(request: Request) -> JSONResponse:
    rejected = checked_query(request, frozenset())
    if isinstance(rejected, JSONResponse):
        return rejected
    denied = require_operator(request)
    if denied is not None:
        return denied
    response = collect_network_sockets(request)
    response.headers["Cache-Control"] = "private, no-store"
    return response


def collect_network_sockets(request: Request) -> OwnDataResponse:
    ss = which("ss")
    if ss is None:
        return own_failure(request, 503, "socket_inventory_unavailable", "iproute2 is required to read local sockets.")
    try:
        result = run_command([ss, "-H", "-a", "-t", "-u", "-n", "-p", "-O"],
                             env={"LC_ALL": "C"}, timeout_seconds=2, max_output_bytes=2 * 1024 * 1024)
    except (ProcessError, OSError):
        log("Host network socket snapshot failed", "warning")
    else:
        if result.succeeded:
            body = socket_applications(result.stdout)
            log(f"Host network socket snapshot returned groups={len(body['rows'])} duration_ms={result.duration_ms}", "info")
            return own_body(request, body)
        log(f"Host network socket snapshot failed (ss exit={result.returncode})", "warning")
    return own_failure(request, 503, "socket_inventory_unavailable", "Visage could not read the workstation socket inventory.")
