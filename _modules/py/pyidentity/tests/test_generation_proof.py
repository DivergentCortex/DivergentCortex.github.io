"""Launch-generation evidence: every reason string and True/False/None outcome."""
from __future__ import annotations

from typing import Any

import pytest

from pyidentity import generation_proof
from pyprocess import ProcessTimeout, ProcessTree, TmuxPane, TmuxPaneInventory

SESSION = "myelindrite-syn-claude"
ROOT, WRAPPER, CLI = 7100, 7200, 7300


class Recorder:
    def __init__(self, answer: bool | None) -> None:
        self.answer, self.calls = answer, []

    def __call__(self, pid: int, agent_id: str, project_path: str, lease_token: str,
                 **kwargs: Any) -> bool | None:
        self.calls.append((pid, agent_id, project_path, lease_token, kwargs))
        return self.answer


@pytest.fixture
def world(monkeypatch: pytest.MonkeyPatch) -> dict[str, Any]:
    state: dict[str, Any] = {
        "panes": [TmuxPaneInventory(state="listed", panes=(TmuxPane(ROOT, False, SESSION),))],
        "tree": ProcessTree(rows={ROOT: (1, "bash"), WRAPPER: (ROOT, "node"),
                                  CLI: (WRAPPER, "codex")}),
        "argv": {},
        "inspect": Recorder(True),
    }

    def list_tmux_panes(**kwargs: Any) -> TmuxPaneInventory:
        answers = state["panes"]
        return answers.pop(0) if len(answers) > 1 else answers[0]

    def read_process_argv(pid: int) -> list[str]:
        if pid not in state["argv"]:
            raise FileNotFoundError(pid)
        return state["argv"][pid]

    monkeypatch.setattr(generation_proof, "list_tmux_panes", list_tmux_panes)
    monkeypatch.setattr(generation_proof, "process_tree_snapshot", lambda **_: state["tree"])
    monkeypatch.setattr(generation_proof, "read_process_argv", read_process_argv)
    monkeypatch.setattr(generation_proof, "inspect_launch_process",
                        lambda *a, **k: state["inspect"](*a, **k))
    return state


def inspect(lease_token: str | None = "tok", **kwargs: Any) -> dict[str, Any]:
    arguments: dict[str, Any] = {"conn": object(), **kwargs}
    return generation_proof.inspect_launch_generation("seat-a", "/p", SESSION, lease_token,
                                                      **arguments)


def test_requires_a_host_connection(world: Any) -> None:
    with pytest.raises(ValueError, match="atomic_write"):
        generation_proof.inspect_launch_generation("seat-a", "/p", SESSION, "tok")


@pytest.mark.parametrize("missing", ["agent_id", "project_path", "tmux_session"])
def test_missing_metadata(world: Any, missing: str) -> None:
    arguments = {"agent_id": "seat-a", "project_path": "/p", "tmux_session": SESSION, missing: ""}
    assert generation_proof.inspect_launch_generation(**arguments, conn=object()) == {
        "matches": False, "reason": "missing_launch_metadata"}


def test_exact_generation_passes_the_callers_connection(world: Any) -> None:
    conn = object()
    assert inspect(conn=conn) == {"matches": True, "reason": "original_cli_generation", "pid": CLI}
    assert world["inspect"].calls == [(CLI, "seat-a", "/p", "tok",
                                       {"conn": conn, "atomic_write": None})]


@pytest.mark.parametrize(("inventory", "expected"), [
    (TmuxPaneInventory(state="server_not_running", returncode=1),
     {"matches": False, "reason": "tmux_server_not_running"}),
    (TmuxPaneInventory(state="socket_missing", returncode=1),
     {"matches": None, "reason": "tmux_inventory_unavailable"}),
    (TmuxPaneInventory(state="unavailable", returncode=1),
     {"matches": None, "reason": "tmux_inventory_unavailable"}),
    (TmuxPaneInventory(state="malformed", malformed_row=3),
     {"matches": None, "reason": "tmux_inventory_unavailable"}),
    (TmuxPaneInventory(state="listed"),
     {"matches": False, "reason": "tmux_server_empty_inventory"}),
])
def test_pane_inventory_outcomes(world: Any, inventory: Any, expected: Any) -> None:
    world["panes"] = [inventory]
    assert inspect() == expected


def test_session_missing_on_populated_server_is_absent_after_retry(world: Any) -> None:
    world["panes"] = [TmuxPaneInventory(state="listed", panes=(TmuxPane(ROOT, False, "other"),))]
    assert inspect() == {"matches": False, "reason": "no_unique_live_pane"}


def test_dead_pane_is_not_a_live_root(world: Any) -> None:
    world["panes"] = [TmuxPaneInventory(state="listed", panes=(TmuxPane(ROOT, True, SESSION),))]
    assert inspect() == {"matches": False, "reason": "no_unique_live_pane"}


def test_two_live_panes_are_inconclusive(world: Any) -> None:
    world["panes"] = [TmuxPaneInventory(state="listed", panes=(
        TmuxPane(ROOT, False, SESSION), TmuxPane(ROOT + 1, False, SESSION)))]
    assert inspect() == {"matches": None, "reason": "no_unique_live_pane"}


def test_unique_pane_on_retry_is_used(world: Any) -> None:
    world["panes"] = [TmuxPaneInventory(state="listed", panes=(TmuxPane(9, False, "other"),)),
                      TmuxPaneInventory(state="listed", panes=(TmuxPane(ROOT, False, SESSION),))]
    assert inspect()["matches"] is True


def test_process_inventory_unavailable(world: Any) -> None:
    world["tree"] = ProcessTree(rows=None, returncode=1, detail="ps failed")
    assert inspect() == {"matches": None, "reason": "process_inventory_unavailable"}


def test_token_is_required_to_compare(world: Any) -> None:
    assert inspect(lease_token=None) == {"matches": False, "reason": "expected_token_not_supplied",
                                         "pid": CLI}
    assert world["inspect"].calls == []


def test_missing_association_is_inconclusive(world: Any) -> None:
    world["inspect"] = Recorder(None)
    assert inspect() == {"matches": None, "reason": "launch_binding_unavailable"}


def test_verified_mismatch_is_absence(world: Any) -> None:
    world["inspect"] = Recorder(False)
    assert inspect() == {"matches": False, "reason": "no_matching_cli_generation"}


def test_no_provider_process_in_pane(world: Any) -> None:
    world["tree"] = ProcessTree(rows={ROOT: (1, "bash"), WRAPPER: (ROOT, "vim")})
    assert inspect() == {"matches": False, "reason": "no_matching_cli_generation"}


def test_runtime_agent_cli_is_recognized(world: Any) -> None:
    world["tree"] = ProcessTree(rows={ROOT: (1, "bash"), CLI: (ROOT, "python3")})
    world["argv"] = {CLI: ["python3", "/opt/x/runtime/agent.py", "--seat"]}
    assert inspect() == {"matches": True, "reason": "original_cli_generation", "pid": CLI,
                         "runtime_cli": True}


def test_unreadable_python_argv_is_not_a_cli(world: Any) -> None:
    world["tree"] = ProcessTree(rows={ROOT: (1, "bash"), CLI: (ROOT, "python3")})
    assert inspect() == {"matches": False, "reason": "no_matching_cli_generation"}


def test_descendant_search_is_bounded(world: Any) -> None:
    rows = {ROOT: (1, "bash")}
    for depth in range(1, 10):
        rows[ROOT + depth] = (ROOT + depth - 1, "sh")
    rows[ROOT + 10] = (ROOT + 9, "codex")
    world["tree"] = ProcessTree(rows=rows)
    assert inspect() == {"matches": False, "reason": "no_matching_cli_generation"}


def test_inventory_exception_is_inconclusive(world: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    def timeout(**kwargs: Any) -> TmuxPaneInventory:
        raise ProcessTimeout("deadline")

    monkeypatch.setattr(generation_proof, "list_tmux_panes", timeout)
    assert inspect() == {"matches": None, "reason": "inventory_failed:ProcessTimeout"}
