"""Read the workstation's kernel-selected route for a public address per family."""

import json
import os
from shutil import which

from fastapi import APIRouter
from pylogger import log
from pyprocess import ProcessError, run_command

router = APIRouter()
PROBES = (("-4", "1.1.1.1"), ("-6", "2606:4700:4700::1111"))


def preferred_interface(ip: str, family: str, destination: str) -> str | None:
    try:
        result = run_command([ip, "-j", family, "route", "get", destination],
                             env=os.environ, timeout_seconds=1, max_output_bytes=16384)
        if result.returncode == 0:
            rows = json.loads(result.stdout)
            if isinstance(rows, list) and rows and isinstance(rows[0], dict):
                device = rows[0].get("dev")
                if isinstance(device, str):
                    return device
    except (ProcessError, OSError, ValueError):
        pass
    log(f"Host network route lookup unavailable for family={family}", "warning")
    return None


@router.get("/routing")
def read_routing() -> dict[str, str | None]:
    ip = which("ip")
    if not ip:
        log("Host network route lookup unavailable: iproute2 was not found", "warning")
        return {"ipv4_interface": None, "ipv6_interface": None}
    ipv4, ipv6 = (preferred_interface(ip, family, destination) for family, destination in PROBES)
    return {"ipv4_interface": ipv4, "ipv6_interface": ipv6}
