"""What the identity logs say at the default level, through a real pylogger file.

Each event an operator reads names the agent and is info or higher. A sweep that changed
nothing writes nothing by default, and CMLOG_LEVEL=debug brings its debug line back.
Reclamation and presence records have files of their own through open_identity_logs.
"""
from __future__ import annotations

import os
from collections.abc import Iterator
from pathlib import Path
from typing import Any
from unittest.mock import Mock

import pytest
from test_binding import (  # noqa: F401 - fixtures and helpers shared with that suite
    Cursor,
    FakeConn,
    _binding_row,
    _closure_conn,
    kernel,
    presence,
    transactions,
)
from test_resolver import _make_process

from pylogger import close_log, init_log
from pyidentity import host_lifecycle, resolver, runtime
from pyidentity.errors import BindingRefused, refusal_words

TARGET = "ident.binding"


@pytest.fixture
def binding_log(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[Path]:
    """ident.binding opened at the default level, as a host opens it."""
    monkeypatch.delenv("CMLOG_LEVEL", raising=False)
    path = tmp_path / "ident.log"
    init_log(str(path), target_name=TARGET)
    yield tmp_path
    close_log(TARGET)


def _records(folder: Path) -> list[str]:
    lines: list[str] = []
    for file in sorted(folder.glob("ident_*.log")):
        for line in file.read_text(encoding="utf-8").splitlines():
            lines.append(line.split("]LOG]!>")[0].removeprefix("<![LOG["))
    return lines


def test_a_dead_agent_process_closes_its_binding_in_two_lines_that_name_the_agent(
        kernel: Any, presence: Any, binding_log: Path) -> None:
    conn = _closure_conn(_binding_row())
    atomic_write, _ = transactions(conn)
    assert host_lifecycle.close_binding_if_host_dead(42, atomic_write=atomic_write) is True
    lines = _records(binding_log)
    closing = [line for line in lines if line.startswith("Agent process is gone")]
    closed = [line for line in lines if line.startswith("Agent binding closed after its process died")]
    assert len(closing) == 1 and "agent_id=seat-a" in closing[0] and "reason=host_dead" in closing[0]
    assert len(closed) == 1 and "agent_id=seat-a" in closed[0] and "binding_id=42" in closed[0]
    assert any("Revoking the agent's live connections (agent_id=seat-a" in line for line in lines)
    assert not any("binding_id=42" in line and "agent_id" not in line for line in lines)


def test_a_sweep_that_closed_a_binding_writes_one_summary_naming_the_agents(
        kernel: Any, monkeypatch: pytest.MonkeyPatch, binding_log: Path) -> None:
    conn = FakeConn([("SELECT b.binding_id, r.agent_id FROM agent_process_bindings",
                      Cursor(many=[{"binding_id": 1, "agent_id": "agent-one"},
                                   {"binding_id": 2, "agent_id": "agent-two"},
                                   {"binding_id": 3, "agent_id": "agent-three"}]))])
    atomic_write, _ = transactions(conn)
    outcomes = {1: True, 2: RuntimeError("database unavailable"), 3: False}

    def close(binding_id: int, **_: Any) -> bool:
        if isinstance(outcomes[binding_id], Exception):
            raise outcomes[binding_id]  # type: ignore[misc]
        return bool(outcomes[binding_id])

    monkeypatch.setattr(host_lifecycle, "close_binding_if_host_dead", close)
    assert host_lifecycle.sweep_dead_process_bindings(atomic_write=atomic_write) == 1
    lines = _records(binding_log)
    summary = [line for line in lines if line.startswith("Dead-host sweep found a change")]
    assert summary == ["Dead-host sweep found a change (bindings=3, closed=1 [agent-one], "
                       "deferred=1 [agent-two])"]
    deferred = [line for line in lines if line.startswith("Binding closure deferred")]
    assert deferred == ["Binding closure deferred (agent_id=agent-two, binding_id=2, "
                        "error_type=RuntimeError)"]


def _idle_sweep(monkeypatch: pytest.MonkeyPatch) -> int:
    conn = FakeConn([("SELECT b.binding_id, r.agent_id FROM agent_process_bindings",
                      Cursor(many=[{"binding_id": 1, "agent_id": "agent-one"},
                                   {"binding_id": 2, "agent_id": "agent-two"}]))])
    atomic_write, _ = transactions(conn)
    monkeypatch.setattr(host_lifecycle, "close_binding_if_host_dead", lambda *a, **k: False)
    return host_lifecycle.sweep_dead_process_bindings(atomic_write=atomic_write)


def test_an_idle_sweep_writes_nothing_at_the_default_level(
        kernel: Any, monkeypatch: pytest.MonkeyPatch, binding_log: Path) -> None:
    assert _idle_sweep(monkeypatch) == 0
    assert _records(binding_log) == []


def test_the_switch_brings_the_idle_sweep_line_back(
        kernel: Any, monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    monkeypatch.setenv("CMLOG_LEVEL", "debug")
    init_log(str(tmp_path / "ident.log"), target_name=TARGET)
    try:
        assert _idle_sweep(monkeypatch) == 0
    finally:
        close_log(TARGET)
    assert _records(tmp_path) == [
        "Dead-host sweep found every host alive (bindings=2, agents: agent-one, agent-two)"]


def test_an_attached_server_names_the_agent_the_server_and_its_release(
        monkeypatch: pytest.MonkeyPatch, binding_log: Path) -> None:
    monkeypatch.setattr(runtime, "release_version", lambda: "2026.11.13.8256")
    monkeypatch.setattr(resolver, "inspect_process", Mock(return_value=_make_process(pid=os.getpid())))
    conn = Mock()
    conn.execute.return_value.fetchone.return_value = None
    conn.execute.return_value.fetchall.return_value = []
    row = {"binding_id": 5, "agent_id": "myelindrite-fixture-claude", "generation_digest": "d"}
    resolver._attach(conn, row, "connexon")
    attached = [line for line in _records(binding_log) if line.startswith("Server attached")]
    assert attached == [f"Server attached: agent=myelindrite-fixture-claude server=connexon "
                        f"release=2026.11.13.8256 (binding_id=5, pid={os.getpid()})"]


def test_a_refused_server_names_the_server_and_says_why_in_plain_words(
        monkeypatch: pytest.MonkeyPatch, binding_log: Path) -> None:
    monkeypatch.setattr(resolver, "_recorded_parent_binding", Mock(return_value=None))
    with pytest.raises(BindingRefused, match="no_recorded_process_binding"):
        resolver.resolve_current_process("connexon", conn=Mock())
    refused = [line for line in _records(binding_log) if line.startswith("Server refused")]
    assert len(refused) == 1
    assert refusal_words(BindingRefused("no_recorded_process_binding")) in refused[0]
    assert "server=connexon" in refused[0] and "reason=no_recorded_process_binding" in refused[0]
    assert "binding_id" in refused[0] and "agent_id=none resolved" in refused[0]


def test_every_refusal_code_has_words_that_are_not_the_code() -> None:
    for exc in (BindingRefused("no_recorded_process_binding"), BindingRefused("service_already_bound"),
                BindingRefused("process_owner_mismatch")):
        assert refusal_words(exc) != str(exc) and " " in refusal_words(exc)


def test_reclamation_records_have_their_own_target_and_file(
        monkeypatch: pytest.MonkeyPatch) -> None:
    opened: list[tuple[str, str]] = []
    monkeypatch.setattr(runtime, "init_log",
                        lambda name, **options: opened.append((name, options["target_name"])))
    runtime.open_identity_logs("connexon.identity", start=__file__)
    by_target = dict((target, name) for name, target in opened)
    assert by_target["ident.reclamation"] == "connexon.identity.reclamation"
    assert by_target["ident.presence"] == "connexon.identity.presence"
    for target in runtime.IDENTITY_LOG_TARGETS:
        if target not in ("ident.presence", "ident.reclamation"):
            assert by_target[target] == "connexon.identity"
    assert set(by_target) == set(runtime.IDENTITY_LOG_TARGETS)


def test_the_host_that_opens_binding_itself_leaves_it_out(monkeypatch: pytest.MonkeyPatch) -> None:
    opened: list[str] = []
    monkeypatch.setattr(runtime, "init_log", lambda name, **options: opened.append(options["target_name"]))
    runtime.open_identity_logs("synapse.identity", start=__file__, include_binding=False)
    assert "ident.binding" not in opened and "ident.reclamation" in opened


def test_reclamation_logs_to_its_own_target_through_a_real_file(
        monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    from pyidentity import reclamation

    monkeypatch.delenv("CMLOG_LEVEL", raising=False)
    init_log(str(tmp_path / "reclaim.log"), target_name="ident.reclamation")
    try:
        conn = FakeConn([("FOR UPDATE OF r SKIP LOCKED", Cursor(many=[
            {"reservation_id": 9, "state": "pending", "agent_id": "agent-nine", "project_path": "/p",
             "tmux_session": None, "lease_token": "t", "relieved_by": None,
             "relief_mechanism": None, "relief_operation_id": None, "relief_reason": None}]))])
        monkeypatch.setattr(reclamation, "record_departure", lambda *a, **k: None)
        reclamation._reclaim(conn, "/p", 600)
    finally:
        close_log("ident.reclamation")
    lines = [line.split("]LOG]!>")[0].removeprefix("<![LOG[")
             for file in tmp_path.glob("reclaim_*.log")
             for line in file.read_text(encoding="utf-8").splitlines()]
    assert lines == ["Reservation abandoned, agent marked offline (agent_id=agent-nine, "
                     "reservation_id=9, state=pending, project_path=/p, reason=launch lease expired)"]
