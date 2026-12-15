"""Launch lease value and lifecycle for headless seats.

The module owns the lease value (ReviewerLease) and its lifecycle: the establish request,
the incomplete-response cleanup, the provider and model mapping, and the release with
its provenance. The host keeps reviewer and stage policy (which personas qualify, the
role and catalog persona to request) and the launcher transport. The transport is
injected: a callable that takes the request payload and the child environment, runs
the host's launcher, and returns the parsed JSON response.

The log target is ident.lease, and the cleanup failure records the exception class,
not its text.
"""
from __future__ import annotations

from collections.abc import Callable, Mapping
from dataclasses import dataclass
from pathlib import PurePath
from typing import Any

from pylogger import declare_target, log

from . import runtime

declare_target("ident.lease")
_LOG_TARGET = "ident.lease"

LeaseTransport = Callable[[dict[str, Any], Mapping[str, str]], dict[str, Any]]
"""Host launcher transport: (payload, env) -> parsed JSON response."""

AUTOMATION_MECHANISM = "Synapse automation"


@dataclass(frozen=True)
class ReviewerLease:
    """One reserved, lease-bound seat instance returned by the launcher.

    agent_id is the process lifecycle identity, never a governance reviewer id.
    environment is the launcher's legacy launch environment, passed through unchanged
    for existing consumers; it is not identity evidence.
    """

    agent_id: str
    lease_token: str
    environment: dict[str, str]


def establish_lease(repository: str, persona: str, role: str, model: str | None,
                    env: Mapping[str, str], *, transport: LeaseTransport | None = None,
                    provider: str = "codex", catalog_agent: str = "",
                    mechanism: str = AUTOMATION_MECHANISM) -> ReviewerLease:
    """Reserve a lease-bound seat through the host launcher transport.

    A catalog persona requests its own catalog agent; otherwise the seat is named
    <repository>-<persona>. The vendor prefix is removed from the model. When the
    response is incomplete, any instance it did name is released before refusing, so
    the reservation never stays live behind a failed launch. transport defaults to the
    configured host's lease transport.
    """
    transport = runtime.lease_transport(transport)
    bare_model = model.removeprefix("openai/") if model else None
    payload: dict[str, Any] = {
        "operation": "establish",
        "workspacePath": repository,
        "role": role,
        "model": bare_model,
        "provider": provider,
        # The automation records its mechanism; the launch initiator stays unknown,
        # so no actor is invented.
        "mechanism": mechanism,
    }
    if catalog_agent:
        payload["agent"] = catalog_agent
    else:
        payload["projectSlug"] = f"{PurePath(repository).name}-{persona}"
    log(f"establishing a launch identity (persona={persona}, role={role or 'catalog'}, "
        f"provider={provider}, repository={repository})", "info", target=_LOG_TARGET)
    response = transport(payload, env)
    agent_id = response.get("agentId")
    token = response.get("leaseToken")
    environment = response.get("environment")
    if not agent_id or not token or not isinstance(environment, dict):
        log(f"launch identity establishment returned incomplete data (persona={persona}, "
            f"agent_id={agent_id}, lease_returned={bool(token)}, "
            f"environment_returned={isinstance(environment, dict)})", "error", target=_LOG_TARGET)
        if agent_id and token:
            try:
                release_lease(ReviewerLease(agent_id, token, {}), env, transport=transport,
                              mechanism=mechanism)
            except Exception as exc:  # noqa: BLE001 - best-effort cleanup, logged
                log(f"could not release an incomplete launch identity (agent_id={agent_id}) "
                    f"error_type={type(exc).__name__}", "error", target=_LOG_TARGET)
        raise RuntimeError(f"Reviewer identity establishment returned incomplete data for {persona}.")
    log(f"reviewer identity established (persona={persona}, agent_id={agent_id})", "info",
        target=_LOG_TARGET)
    return ReviewerLease(agent_id, token, {str(k): str(v) for k, v in environment.items()})


def release_lease(lease: ReviewerLease, env: Mapping[str, str], *,
                  transport: LeaseTransport | None = None,
                  mechanism: str = AUTOMATION_MECHANISM) -> None:
    """Release the exact lease; a refused release raises.

    A deliberate runner release is recorded as released with its mechanism; the
    initiator stays unknown.
    """
    transport = runtime.lease_transport(transport)
    log(f"releasing a launch identity (agent_id={lease.agent_id})", "info", target=_LOG_TARGET)
    response = transport({"operation": "release", "agentId": lease.agent_id,
                          "leaseToken": lease.lease_token, "releaseOutcome": "released",
                          "releaseMechanism": mechanism}, env)
    if not response.get("released"):
        log(f"launch identity release was refused (agent_id={lease.agent_id})", "error",
            target=_LOG_TARGET)
        raise RuntimeError("Reviewer identity release was refused.")
    log(f"reviewer identity released (agent_id={lease.agent_id})", "info", target=_LOG_TARGET)
