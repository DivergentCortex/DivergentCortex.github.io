"""init_identity defaults a consumer relies on: no host, and the agent roster.

An MCP server that resolves agent labels (Connexon, Conduxon, Memexon) names only its
credential; the roster is read from the agent-definition directories every seat shares.
"""
from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest

import pyidentity
from pyidentity import runtime

DEFINITION = "---\nname: {name}\ndescription: a fleet agent\n---\nbody\n"


def write_definition(directory: Path, name: str, text: str | None = None) -> None:
    directory.mkdir(parents=True, exist_ok=True)
    (directory / f"{name}.md").write_text(text if text is not None else DEFINITION.format(name=name),
                                          encoding="utf-8")


@pytest.fixture
def home(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    monkeypatch.setenv("HOME", str(tmp_path))
    yield tmp_path
    pyidentity.close_identity()


def test_the_default_globs_are_the_five_shared_agent_directories(home: Path) -> None:
    assert pyidentity.default_roster_globs() == tuple(
        f"{home}/{location}/*.md" for location in (
            "projects/cortex-plugins/*/agents",
            ".claude/agents",
            "projects/*/.claude/agents",
            "projects/*/*/.claude/agents",
            "projects/*/*/*/.claude/agents",
        ))


def test_a_consumer_that_names_no_roster_gets_the_shared_one(home: Path) -> None:
    write_definition(home / ".claude" / "agents", "heimdall")
    write_definition(home / "projects" / "cortex-plugins" / "plug" / "agents", "mentor")
    write_definition(home / "projects" / "one" / ".claude" / "agents", "alpha-seat")
    write_definition(home / "projects" / "one" / "two" / ".claude" / "agents", "beta-seat")
    write_definition(home / "projects" / "a" / "b" / "c" / ".claude" / "agents", "gamma-seat")
    # Not agent definitions: no frontmatter description, a stem under three characters, and a
    # directory one level deeper than the registry reaches.
    write_definition(home / ".claude" / "agents", "notes", "just prose\n")
    write_definition(home / ".claude" / "agents", "ab")
    write_definition(home / "projects" / "a" / "b" / "c" / "d" / ".claude" / "agents", "too-deep")
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300)
    assert runtime.roster() == frozenset(
        {"heimdall", "mentor", "alpha-seat", "beta-seat", "gamma-seat"})
    # Label resolution snaps a free-associated suffix to the roster name, host-free.
    assert pyidentity.snap_to_roster("heimdall-recon") == "heimdall"
    assert pyidentity.resolve_trusted("Heimdall-Recon", lambda candidate: None) == "heimdall"
    assert pyidentity.is_bare_roster_name("Mentor") is True


def test_explicit_globs_replace_the_default_and_an_empty_tuple_means_no_roster(home: Path) -> None:
    write_definition(home / ".claude" / "agents", "heimdall")
    write_definition(home / "elsewhere", "custom-agent")
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300,
                             roster_globs=[str(home / "elsewhere" / "*.md")])
    assert runtime.roster() == frozenset({"custom-agent"})
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300, roster_globs=())
    assert runtime.roster() == frozenset()


def test_the_roster_is_loaded_once_per_configuration(home: Path) -> None:
    write_definition(home / ".claude" / "agents", "heimdall")
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300)
    assert runtime.roster() == frozenset({"heimdall"})
    write_definition(home / ".claude" / "agents", "latecomer")
    assert runtime.roster() == frozenset({"heimdall"})
    pyidentity.init_identity("fixture/identity-db", active_ttl_seconds=300)
    assert runtime.roster() == frozenset({"heimdall", "latecomer"})


def test_the_presence_target_is_declared_for_the_hosts_identity_log() -> None:
    assert "ident.presence" in pyidentity.IDENTITY_LOG_TARGETS
