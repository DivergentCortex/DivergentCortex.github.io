"""Revocation watch for one recorded binding.

The module owns the watch semantics; the host keeps the CLI output and connection
startup. LISTEN is issued before the open check, so a closure committed before the
subscription cannot slip past the first check. The protocol is three words, written
through the host's emit callback:
- READY: subscribed and the binding is open;
- REVOKED: the binding is closed, now or later (exit status 0);
- LISTENER_DIED: the listener failed or its notification stream ended (exit status 1).

The failure is logged by exception class on the ident.binding target.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from pylogger import log

from . import runtime
from .resolver import _LOG_TARGET, binding_is_open

_CHANNEL = "process_binding_events"


def watch_binding(binding_id: int, *, emit: Callable[[str], None],
                  connect_fn: Callable[[], Any] | None = None,
                  atomic_write: Any | None = None) -> int:
    """Watch binding_id until it is revoked or the listener dies; return the exit status.

    connect_fn opens the autocommit listener connection; atomic_write serves the open
    check; both default to the configured identity host. Any listener failure fails
    the watch closed.
    """
    try:
        if connect_fn is None:
            connect_fn = runtime.configured_connect_fn()
        with connect_fn() as listener:
            listener.execute(f"LISTEN {_CHANNEL}")
            if not binding_is_open(binding_id, atomic_write=atomic_write):
                emit("REVOKED")
                return 0
            emit("READY")
            for notify in listener.notifies():
                if notify.payload == str(binding_id):
                    emit("REVOKED")
                    return 0
    except Exception as error:  # noqa: BLE001 - any listener failure fails this watch closed
        log(f"Binding watch listener ended error_type={type(error).__name__}",
            "warning", target=_LOG_TARGET)
        emit("LISTENER_DIED")
        return 1
    emit("LISTENER_DIED")
    return 1
