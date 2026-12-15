"""Agent-id label normalization against a host-supplied roster.

These rules turn a claimed label into its canonical spelling. They are addressing and
display rules, never authentication: a verified MCP connection takes its identity from
the recorded process binding, not from anything resolved here. resolve_trusted keeping
a previously minted id is label behavior and says nothing about whether that
reservation is live.

The roster and the canonical-id switch come from the caller, or else from the host
configured with init_identity (its roster globs, loaded once by load_roster, and its
switch variable read per call).

The log target is ident.labels. Roster read and scan failures record the exception
class, not its text, and resolve_trusted logs the exception class when its reservation
lookup fails. A failed reservation lookup refuses with ReservationLookupUnavailable;
it never falls through to the roster snap.
"""
from __future__ import annotations

import glob
import re
from collections.abc import Callable, Iterable
from pathlib import Path
from typing import Any

from pylogger import declare_target, log

from . import runtime
from .connection import canonicalize

declare_target("ident.labels")
_LOG_TARGET = "ident.labels"

SEAT_SUFFIX = re.compile(r"-(?=[0-9a-f]*[a-f])[0-9a-f]{4,}$")
"""A trailing run of 4+ hex characters with at least one a-f letter: a generated co-op seat id."""

SEAT_SPEC = re.compile(
    r"-(?:council|builder|reviewer|coordinator|system|advisor|montaigne|davinci|turing|feynman)-(?:claude|codex|gemini|grok)$"
)
"""A spec-conformant seat id, <project>-<role>-<model> (operator doctrine 4600)."""

_FRONTMATTER_DESCRIPTION = re.compile(r"^\s*description\s*:", re.MULTILINE)
_MODEL_SNAPS = {
    "codex": "turing",
    "turing": "turing",
    "gemini": "davinci",
    "davinci": "davinci",
    "da-vinci": "davinci",
    "claude": "montaigne",
    "montaigne": "montaigne",
    "grok": "feynman",
    "feynman": "feynman",
}
_PROVIDER_TOKENS = ("codex", "gemini", "claude", "grok")


def _is_agent_definition(path: str) -> bool:
    try:
        with open(path, encoding="utf-8", errors="replace") as handle:
            head = handle.read(4096)
    except OSError as exc:
        log(f"roster read failed for {path}: error_type={type(exc).__name__}",
            "warning", target=_LOG_TARGET)
        return False
    stripped = head.lstrip()
    if not stripped.startswith("---"):
        return False
    frontmatter = stripped[3:].split("\n---", 1)[0]
    return bool(_FRONTMATTER_DESCRIPTION.search(frontmatter))


def load_roster(globs: Iterable[str]) -> frozenset[str]:
    """Canonical agent names: stems of agent-definition files matching the host's globs.

    A file counts only when its YAML frontmatter carries a description; stems shorter
    than three characters are skipped. An empty roster disables snapping and is logged
    as an error. The host caches the result for its process lifetime.
    """
    patterns = tuple(globs)
    names: set[str] = set()
    for pattern in patterns:
        try:
            for path in glob.glob(pattern):
                stem = Path(path).stem.strip().lower()
                if len(stem) < 3:
                    continue
                if not _is_agent_definition(path):
                    continue
                names.add(stem)
        except OSError as exc:
            log(f"roster scan failed for {pattern}: error_type={type(exc).__name__}",
                "warning", target=_LOG_TARGET)
    if not names:
        log("agent roster is EMPTY; identity snapping is disabled. "
            f"Checked: {', '.join(patterns)}", "error", target=_LOG_TARGET)
    roster = frozenset(names)
    log(f"agent roster loaded: {len(roster)} names", "info", target=_LOG_TARGET)
    return roster


def is_bare_provider_token(agent_id: str | None) -> bool:
    """True if agent_id canonicalizes to exactly one bare provider token.

    Checked before any snapping: a snap would turn 'grok' into 'feynman' and hide the
    laundered claim.
    """
    if not agent_id:
        return False
    return canonicalize(str(agent_id)) in _PROVIDER_TOKENS


def is_bare_roster_name(agent_id: str | None, roster: frozenset[str] | None = None) -> bool:
    """True if agent_id canonicalizes to a bare roster name with no project qualifier."""
    if not agent_id:
        return False
    return canonicalize(str(agent_id)) in runtime.roster(roster)


def snap_to_roster(canonical: str, roster: frozenset[str] | None = None) -> str | None:
    """Trim the free-associated suffix after a roster name; the prefix is preserved.

    A roster name matches only on whole segment boundaries. The longest role wins,
    then the earliest start.
    """
    roster = runtime.roster(roster)
    if canonical in roster:
        return canonical
    if canonical in _MODEL_SNAPS:
        return _MODEL_SNAPS[canonical]
    segments = canonical.split("-")
    best: tuple[int, int, str] | None = None
    for start in range(len(segments)):
        for end in range(len(segments), start, -1):
            role = "-".join(segments[start:end])
            if role not in roster:
                continue
            candidate = "-".join(segments[:end])
            key = (end - start, start, candidate)
            if best is None or key[:2] > best[:2]:
                best = key
            break
    return best[2] if best else None


def resolve(claimed_id: str | None, roster: frozenset[str] | None = None, *,
            canonical_ids: bool | None = None) -> str | None:
    """Resolve a claimed label to its canonical spelling.

    Never raises on a non-empty input; a blank id is returned for the validator to
    refuse. canonical_ids=False returns the claim unchanged. A generated co-op seat id
    or a spec-conformant seat id is canonicalized but never snapped. An unrecognized
    name is canonicalized and left alone: the roster is the only signal allowed to
    rename anyone.
    """
    if claimed_id is None or not str(claimed_id).strip():
        return claimed_id
    claimed = str(claimed_id)
    if not runtime.canonical_ids(canonical_ids):
        return claimed
    canonical = canonicalize(claimed)
    if not canonical:
        return claimed
    if SEAT_SUFFIX.search(canonical) or SEAT_SPEC.search(canonical):
        return canonical
    snapped = snap_to_roster(canonical, roster)
    if snapped:
        if snapped != claimed:
            log(f"identity resolved: {claimed!r} -> {snapped!r} (roster)", "info", target=_LOG_TARGET)
        return snapped
    if canonical != claimed:
        log(f"identity resolved: {claimed!r} -> {canonical!r} (canonical form)", "info",
            target=_LOG_TARGET)
    return canonical


class ReservationLookupUnavailable(ValueError):
    """The reservation lookup could not answer, so the claimed id cannot be resolved.

    A ValueError so a host's anticipated-refusal boundary (Connexon's _resolve_or_refuse)
    returns this reason to the caller instead of a bare tool error.
    """


def _any_reservation(agent_id: str) -> Any:
    from .reservations import get_agent_instance_reservation

    return get_agent_instance_reservation(agent_id, include_abandoned=True)


def resolve_trusted(claimed_id: str | None,
                    reservation_lookup: Callable[[str], Any] | None = None,
                    roster: frozenset[str] | None = None, *,
                    canonical_ids: bool | None = None) -> str | None:
    """Keep an exact previously reserved id before generic resolution.

    Any reservation row, in any state, proves the id was minted by the allocator; a
    lookup that answers with no row falls through to resolve(). A lookup that fails is
    not an answer: it refuses with ReservationLookupUnavailable instead of snapping the
    claim to a roster name, because a snapped id addresses a different seat (an
    exhausted identity pool must not turn myelindrite-syn-i7-claude into
    myelindrite-syn). The default lookup is this module's own reservation read,
    abandoned rows included, on the configured identity host.
    """
    if claimed_id is None or not str(claimed_id).strip():
        return claimed_id
    candidate = str(claimed_id).strip()
    lookup = reservation_lookup if reservation_lookup is not None else _any_reservation
    try:
        reservation = lookup(candidate)
    except Exception as exc:  # noqa: BLE001 - any lookup failure refuses; the class is the evidence
        log(f"reservation lookup failed during label resolution; refusing "
            f"error_type={type(exc).__name__}", "warning", target=_LOG_TARGET)
        raise ReservationLookupUnavailable(
            f"{candidate!r} could not be resolved: the reservation lookup is unavailable; "
            "retry once the identity service recovers."
        ) from None
    if reservation:
        return candidate
    return resolve(candidate, roster, canonical_ids=canonical_ids)
