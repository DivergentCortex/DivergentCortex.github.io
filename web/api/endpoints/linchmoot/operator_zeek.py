"""Operator-only destination totals from the configured Zeek observation point."""

import json
import math
import os
from datetime import datetime
from pathlib import Path
from shutil import which
from time import time
from typing import Literal

from fastapi import APIRouter, Request
from pylogger import log
from pyprocess import ProcessError, run_command

from api.endpoints.linchmoot._direct import require_operator
from api.endpoints.telemetry._zeek_flows import destination_totals, host_networks, read_logs, sampled_rates
from api.relay_contract import checked_query, own_body, own_failure
from fastapi.responses import JSONResponse

router = APIRouter()
WINDOWS = (900, 3600, 21600, 86400)


def ip_inventory(ip, *args):
    result = run_command([ip, "-j", *args], env={"LC_ALL": "C"}, timeout_seconds=2, max_output_bytes=262144)
    if not result.succeeded:
        raise ProcessError("Kernel address or route lookup failed.")
    return json.loads(result.stdout)


@router.get("/operator/zeek-bandwidth")
def read_zeek_bandwidth(request: Request, scope: Literal["external", "lan"] = "external", seconds: int = 900):
    rejected = checked_query(request, frozenset({"scope", "seconds"}))
    if isinstance(rejected, JSONResponse):
        return rejected
    denied = require_operator(request)
    if denied is not None:
        return denied
    if seconds not in WINDOWS:
        return own_failure(request, 400, "unsupported_range", "Select a supported history range.")
    root = Path(os.getenv("VISAGE_ZEEK_LOG_DIR", "/opt/zeek/logs-visage"))
    ip = which("ip")
    if not ip:
        return own_failure(request, 503, "route_inventory_unavailable", "iproute2 is required to classify Zeek destinations.")
    try:
        # Provisioning writes this manifest only after the physical workers start.
        coverage = json.loads((root / ".visage-physical-capture.json").read_text())
        if coverage.get("mode") != "physical-interfaces" or not coverage.get("interfaces"):
            raise ValueError("A verified physical capture configuration is required.")
        hosts, networks = host_networks(ip_inventory(ip, "address", "show"),
                                        ip_inventory(ip, "-4", "route", "show") + ip_inventory(ip, "-6", "route", "show"))
        if not hosts:
            raise ValueError("No host addresses were available.")
        end = time()
        started_at = float(coverage["started_at"])
        if not math.isfinite(started_at) or started_at > end:
            raise ValueError("Invalid capture start time.")
        start = max(end - seconds, started_at)
        totals = destination_totals(read_logs(root, start), hosts, networks, scope, start, end)
    except (OSError, EOFError, ValueError, KeyError, TypeError, ProcessError):
        log("Zeek destination accounting unavailable", "warning")
        return own_failure(request, 503, "zeek_bandwidth_unavailable", "Verified Zeek capture or readable connection logs are unavailable.")
    rate_start = max(start, end - 300)
    try:
        rates = sampled_rates(read_logs(root, rate_start, "conn-snapshots"), hosts, networks, scope, rate_start, end)
    except FileNotFoundError:
        rates = []
    except (OSError, EOFError, ValueError):
        log("Zeek open-flow rate samples unavailable", "warning")
        rates = []
    response = own_body(request, {
        **totals, "from_epoch": start, "to_epoch": end, "coverage_limited": start > end - seconds,
        "capture_interfaces": coverage["interfaces"],
        "rate_series": [{
            "metric": metric, "unit": "B/s",
            "sample_clocks": [datetime.fromtimestamp(row["timestamp"]).strftime("%H:%M:%S") for row in rates],
            "sample_timestamps": [row["timestamp"] for row in rates],
            "values": [row[key] for row in rates],
        } for metric, key in (("Sent", "sent_bps"), ("Received", "received_bps"))] if rates else [],
    })
    response.headers["Cache-Control"] = "private, no-store"
    return response
