"""Identity orchestration of the universal MCP bootstrap.

A service entry point calls serve_recorded_host() from its own main(): the module adopts
the recorded host before the server serves, runs it, then lets an MCP disconnect release
the generation only when its recorded host is actually dead. A live client is never
released by its MCP process ending. The entry point keeps argument parsing, log and
credential startup and the choice of server; it needs no launcher script or second
process in front of it.

run_recorded_service() is that call for a server its client starts directly, with the
refusal already reported: an entry point's main() ends by exiting with its result.
refusal_report() is the one description of a refused identity operation, for the entry
point's log and stderr.

The log target is ident.binding.
"""
from __future__ import annotations

import os
import sys
from collections.abc import Callable, Iterable
from typing import Any

from pyconfig import get_env
from pylogger import log
from pyprocess import ProcessInspectionError, ProcessNotRunning, inspect_parent_chain

from . import runtime
from .adoption import bootstrap_parent_host
from .errors import BindingRefused, refusal_words
from .host_lifecycle import close_binding_if_host_dead
from .resolver import _LOG_TARGET
from .seat_guard import SeatAlreadyLive

# Refusals whose text is fixed wording plus identifiers, verified in source to carry no
# credential or connection string. Every other exception is reported by type name only: a
# driver, secrets-backend or parse error can carry a DSN or a token in its message.
_REPORTABLE = (BindingRefused, ProcessNotRunning, ProcessInspectionError, SeatAlreadyLive)


def serve_recorded_host(project_path: str, provider: str, *, serve: Callable[[], None],
                        atomic_write: Any | None = None,
                        parent_transport: bool = True,
                        scrub_environment: Iterable[str] = (),
                        service_name: str = "bootstrap") -> int:
    """Adopt the recorded host, run serve(), then close only a dead host's binding.

    Adoption refusals propagate before serve() runs, so no server starts without a
    recorded identity. Returns the adopted binding_id after serve() returns. atomic_write
    defaults to the configured host.

    parent_transport: True when a launcher process sits between the client and this
        process, False when the client started this process directly (see
        bootstrap_parent_host).
    scrub_environment: variable names removed from this process's environment before
        adoption. A Synapse service passes IDENTITY_CLAIM_VARIABLES, so no claim a launcher
        or client put there reaches the server or its children. Identity comes from the
        recorded binding alone.
    service_name: the name this process's attachment is recorded under (see
        bootstrap_parent_host).
    """
    for name in scrub_environment:
        os.environ.pop(name, None)
    if atomic_write is None:
        atomic_write = runtime.configured_atomic_write()
    identity = bootstrap_parent_host(project_path, provider, atomic_write=atomic_write,
                                     parent_transport=parent_transport,
                                     service_name=service_name)
    binding_id: int = identity["binding_id"]
    try:
        # Serve only after enrollment committed; no token or environment handoff.
        log(f"Server identity verified, serving now (agent_id={identity.get('agent_id')}, "
            f"server={service_name}, client={provider}, binding_id={binding_id})",
            "info", target=_LOG_TARGET)
        serve()
    finally:
        log(f"Server stopped serving (agent_id={identity.get('agent_id')}, "
            f"server={service_name}, client={provider}, binding_id={binding_id})",
            "info", target=_LOG_TARGET)
        try:
            # An MCP reconnect or disconnect cannot release a living client.
            close_binding_if_host_dead(binding_id, atomic_write=atomic_write)
        except Exception as error:  # noqa: BLE001 - cleanup errors may contain credentials
            log(f"Binding closure after the server stopped was deferred "
                f"(agent_id={identity.get('agent_id')}, server={service_name}, "
                f"binding_id={binding_id}, error_type={type(error).__name__})",
                "warning", target=_LOG_TARGET)
    return binding_id


def run_recorded_service(provider: str, *, service_name: str, serve: Callable[[], None],
                         source: str, atomic_write: Any | None = None,
                         scrub_environment: Iterable[str] = (),
                         parent_transport: bool = False) -> int:
    """Serve a directly started MCP server under its recorded identity; return an exit status.

    0 after serve() returns. 1 when the identity was refused: the refusal is written to
    ident.binding and to stderr (stdout stays the MCP transport) and serve() never ran. An
    exception raised by serve() itself is the server's own failure and propagates unchanged.

    service_name is the server's own name (connexon, conduxon, memexon); its process
    attachment is recorded under it. provider is a log label and never identity evidence. source names the entry point in
    the refusal record, for example "conduxon/server.py:main". scrub_environment and
    parent_transport are those of serve_recorded_host; a server its client starts directly
    reads its own stdio, so parent_transport defaults to False here.
    """
    served = False

    def _serve() -> None:
        nonlocal served
        served = True
        serve()

    try:
        serve_recorded_host("", provider, serve=_serve, atomic_write=atomic_write,
                            parent_transport=parent_transport,
                            scrub_environment=scrub_environment, service_name=service_name)
    except Exception as error:  # report by type; the text may carry credentials
        if served:
            raise
        kind, detail = refusal_report(error, operation="bootstrap", source=source,
                                      provider=provider)
        log(f"Server refused: {refusal_words(error)} (server={service_name}, client={provider}, "
            f"error_type={kind}).{detail}", "error", target=_LOG_TARGET)
        print(f"Server refused: {refusal_words(error)} ({kind}).{detail}", file=sys.stderr,
              flush=True)
        return 1
    return 0


def refusal_report(error: BaseException, *, operation: str, source: str,
                   project: str | None = None, provider: str | None = None,
                   binding_id: int | None = None) -> tuple[str, str]:
    """Describe a refused identity operation: (error type name, detail text).

    The detail names a category, the reason, this process and its real OS parent chain,
    and what was expected. category is a coarse label from the exception type alone:
    identity (no or stale binding or reservation), unavailable_dependency (the credential
    store), transport (process evidence unreadable), timeout, or unclassified. The reason
    is the exception text only for the refusal types whose wording is fixed; anything
    else contributes its type name and nothing more.
    """
    kind = type(error).__name__
    backend_unavailable = _is_backend_unavailable(error)
    if backend_unavailable:
        category = "unavailable_dependency"
    elif isinstance(error, (BindingRefused, ProcessNotRunning, SeatAlreadyLive)):
        category = "identity"
    elif isinstance(error, ProcessInspectionError):
        category = "transport"
    elif isinstance(error, TimeoutError):
        category = "timeout"
    else:
        category = "unclassified"
    try:
        ancestry = " -> ".join(str(ancestor.pid) for ancestor in inspect_parent_chain())
    except Exception as chain_error:  # noqa: BLE001 - ancestry is diagnostic only here
        ancestry = f"unavailable ({type(chain_error).__name__})"
    reason = str(error) if isinstance(error, _REPORTABLE) else kind
    detail = (f" operation={operation}; project={project or 'n/a'}; "
              f"provider={provider or 'n/a'}; "
              f"category={category}; reason={reason}; pid={os.getpid()}; "
              f"parent_chain={os.getpid()} -> {ancestry}; "
              f"expected=launcher_recorded_identity_bound_to_this_host_pid; "
              f"actual_binding={binding_id if binding_id is not None else 'none_resolved'}; "
              f"source={source}.")
    if backend_unavailable:
        bus_configured = bool((get_env("DBUS_SESSION_BUS_ADDRESS") or "").strip())
        cause = error.__cause__
        cause_type = type(cause).__name__ if cause is not None else "none"
        detail += (f" Secret Service unavailable; session_bus_configured={bus_configured};"
                   f" cause_type={cause_type}. Ensure this MCP runtime can reach"
                   " the logged-in user's D-Bus Secret Service.")
    return kind, detail


def _is_backend_unavailable(error: BaseException) -> bool:
    from pysecrets import BackendUnavailable

    return isinstance(error, BackendUnavailable)
