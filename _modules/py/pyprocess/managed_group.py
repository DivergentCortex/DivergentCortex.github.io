"""Native group or direct-child inspection and signaling for managed processes."""

from __future__ import annotations

import os
import signal
import subprocess

from pylogger import log

from .log_target import LOG_TARGET
from .managed_types import CleanupScope, GroupState


def inspect_scope(process: subprocess.Popen[bytes], scope: CleanupScope) -> GroupState:
    if scope == "child":
        return "running" if process.poll() is None else "absent"
    try:
        os.killpg(process.pid, 0)
    except ProcessLookupError:
        return "absent"
    except OSError:
        return "unknown"
    return "running"


def signal_scope(process: subprocess.Popen[bytes], scope: CleanupScope, *, force: bool) -> bool:
    log(f"Signaling managed process scope (pid={process.pid}, scope={scope}, force={force}).",
        "verbose", target=LOG_TARGET)
    try:
        if scope == "group":
            os.killpg(process.pid, signal.SIGKILL if force else signal.SIGTERM)
        elif process.poll() is None:
            if force:
                process.kill()
            else:
                process.terminate()
    except ProcessLookupError:
        return True
    except OSError:
        log(f"Managed process scope signal failed (pid={process.pid}).", "error", target=LOG_TARGET)
        return False
    log(f"Managed process scope signal completed (pid={process.pid}).", "verbose", target=LOG_TARGET)
    return True
