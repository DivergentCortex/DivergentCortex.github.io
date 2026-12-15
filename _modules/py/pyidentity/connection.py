"""Connexon connection-level identity establishment and revocation listener.

Manages connection-bound state, O(1) process verification, LISTEN/NOTIFY
revocation thread, and fail-closed admission.
"""
from __future__ import annotations

import os
import re
import threading
import time
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

import psycopg

from pylogger import declare_target, log

from . import runtime
from .errors import BindingRefused, refusal_words
from .resolver import (
    VerifiedBindingEffect,
    _lock_verified_binding,
    _use_conn_or_tx,
    binding_is_open,
    resolve_current_process,
)

declare_target("ident.binding")
_DEFAULT_LOG_TARGET = "ident.binding"


def canonicalize(agent_id: str) -> str:
    """Casefold and normalize separators. No roster involved.
    """
    lowered = agent_id.strip().lower()
    collapsed = re.sub(r"[^a-z0-9]+", "-", lowered)
    return collapsed.strip("-")


def _refusal_detail(exc: Exception) -> str:
    """Safe refusal reason: fixed refusal code or exception class only.

    Driver errors (psycopg, credential storage) can carry a DSN or token,
    so raw exception messages are never logged.
    """
    fixed_reasons = {
        "caller_process_seat_mismatch",
        "revocation_listener_not_confirmed",
        "binding_closed_before_listener_confirmed",
    }
    if isinstance(exc, BindingRefused) or str(exc) in fixed_reasons:
        return f"reason='{exc}'"
    return f"error_type='{type(exc).__name__}'"


@dataclass
class ConnectionBindingState:
    """Connection-scoped process binding state.
    """

    seat_id: str | None = None
    binding_id: int | None = None
    reservation_id: int | None = None
    launch_token: str | None = None
    project_path: str | None = None
    bound_os_pid: int | None = None
    revoked: bool = False
    listener_thread: threading.Thread | None = None
    listener_ready: threading.Event = field(default_factory=threading.Event)
    listener_stop: threading.Event = field(default_factory=threading.Event)
    last_refusal: BaseException | None = None
    listener_conn: Any | None = None
    generation: int = 0


_DEFAULT_STATE = ConnectionBindingState()


def _stop_listener(
    s: ConnectionBindingState,
    *,
    binding_id: int | None = None,
    log_target: str = _DEFAULT_LOG_TARGET,
) -> None:
    """Stop active revocation listener and release its connection.

    A cleanup failure never replaces the refusal that caused the stop, so nothing is re-raised;
    the failure and the verified outcome are recorded instead, by exception class only.
    """
    log(
        f"Process binding revocation listener stop requested binding_id={binding_id}",
        level="verbose",
        target=log_target,
    )
    s.listener_stop.set()
    conn = s.listener_conn
    s.listener_conn = None
    if conn is not None and hasattr(conn, "close") and callable(conn.close):
        try:
            conn.close()
        except Exception as exc:  # noqa: BLE001 - cleanup boundary: logged, and the original refusal is preserved
            log(
                f"Process binding revocation listener connection close failed binding_id={binding_id} "
                f"op=stop_listener error_type='{type(exc).__name__}' action=stop_continues",
                level="warning",
                target=log_target,
            )
    thread = s.listener_thread
    if thread and thread.is_alive() and thread is not threading.current_thread():
        thread.join(timeout=1.0)
        if thread.is_alive():
            log(
                f"Process binding revocation listener still alive after join binding_id={binding_id} "
                "op=stop_listener timeout_seconds=1.0 action=superseded_by_generation",
                level="warning",
                target=log_target,
            )
            return
    log(
        f"Process binding revocation listener stopped binding_id={binding_id}",
        level="verbose",
        target=log_target,
    )


def get_binding_state() -> ConnectionBindingState:
    """Return the global default connection binding state."""
    return _DEFAULT_STATE


def reset_binding_state(state: ConnectionBindingState | None = None) -> None:
    """Reset connection binding state for clean test teardown or reconnect."""
    s = state if state is not None else _DEFAULT_STATE
    _stop_listener(s, binding_id=s.binding_id)
    # Any listener thread that outlived the stop is now stale and may no longer touch this state.
    s.generation += 1
    s.seat_id = None
    s.binding_id = None
    s.reservation_id = None
    s.launch_token = None
    s.project_path = None
    s.bound_os_pid = None
    s.revoked = False
    s.listener_thread = None
    s.listener_ready.clear()
    s.listener_stop.clear()
    s.last_refusal = None
    s.listener_conn = None


def verify_process_binding(
    state: ConnectionBindingState | None = None,
    *,
    service_name: str = "Connexon",
    log_target: str = _DEFAULT_LOG_TARGET,
) -> None:
    """Reject a revoked, listener-dead, pid-mismatched, or never-established seat.

    O(1), no resolver call.
    """
    s = state if state is not None else _DEFAULT_STATE
    if (
        s.revoked
        or not s.seat_id
        or s.bound_os_pid != os.getpid()
        or not (s.listener_thread and s.listener_thread.is_alive())
    ):
        refusal = (
            f"{service_name} tool call refused because this connection's process binding "
            f"was revoked or its revocation listener is not active; reconnect {service_name} "
            "to establish a fresh binding."
        )
        log(f"{refusal} (agent_id={s.seat_id or 'none'}, binding_id={s.binding_id}, "
            f"revoked={s.revoked}, bound_pid={s.bound_os_pid}, pid={os.getpid()})",
            level="warning", target=log_target)
        raise ValueError(refusal)


def _listen_for_binding_revocation(
    binding_id: int,
    state: ConnectionBindingState,
    *,
    connect_fn: Callable[[], Any] | None = None,
    service_name: str = "Connexon",
    log_target: str = _DEFAULT_LOG_TARGET,
    on_revoked: Callable[[], None] | None = None,
    generation: int | None = None,
    agent_id: str | None = None,
) -> None:
    """LISTEN connection for this connection's binding_id, event-driven, not polled.

    generation is the admission attempt that started this thread. Once a later attempt or a reset
    advances state.generation, this thread is stale: it stops, and it never writes the shared state.
    """

    def superseded() -> bool:
        return generation is not None and state.generation != generation

    def stopping() -> bool:
        return state.listener_stop.is_set() or superseded()

    log(
        f"Starting the revocation listener for the agent's binding (agent_id={agent_id}, "
        f"binding_id={binding_id}, server={service_name})",
        level="info",
        target=log_target,
    )
    if connect_fn is None:
        log(
            f"{service_name} revocation listener aborted: no connect_fn provided "
            f"(agent_id={agent_id}, binding_id={binding_id})",
            level="warning",
            target=log_target,
        )
        if not superseded():
            state.revoked = True
            state.last_refusal = RuntimeError("no_connect_fn_provided")
            state.listener_ready.set()
        return

    listener_started = time.monotonic()

    def elapsed_ms(since: float) -> int:
        return round((time.monotonic() - since) * 1000)

    try:
        if stopping():
            return
        log(
            f"{service_name} revocation listener opening its database connection "
            f"(agent_id={agent_id}, binding_id={binding_id})",
            level="info",
            target=log_target,
        )
        conn_cm = connect_fn()
        if stopping():
            return
        with conn_cm as conn:
            connected_ms = elapsed_ms(listener_started)
            log(
                f"{service_name} revocation listener database connection open, includes credential "
                f"fetch and driver connect (agent_id={agent_id}, binding_id={binding_id}, "
                f"connect_ms={connected_ms})",
                level="info",
                target=log_target,
            )
            if not superseded():
                state.listener_conn = conn
            if stopping():
                return
            listen_started = time.monotonic()
            log(
                f"{service_name} revocation listener issuing LISTEN process_binding_events "
                f"(agent_id={agent_id}, binding_id={binding_id})",
                level="info",
                target=log_target,
            )
            conn.execute("LISTEN process_binding_events")
            listen_ms = elapsed_ms(listen_started)
            if superseded():
                return
            state.listener_ready.set()
            log(
                f"{service_name} revocation listener active (agent_id={agent_id}, "
                f"bindingId={binding_id}, connect_ms={connected_ms}, listen_ms={listen_ms}, "
                f"total_ms={elapsed_ms(listener_started)})",
                target=log_target,
            )
            for notify in conn.notifies():
                if stopping():
                    return
                if notify.payload == str(binding_id):
                    log(
                        f"{service_name} binding revoked by notification, this connection is now "
                        f"refused (agent_id={agent_id}, bindingId={binding_id})",
                        level="warning",
                        target=log_target,
                    )
                    state.revoked = True
                    if on_revoked:
                        on_revoked()
                    return
    except Exception as exc:  # noqa: BLE001 - the thread's boundary: any host connect_fn failure refuses admission
        if not stopping():
            log(
                f"Process binding revocation listener failed, this connection is now refused "
                f"(agent_id={agent_id}, binding_id={binding_id}, server={service_name}, "
                f"op=listen_for_binding_revocation, error_type='{type(exc).__name__}', "
                f"elapsed_ms={elapsed_ms(listener_started)}, action=reconnect)",
                level="error",
                target=log_target,
            )
            state.revoked = True
            state.last_refusal = exc
            if on_revoked:
                on_revoked()
    finally:
        if not superseded():
            state.listener_conn = None
            state.listener_ready.set()


def auto_register(
    seat: str | None = None,
    project_path: str | None = None,
    client_name: str | None = None,
    *,
    service_name: str = "connexon",
    state: ConnectionBindingState | None = None,
    parent_transport: bool = True,
    conn: Any | None = None,
    atomic_write: Any | None = None,
    connect_fn: Callable[[], Any] | None = None,
    log_target: str = _DEFAULT_LOG_TARGET,
    ready_timeout: float = 5.0,
    on_bound: Callable[[str], None] | None = None,
    verified_binding_effect: VerifiedBindingEffect | None = None,
) -> str | None:
    """Adopt the process binding established by Synapse; never mint identity."""
    s = state if state is not None else _DEFAULT_STATE
    if s.seat_id:
        return s.seat_id
    # Each attempt owns a new generation; a listener thread from an earlier attempt that outlived
    # its stop sees the change and stops without touching this attempt's state.
    s.generation += 1
    generation = s.generation
    binding_id: int | None = None
    resolved_id: str | None = None
    s.listener_stop.clear()
    s.listener_ready.clear()
    log(f"Verified process admission requested (server={service_name}, "
        f"client={client_name or 'unknown'}, pid={os.getpid()})", target=log_target)
    try:
        verified = resolve_current_process(
            service_name,
            internal_credential=True,
            parent_transport=parent_transport,
            conn=conn,
            atomic_write=atomic_write,
        )
        resolved_id = verified["agent_id"]
        if seat and canonicalize(seat) != canonicalize(resolved_id):
            raise ValueError("caller_process_seat_mismatch")
        binding_id = verified["binding_id"]

        listener_thread = threading.Thread(
            target=_listen_for_binding_revocation,
            args=(binding_id, s),
            kwargs={
                "connect_fn": connect_fn,
                "service_name": service_name,
                "log_target": log_target,
                "generation": generation,
                "agent_id": resolved_id,
            },
            name=f"{service_name}-binding-revocation",
            daemon=True,
        )
        s.listener_thread = listener_thread
        wait_started = time.monotonic()
        listener_thread.start()

        if not s.listener_ready.wait(timeout=ready_timeout):
            log(
                f"{service_name} revocation listener did not confirm LISTEN active within timeout "
                f"(agent_id={resolved_id}, bindingId={binding_id}, "
                f"elapsedSeconds={time.monotonic() - wait_started:.3f}); "
                "refusing admission",
                level="error",
                target=log_target,
            )
            _stop_listener(s, binding_id=binding_id, log_target=log_target)
            raise RuntimeError("revocation_listener_not_confirmed")
        log(
            f"{service_name} revocation listener wait finished "
            f"(agent_id={resolved_id}, bindingId={binding_id}, "
            f"waited_ms={round((time.monotonic() - wait_started) * 1000)}, "
            f"ready_timeout_ms={round(ready_timeout * 1000)})",
            level="info",
            target=log_target,
        )

        if s.revoked:
            _stop_listener(s, binding_id=binding_id, log_target=log_target)
            refusal_exc = s.last_refusal or RuntimeError("revocation_listener_not_confirmed")
            s.last_refusal = refusal_exc
            refusal_info = _refusal_detail(refusal_exc)
            log(
                f"Server refused: {refusal_words(refusal_exc)} (server={service_name}, "
                f"client={client_name or 'unknown'}, agent_id={resolved_id}, "
                f"operation=adopt_recorded_host, "
                f"errorType='{type(refusal_exc).__name__}', {refusal_info}, pid={os.getpid()}, "
                f"ppid={os.getppid()}, expected=launcher_recorded_binding_for_this_pid, "
                f"actual_binding_id={s.binding_id}, actual_seat_id='{s.seat_id or ''}', "
                f"source=connection.py:auto_register)",
                level="error",
                target=log_target,
            )
            return None

        if not binding_is_open(binding_id, conn=conn, atomic_write=atomic_write):
            log(
                f"{service_name} binding closed in the resolve-to-listener window "
                f"(agent_id={resolved_id}, bindingId={binding_id}); refusing admission",
                level="error",
                target=log_target,
            )
            _stop_listener(s, binding_id=binding_id, log_target=log_target)
            raise RuntimeError("binding_closed_before_listener_confirmed")

        if verified_binding_effect is not None:
            if conn is not None:
                raise ValueError("verified_binding_effect_requires_atomic_write")
            with _use_conn_or_tx(None, atomic_write) as effect_conn:
                evidence = _lock_verified_binding(effect_conn, verified)
                if s.revoked or not listener_thread.is_alive():
                    raise RuntimeError("revocation_listener_not_confirmed")
                try:
                    verified_binding_effect(effect_conn, **evidence)
                except Exception as exc:
                    log(f"Verified binding effect failed error_type={type(exc).__name__}",
                        level="error", target=log_target)
                    raise RuntimeError("verified_binding_effect_failed") from exc
                if s.revoked or not listener_thread.is_alive():
                    raise RuntimeError("revocation_listener_not_confirmed")

        s.binding_id = binding_id
        s.reservation_id = verified.get("reservation_id")
        s.launch_token = verified["lease_token"]
        s.project_path = verified["project_path"]
        s.seat_id = resolved_id
        s.bound_os_pid = os.getpid()
        s.last_refusal = None
        log(
            f"Server attached: agent={resolved_id} server={service_name} "
            f"release={runtime.release_version() or 'not reported'} "
            f"client={client_name or 'unknown'} (bindingId={binding_id})",
            level="success",
            target=log_target,
        )
        if on_bound:
            on_bound(resolved_id)
        return resolved_id
    except (BindingRefused, psycopg.Error, OSError, RuntimeError, ValueError) as exc:
        _stop_listener(s, binding_id=binding_id, log_target=log_target)
        s.last_refusal = exc
        refusal_info = _refusal_detail(exc)
        log(
            f"Server refused: {refusal_words(exc)} (server={service_name}, "
            f"client={client_name or 'unknown'}, agent_id={resolved_id}, "
            f"operation=adopt_recorded_host, "
            f"errorType='{type(exc).__name__}', {refusal_info}, pid={os.getpid()}, "
            f"ppid={os.getppid()}, expected=launcher_recorded_binding_for_this_pid, "
            f"actual_binding_id={s.binding_id}, actual_seat_id='{s.seat_id or ''}', "
            f"source=connection.py:auto_register)",
            level="error",
            target=log_target,
        )
        return None


def get_process_seat_id(
    state: ConnectionBindingState | None = None,
    *,
    service_name: str = "connexon",
    conn: Any | None = None,
    atomic_write: Any | None = None,
    connect_fn: Callable[[], Any] | None = None,
) -> str | None:
    """Return the authenticated or auto-registered process seat identity.
    """
    s = state if state is not None else _DEFAULT_STATE
    if s.seat_id:
        return s.seat_id
    return auto_register(
        service_name=service_name,
        state=s,
        conn=conn,
        atomic_write=atomic_write,
        connect_fn=connect_fn,
    )
