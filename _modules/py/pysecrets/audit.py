"""audit.py - audit logging and caller capture for pysecrets.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Wraps the canonical pylogger module (modules/py/pylogger) rather than
hand-rolling a logger, per doctrine-logging. Writes CMTrace-format entries to
logs/pysecrets.log, sitting beside this file's own package directory so the
audit trail belongs to pysecrets regardless of which project imports it.

Hard rule (02-OUTLINE.md section 5, mandatory constraint 3): audit()'s
signature is structurally incapable of accepting a credential value. There is
no **kwargs passthrough and no generic "detail" catch-all that could carry
one: detail is documented as carrying non-value context only (an exception
class name, an error category), never a secret. Every call site in this
package that passes detail is expected to hold to that; nothing in the
signature itself can smuggle a value through, but the discipline of what
callers put there still belongs to the callers.

Best-effort append-only hardening (01-DESIGN.md risk R6, decided): this
module attempts `chattr +a` on the audit log file the first time it writes
to it. Setting the append-only attribute requires CAP_LINUX_IMMUTABLE, the
same capability required to clear it. Agent processes on this host run with
CapEff 0000000000000000, so `chattr +a` fails here exactly as it would for
an attacker: verified empirically (docs/CHANGELOG.md 2026.09.03.009), the
call errors and is caught as a warning, never failing the calling
operation, and the append-only flag is never actually set. This is
currently non-functional on this host, not protection at zero operational
cost. Making it functional requires a privileged one-time step outside this
process: root running `chattr +a` on the log file once, or granting this
process CAP_LINUX_IMMUTABLE.
Known limitation, stated honestly: this module has no hook into pylogger's
internal rotation, so even where chattr +a succeeds, only the log file
present at the moment of the first audit() call in a process is hardened. A
file created later by pylogger's own size- or date-based rotation is not
automatically re-hardened within that same process run.
"""
from __future__ import annotations

import glob
import inspect
import os

from pylogger import init_log, log
from pypaths import join_path
from pyprocess import ProcessError, run_command

from .paths import LOG_BASENAME as _LOG_BASENAME
from .paths import LOG_DIR as _LOG_DIR
from .paths import LOG_PATH_TEMPLATE as _LOG_PATH_TEMPLATE

__all__ = ["audit", "capture_caller"]

# Outcomes that read as a warning rather than routine informational traffic.
_WARNING_OUTCOMES = frozenset({
    "not_found",
    "exists",
    "not_replaceable",
    "error",
    "backend_unavailable",
    "collection_locked",
    "denied",
    "invalid_name",
})

_initialized = False
_hardened = False


def _ensure_initialized() -> None:
    """Lazily init the pylogger target on first use. Never at import time."""
    global _initialized
    if _initialized:
        return
    init_log(_LOG_PATH_TEMPLATE, target_name="pysecrets")
    _initialized = True
    _harden_log_files()


def _harden_log_files() -> None:
    """Best-effort chattr +a on every pysecrets log file present right now."""
    global _hardened
    if _hardened:
        return
    _hardened = True
    pattern = join_path(_LOG_DIR, f"{_LOG_BASENAME}_*.log")
    for path in glob.glob(pattern):
        try:
            log(f"Attempting append-only hardening for {os.path.basename(path)}.", "info", target="pysecrets")
            result = run_command(["chattr", "+a", path], timeout_seconds=2, env=dict(os.environ))
            if result.returncode != 0:
                raise ProcessError(f"Append-only hardening exited with code {result.returncode}.")
            log(f"Append-only hardening succeeded for {os.path.basename(path)}.", "success", target="pysecrets")
        except Exception as exc:  # noqa: BLE001 - best-effort, any failure is non-fatal
            log(
                f"append-only hardening skipped for {os.path.basename(path)}: {exc}",
                "warning",
                target="pysecrets",
            )


def capture_caller(skip: int = 2) -> str:
    """Return 'module:function' for the frame skip levels up the stack.

    Default skip=2 targets the immediate caller of the pysecrets function
    that itself called capture_caller(): e.g. get_secret() calls this at
    skip=2 to report ITS caller, not itself. A wrapper adds one to skip per
    extra frame it introduces.
    """
    frame = inspect.stack()[skip] if len(inspect.stack()) > skip else None
    try:
        if frame is None:
            return "unknown:unknown"
        module_name = inspect.getmodulename(frame.filename) or os.path.basename(frame.filename)
        return f"{module_name}:{frame.function}"
    finally:
        # inspect.stack() frames hold references that should not outlive this
        # call; drop them explicitly rather than waiting on GC.
        del frame


def audit(
    event: str,
    name: str,
    outcome: str,
    caller: str,
    duration_ms: int | None = None,
    detail: str | None = None,
) -> None:
    """Write one audit record. Never receives, and cannot receive, a value.

    event: one of lookup_attempt, lookup_hit, lookup_miss, reveal, set,
        remove, exec, generate, backend_unavailable, collection_locked,
        name_rejected.
    name: the credential NAME (never a value).
    outcome: what happened (success, not_found, error, ...).
    caller: module:function of the pysecrets caller, from capture_caller().
    duration_ms: optional operation duration.
    detail: optional NON-VALUE context, e.g. an exception class name or a
        result count. Never a credential value, a prefix of one, or its
        length.
    """
    _ensure_initialized()
    parts = [f"event={event}", f"name={name}", f"outcome={outcome}", f"caller={caller}"]
    if duration_ms is not None:
        parts.append(f"duration_ms={duration_ms}")
    if detail:
        parts.append(f"detail={detail}")
    level = "warning" if outcome in _WARNING_OUTCOMES else "info"
    log(" ".join(parts), level, target="pysecrets")
