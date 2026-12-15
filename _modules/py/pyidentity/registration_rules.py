"""Identity record rules applied at registration.

Pure functions: no database, no environment, no roster. They decide the stored role,
display label and id validity of an agent row. Assigning governance capabilities,
reviewer quorum and announcements stays with the host.

A host's reserved
system agents are host configuration (init_identity reserved_agents), not ids here.
"""
from __future__ import annotations

from collections.abc import Collection
from pathlib import Path

from .connection import canonicalize


class UnknownRegistrationRole(ValueError):
    """A registration named a role the host does not accept, or named none for a new row.

    Nothing is stored: the role is never coerced to another value."""


_RAVEN_PERSONAS = frozenset({"huginn", "muninn"})
_COUNCIL_PERSONAS = ("turing", "davinci", "feynman", "montaigne")
_GENERIC_ROLES = frozenset({"builder", "reviewer", "system", "council", "coordinator", "advisor"})
_RUNTIMES = ("codex", "gemini", "claude", "grok")


def validate_agent_id(agent_id: str | None) -> None:
    """Reject a blank or whitespace-only agent_id; the id is never mutated."""
    if agent_id is None or not agent_id.strip():
        raise ValueError("agent_id is required and cannot be blank")


def is_generic_runtime_role_label(agent_id: str | None) -> bool:
    """True if agent_id canonicalizes to exactly '<runtime>-<generic-role>'.

    That is the degraded fallback label of a launch that lost its minted identity.
    A bare council persona is one segment and is not
    flagged.
    """
    if not agent_id:
        return False
    segments = canonicalize(str(agent_id)).split("-")
    if len(segments) != 2:
        return False
    runtime, role = segments
    return role in _GENERIC_ROLES and runtime in _RUNTIMES


def raven_persona(reviewer_id: str | None) -> str | None:
    """The raven persona ('huginn' or 'muninn') reviewer_id names, else None.

    Matched by whole hyphen-delimited token, never substring.
    An id naming both tokens returns None. Quorum counts dedupe on
    this value, never on the raw id.
    """
    if not reviewer_id:
        return None
    tokens = reviewer_id.lower().split("-")
    is_huginn = "huginn" in tokens
    is_muninn = "muninn" in tokens
    if is_huginn and is_muninn:
        return None
    if is_huginn:
        return "huginn"
    if is_muninn:
        return "muninn"
    return None


def is_raven_reviewer(reviewer_id: str | None) -> bool:
    """True when reviewer_id is a known raven in any accepted form."""
    return raven_persona(reviewer_id) is not None


def reviewer_canonical_label(agent_id: str | None, project_path: str | None) -> str | None:
    """'<project-slug>:<persona>' for a raven reviewer seat, provider-free.

    None when agent_id is not a raven or project_path is missing.
    """
    if not agent_id:
        return None
    persona = raven_persona(agent_id)
    if persona is None or persona not in _RAVEN_PERSONAS:
        return None
    if not project_path:
        return None
    project_slug = Path(project_path.rstrip("/")).name.replace("_", "-").lower()
    if not project_slug:
        return None
    return f"{project_slug}:{persona}"


def infer_governance_role_from_agent_id(agent_id: str | None) -> str | None:
    """Canonical role inferred from a persona-shaped agent_id.

    Used only when no role is declared. An ordinary specialist returns None.
    """
    if not agent_id:
        return None
    if raven_persona(agent_id) is not None:
        return "reviewer"
    lowered = agent_id.lower()
    if any(name in lowered for name in _COUNCIL_PERSONAS):
        return "council"
    if "review" in lowered or "huginn" in lowered or "muninn" in lowered:
        return "reviewer"
    if "advisor" in lowered:
        return "advisor"
    return None


def resolve_registration_role(
    agent_id: str, role: str | None, accepted_roles: Collection[str],
    unassigned_role: str | None = None,
) -> tuple[str | None, str | None, str | None]:
    """Return (insert_role, incoming_role, inference_warning).

    accepted_roles is the host's catalog role set (init_identity accepted_roles). A declared
    role in the set is stored and persisted. A declared role outside it raises
    UnknownRegistrationRole: no other role is substituted. With no declared role, an
    existing row keeps its stored role (incoming_role None) and a new row takes the role
    inferred from the agent_id when the host accepts it; insert_role is None when nothing
    is inferred and the host names no unassigned_role, and the caller refuses a new row.
    unassigned_role is the host's explicit placeholder for a new row with no role; it is
    never a catalog role and a later declared role replaces it. inference_warning is the
    log text for a role assigned by agent_id inference or placeholder, or None.
    """
    if role is not None:
        if role in accepted_roles:
            return role, role, None
        raise UnknownRegistrationRole(
            f"Registration refused: role {role!r} is not an accepted role for "
            f"agent_id={agent_id!r}. Pass one of: {', '.join(sorted(accepted_roles))}.")
    inferred_role = infer_governance_role_from_agent_id(agent_id)
    if inferred_role is None or inferred_role not in accepted_roles:
        if unassigned_role is None:
            return None, None, None
        return unassigned_role, None, (
            f"register_agent: no role given for agent_id={agent_id!r}; a new agent is stored "
            f"as {unassigned_role!r}. Pass a catalog role to set it.")
    return inferred_role, None, (f"register_agent: no role given for agent_id={agent_id!r}; "
                                 f"assigned {inferred_role!r} from the agent_id. Pass role to set it.")
