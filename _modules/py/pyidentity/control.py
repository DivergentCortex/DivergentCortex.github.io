"""Identity control verbs for the launcher's controlled helper.

handle_control answers one launcher request: resolve, release, inspect, bind, enroll,
or the host-owned provider_session receipt. Every verb keeps Synapse's accepted fields,
refusal reasons and response shapes. Each verb that writes runs in one transaction,
and every identity operation inside it receives that connection.

The host keeps the entry point, JSON transport, secret and log startup, service
selection and the watch protocol. It supplies its effects and the provider-session and
post-bind task association through ControlHost. Only enroll, provider_session and a bind
that carries a launch_id need that host; resolve, release, inspect and a plain bind run
against the identity database alone and raise nothing when no host is configured.

The enrollment persona lines log to the ident.control target.
"""
from __future__ import annotations

import hashlib
from typing import Any, Protocol

from pylogger import declare_target, log

from . import runtime
from .activation import activate_launch_identity
from .binding import bind_managed_launch, bind_managed_parent, resolve_parent_service
from .errors import BindingRefused
from .generation import canonical_project_path, lock_generation
from .host_lifecycle import sweep_dead_process_bindings
from .registration import RegistrationEffects
from .reservations import (
    ReservationEffects,
    release_agent_instance,
    reserve_agent_instance,
)

declare_target("ident.control")
_LOG_TARGET = "ident.control"

_RESOLUTION_FIELDS = frozenset({"action", "service_name", "expected_project",
                                "expected_generation", "include_persona"})
_ENROLLMENT_RESULT_FIELDS = ("agent_id", "lease_token", "reservation_id", "instance_no",
                             "tmux_session", "project_path")


class ControlHost(Protocol):
    """Host effects and policy for the control verbs."""

    reservation_effects: ReservationEffects
    registration_effects: RegistrationEffects
    active_ttl_seconds: int

    def runtime_markers(self) -> tuple[str | None, int]:
        """(running_version, diverged_count) recorded on registration."""

    def provider_session(self, request: dict[str, Any], project_path: str) -> dict[str, Any]:
        """Record the provider conversation receipt; return the control response."""

    def after_bind(self, conn: Any, request: dict[str, Any], binding_id: int) -> None:
        """Associate the new binding with host workflow (stage executor) on conn."""


def release_provenance(request: dict[str, Any]) -> dict[str, Any]:
    """The caller's observed release provenance; a failed dispatch keeps its old default."""
    return {
        "outcome": request.get("release_outcome") or "launch_failed",
        "mechanism": request.get("release_mechanism") or "myelindrite",
        "reason": request.get("release_reason"),
    }


def _resolve(request: dict[str, Any], atomic_write: Any) -> dict[str, Any]:
    if set(request) - _RESOLUTION_FIELDS:
        raise BindingRefused("unsupported_resolution_fields")
    include_persona = request.get("include_persona", False)
    if not isinstance(include_persona, bool):
        raise BindingRefused("invalid_include_persona")
    identity = resolve_parent_service(
        request["service_name"],
        expected_project=request.get("expected_project"),
        expected_generation=request.get("expected_generation"),
        include_persona=include_persona, atomic_write=atomic_write,
    )
    return {"ok": True, "identity": identity}


def _release(request: dict[str, Any], atomic_write: Any) -> dict[str, Any]:
    with atomic_write() as conn:
        owned = conn.execute(
            """SELECT reservation_id FROM agent_instance_reservations
               WHERE agent_id=%s AND lease_token=%s
                 AND state IN ('pending','live') FOR UPDATE""",
            (request["agent_id"], request["lease_token"]),
        ).fetchone()
        if not owned:
            # A generation its own host already closed is a completed lease, not a
            # refusal. Only a generation with no row is refused.
            closed = conn.execute(
                """SELECT 1 FROM agent_instance_reservations
                   WHERE agent_id=%s AND lease_token=%s AND state='closed' LIMIT 1""",
                (request["agent_id"], request["lease_token"]),
            ).fetchone()
            return {"ok": False, "already_closed": bool(closed)}
        released = release_agent_instance(
            request["agent_id"], request["lease_token"],
            provenance=release_provenance(request), conn=conn)
    return {"ok": bool(released)}


def _inspect(request: dict[str, Any], project: str, atomic_write: Any) -> dict[str, Any]:
    with atomic_write() as conn:
        generation = lock_generation(conn, request["agent_id"], request["lease_token"], project)
        previous_binding = conn.execute(
            "SELECT 1 FROM agent_process_bindings WHERE reservation_id=%s "
            "AND closed_at IS NULL LIMIT 1", (generation["reservation_id"],),
        ).fetchone()
    return {"reservation_id": generation["reservation_id"],
            "generation": hashlib.sha256(request["lease_token"].encode()).hexdigest(),
            "binding_pending": bool(previous_binding)}


def _bind(request: dict[str, Any], project: str, host: ControlHost | None,
          atomic_write: Any) -> dict[str, Any]:
    with atomic_write() as conn:
        binding_id = bind_managed_launch(request["agent_id"], request["lease_token"], project,
                                         child_pid=request.get("child_pid"), conn=conn)
        if "launch_id" in request:
            runtime.host_effects(host).after_bind(conn, request, binding_id)
    return {"ok": True, "binding_id": binding_id}


def _record_persona(conn: Any, agent_id: str, persona: str) -> None:
    log(f"Enrollment persona update requested agent_id={agent_id}", "info", target=_LOG_TARGET)
    try:
        updated = conn.execute("UPDATE agents SET persona=%s WHERE agent_id=%s",
                               (persona, agent_id))
    except Exception as error:  # driver messages may carry credentials; log the type only
        log(f"Enrollment persona update failed agent_id={agent_id} "
            f"action=persona_update error_type={type(error).__name__}",
            "error", target=_LOG_TARGET)
        raise
    if updated.rowcount != 1:
        log(f"Enrollment persona update refused agent_id={agent_id} "
            f"reason=agents_row_not_updated rows={updated.rowcount}",
            "error", target=_LOG_TARGET)
        raise BindingRefused("persona_update_not_recorded")


def _enroll(request: dict[str, Any], project: str, host: ControlHost | None,
            atomic_write: Any) -> dict[str, Any]:
    host = runtime.host_effects(host)
    sweep_dead_process_bindings(atomic_write=atomic_write)
    running_version, diverged_count = host.runtime_markers()
    persona_recorded = False
    with atomic_write() as conn:
        reservation = reserve_agent_instance(
            request["seat_key"], project,
            model_provider=request.get("model_provider"),
            tmux_session=request.get("tmux_session"),
            session_id=request.get("session_id"),
            lease_seconds=request.get("lease_seconds", 120),
            job_launch=request.get("job_launch", False),
            launched_by=request.get("launched_by"),
            launch_mechanism=request.get("launch_mechanism"),
            launch_operation_id=request.get("launch_operation_id"),
            effects=host.reservation_effects, active_ttl_seconds=host.active_ttl_seconds,
            conn=conn,
        )
        activate_launch_identity(
            reservation["agent_id"], reservation["lease_token"], project,
            role=request["role"],
            display_name=request.get("display_name") or reservation["agent_id"],
            model_provider=request.get("model_provider"),
            tmux_session=reservation["tmux_session"],
            lifecycle=request.get("lifecycle") or None,
            effects=host.registration_effects, running_version=running_version,
            diverged_count=diverged_count, conn=conn,
        )
        if request.get("persona"):
            _record_persona(conn, reservation["agent_id"], request["persona"])
            persona_recorded = True
        if request.get("bind_parent"):
            bind_managed_parent(reservation["agent_id"], reservation["lease_token"], project,
                                conn=conn)
    if persona_recorded:
        log(f"Enrollment persona recorded agent_id={reservation['agent_id']} "
            f"persona={request['persona']}", "success", target=_LOG_TARGET)
    return {key: reservation[key] for key in _ENROLLMENT_RESULT_FIELDS}


def handle_control(request: dict[str, Any], *, host: ControlHost | None = None,
                   atomic_write: Any | None = None) -> dict[str, Any]:
    """Answer one launcher control request.

    Refuses an unknown action with unknown_control_action; every other refusal is the
    verb's own (BindingRefused, ActivationRefused, SeatAlreadyLive or a database error).
    host and atomic_write default to the configured host; the verbs that need the host
    raise IdentityHostRequired when none is configured.
    """
    if atomic_write is None:
        atomic_write = runtime.configured_atomic_write()
    action = request["action"]
    if action == "resolve":
        return _resolve(request, atomic_write)
    if action == "release":
        return _release(request, atomic_write)
    project = canonical_project_path(request["project_path"])
    if action == "provider_session":
        provider_session: dict[str, Any] = runtime.host_effects(host).provider_session(
            request, project)
        return provider_session
    if action == "inspect":
        return _inspect(request, project, atomic_write)
    if action == "bind":
        return _bind(request, project, host, atomic_write)
    if action != "enroll":
        raise BindingRefused("unknown_control_action")
    return _enroll(request, project, host, atomic_write)
