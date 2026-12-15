"""Label normalization and the /proc environ reader."""
from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import pytest

from pyidentity import labels
from pyprocess import read_process_environ

ROSTER = frozenset({"heimdall", "myelind-maestro", "co-op-castellan", "castellan", "syn"})


def write_definition(directory: Path, name: str, frontmatter: bool = True) -> None:
    body = "---\nname: x\ndescription: an agent\n---\nbody\n" if frontmatter else "# prose\n"
    (directory / f"{name}.md").write_text(body, encoding="utf-8")


def test_load_roster_keeps_only_agent_definitions(tmp_path: Path) -> None:
    write_definition(tmp_path, "heimdall")
    write_definition(tmp_path, "AGENTS", frontmatter=False)
    write_definition(tmp_path, "ab")
    assert labels.load_roster([str(tmp_path / "*.md")]) == frozenset({"heimdall"})
    assert labels.load_roster([str(tmp_path / "missing" / "*.md")]) == frozenset()


@pytest.mark.parametrize(("claimed", "expected"), [
    ("heimdall-recon", "heimdall"),
    ("Cortex-Toolbox:Heimdall-2026", "cortex-toolbox-heimdall"),
    ("co-op-castellan", "co-op-castellan"),
    ("myelindrite-myelind-maestro-i5-claude", "myelindrite-myelind-maestro"),
    ("cortex-modules-council-claude", "cortex-modules-council-claude"),
    ("project-heimdall-a1b2", "project-heimdall-a1b2"),
    ("grok", "feynman"),
    ("unknown-thing", "unknown-thing"),
    ("   ", "   "),
])
def test_resolve_matches_the_synapse_rules(claimed: str, expected: str) -> None:
    assert labels.resolve(claimed, ROSTER) == expected


def test_resolve_can_be_switched_off_by_the_host() -> None:
    assert labels.resolve("heimdall-recon", ROSTER, canonical_ids=False) == "heimdall-recon"


def test_resolve_trusted_keeps_a_minted_id_and_answers_no_row_by_resolving() -> None:
    minted = "myelindrite-myelind-maestro-i5-claude"
    assert labels.resolve_trusted(minted, lambda _: {"state": "closed"}, ROSTER) == minted
    assert labels.resolve_trusted("heimdall-recon", lambda _: None, ROSTER) == "heimdall"


def test_resolve_trusted_refuses_when_the_lookup_fails_instead_of_re_identifying() -> None:
    """A failed lookup must not snap myelindrite-syn-i7-claude onto the
    roster name myelindrite-syn and deliver to a different seat. It must refuse."""
    minted = "myelindrite-myelind-maestro-i5-claude"

    def broken(_: str) -> Any:
        raise RuntimeError("database down")

    with pytest.raises(labels.ReservationLookupUnavailable) as refused:
        labels.resolve_trusted(minted, broken, ROSTER)
    assert isinstance(refused.value, ValueError)
    assert minted in str(refused.value)
    assert "database down" not in str(refused.value)


def test_bare_shapes() -> None:
    assert labels.is_bare_provider_token("Grok") is True
    assert labels.is_bare_provider_token("grok-builder") is False
    assert labels.is_bare_roster_name("Heimdall", ROSTER) is True
    assert labels.is_bare_roster_name("myelindrite-heimdall", ROSTER) is False


def test_read_process_environ_parses_this_process() -> None:
    environ = read_process_environ(os.getpid())
    assert isinstance(environ, dict) and all(isinstance(k, str) and k for k in environ)


@pytest.mark.parametrize("pid", [0, -1, True])
def test_read_process_environ_rejects_invalid_pids(pid: Any) -> None:
    with pytest.raises(ValueError):
        read_process_environ(pid)


def test_read_process_environ_propagates_a_missing_process() -> None:
    with pytest.raises(OSError):
        read_process_environ(2**22 + 12345)
