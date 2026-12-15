"""Control verbs.

Each writing verb opens one transaction and hands that connection to every identity
operation inside it.
"""
from __future__ import annotations

import hashlib
from contextlib import contextmanager
from typing import Any

import pytest

from pyidentity import control
from pyidentity.errors import BindingRefused

AGENT, TOKEN = "proj-syn-claude", "lease"


class Cursor:
    def __init__(self, one: Any = None, rowcount: int = 0) -> None:
        self.one, self.rowcount = one, rowcount

    def fetchone(self) -> Any:
        return self.one


class FakeConn:
    def __init__(self, rules: list[tuple[str, Any]] | None = None) -> None:
        self.rules = rules or []
        self.calls: list[tuple[str, Any]] = []

    def execute(self, sql: str, params: Any = None) -> Cursor:
        self.calls.append((sql, params))
        for needle, result in self.rules:
            if needle in sql:
                return result
        return Cursor()


def transactions(conn: FakeConn) -> tuple[Any, list[int]]:
    opened: list[int] = []

    @contextmanager
    def atomic_write() -> Any:
        opened.append(1)
        yield conn

    return atomic_write, opened


class Host:
    def __init__(self) -> None:
        self.reservation_effects: Any = object()
        self.registration_effects: Any = object()
        self.active_ttl_seconds = 300
        self.bound: list[tuple[Any, int]] = []

    def runtime_markers(self) -> tuple[str | None, int]:
        return "2026.11.11.1", 0

    def provider_session(self, request: dict[str, Any], project_path: str) -> dict[str, Any]:
        return {"ok": True, "provider_session_row_id": 9, "project": project_path}

    def after_bind(self, conn: Any, request: dict[str, Any], binding_id: int) -> None:
        self.bound.append((conn, binding_id))


def test_unknown_action_is_refused(tmp_path: Any) -> None:
    atomic_write, _ = transactions(FakeConn())
    with pytest.raises(BindingRefused, match="unknown_control_action"):
        control.handle_control({"action": "mint", "project_path": str(tmp_path)},
                               host=Host(), atomic_write=atomic_write)


@pytest.mark.parametrize(("request_fields", "reason"), [
    ({"agent_hint": "x"}, "unsupported_resolution_fields"),
    ({"include_persona": "yes"}, "invalid_include_persona"),
])
def test_resolve_refuses_extra_fields_and_non_boolean_persona(
        request_fields: dict[str, Any], reason: str) -> None:
    atomic_write, _ = transactions(FakeConn())
    with pytest.raises(BindingRefused, match=reason):
        control.handle_control({"action": "resolve", "service_name": "connexon", **request_fields},
                               host=Host(), atomic_write=atomic_write)


def test_resolve_passes_the_restrictions_through(monkeypatch: pytest.MonkeyPatch) -> None:
    seen: dict[str, Any] = {}

    def resolve(service: str, **kwargs: Any) -> dict[str, Any]:
        seen.update(kwargs, service=service)
        return {"agent_id": AGENT}

    monkeypatch.setattr(control, "resolve_parent_service", resolve)
    atomic_write, _ = transactions(FakeConn())
    result = control.handle_control(
        {"action": "resolve", "service_name": "conduxon", "expected_project": "/p",
         "include_persona": True}, host=Host(), atomic_write=atomic_write)
    assert result == {"ok": True, "identity": {"agent_id": AGENT}}
    assert seen["service"] == "conduxon" and seen["expected_project"] == "/p"
    assert seen["include_persona"] is True and seen["atomic_write"] is atomic_write


@pytest.mark.parametrize(("closed", "expected"), [(None, False), ({"x": 1}, True)])
def test_release_of_an_unowned_generation_reports_already_closed(closed: Any,
                                                                 expected: bool) -> None:
    conn = FakeConn([("state IN ('pending','live') FOR UPDATE", Cursor(one=None)),
                     ("state='closed' LIMIT 1", Cursor(one=closed))])
    atomic_write, _ = transactions(conn)
    result = control.handle_control({"action": "release", "agent_id": AGENT,
                                     "lease_token": TOKEN},
                                    host=Host(), atomic_write=atomic_write)
    assert result == {"ok": False, "already_closed": expected}


def test_release_runs_on_the_lock_holding_connection(monkeypatch: pytest.MonkeyPatch) -> None:
    conn = FakeConn([("state IN ('pending','live') FOR UPDATE", Cursor(one={"reservation_id": 1}))])
    atomic_write, opened = transactions(conn)
    seen: dict[str, Any] = {}

    def release(agent_id: str, lease_token: str, **kwargs: Any) -> dict[str, Any]:
        seen.update(kwargs)
        return {"reservation_id": 1}

    monkeypatch.setattr(control, "release_agent_instance", release)
    result = control.handle_control({"action": "release", "agent_id": AGENT, "lease_token": TOKEN,
                                     "release_outcome": "released"},
                                    host=Host(), atomic_write=atomic_write)
    assert result == {"ok": True} and opened == [1]
    assert seen["conn"] is conn
    assert seen["provenance"] == {"outcome": "released", "mechanism": "myelindrite",
                                  "reason": None}


def test_inspect_reports_the_generation_digest(tmp_path: Any) -> None:
    project = str(tmp_path)
    conn = FakeConn([
        ("WHERE agent_id = %s AND lease_token = %s FOR UPDATE", Cursor(one={
            "reservation_id": 4, "agent_id": AGENT, "project_path": project,
            "state": "pending", "unexpired": True})),
        ("AND closed_at IS NULL LIMIT 1", Cursor(one={"x": 1})),
    ])
    atomic_write, _ = transactions(conn)
    result = control.handle_control({"action": "inspect", "agent_id": AGENT, "lease_token": TOKEN,
                                     "project_path": project}, host=Host(), atomic_write=atomic_write)
    assert result == {"reservation_id": 4, "generation": hashlib.sha256(TOKEN.encode()).hexdigest(),
                      "binding_pending": True}


@pytest.mark.parametrize("launch_id", [None, 31])
def test_bind_associates_the_stage_executor_only_when_asked(
        monkeypatch: pytest.MonkeyPatch, tmp_path: Any, launch_id: int | None) -> None:
    conn = FakeConn()
    atomic_write, opened = transactions(conn)
    seen: dict[str, Any] = {}

    def bind(*args: Any, **kwargs: Any) -> int:
        seen.update(kwargs)
        return 12

    monkeypatch.setattr(control, "bind_managed_launch", bind)
    host = Host()
    request: dict[str, Any] = {"action": "bind", "agent_id": AGENT, "lease_token": TOKEN,
                               "project_path": str(tmp_path), "child_pid": 77}
    if launch_id is not None:
        request["launch_id"] = launch_id
    assert control.handle_control(request, host=host, atomic_write=atomic_write) == {
        "ok": True, "binding_id": 12}
    assert seen == {"child_pid": 77, "conn": conn} and opened == [1]
    assert host.bound == ([(conn, 12)] if launch_id is not None else [])


def test_provider_session_is_host_owned(tmp_path: Any) -> None:
    atomic_write, opened = transactions(FakeConn())
    result = control.handle_control({"action": "provider_session", "project_path": str(tmp_path)},
                                    host=Host(), atomic_write=atomic_write)
    assert result["provider_session_row_id"] == 9 and opened == []


def enroll_patches(monkeypatch: pytest.MonkeyPatch, events: list[Any]) -> None:
    monkeypatch.setattr(control, "sweep_dead_process_bindings",
                        lambda **kwargs: events.append(("sweep", kwargs["atomic_write"])))

    def reserve(seat_key: str, project: str, **kwargs: Any) -> dict[str, Any]:
        events.append(("reserve", kwargs["conn"], kwargs["active_ttl_seconds"]))
        return {"agent_id": AGENT, "lease_token": TOKEN, "reservation_id": 5, "instance_no": 1,
                "tmux_session": AGENT, "project_path": project, "state": "pending"}

    def activate(agent_id: str, token: str, project: str, **kwargs: Any) -> dict[str, Any]:
        events.append(("activate", kwargs["conn"], kwargs["running_version"],
                       kwargs["display_name"]))
        return {"ok": True}

    monkeypatch.setattr(control, "reserve_agent_instance", reserve)
    monkeypatch.setattr(control, "activate_launch_identity", activate)
    monkeypatch.setattr(control, "bind_managed_parent",
                        lambda *a, **k: events.append(("bind_parent", k["conn"])) or 3)


def test_enroll_reserves_activates_and_binds_in_one_transaction(
        monkeypatch: pytest.MonkeyPatch, tmp_path: Any) -> None:
    events: list[Any] = []
    enroll_patches(monkeypatch, events)
    conn = FakeConn([("UPDATE agents SET persona", Cursor(rowcount=1))])
    atomic_write, opened = transactions(conn)
    host = Host()
    result = control.handle_control(
        {"action": "enroll", "seat_key": AGENT, "project_path": str(tmp_path), "role": "builder",
         "persona": "syn", "bind_parent": True}, host=host, atomic_write=atomic_write)
    assert opened == [1]
    assert events == [("sweep", atomic_write), ("reserve", conn, 300),
                      ("activate", conn, "2026.11.11.1", AGENT), ("bind_parent", conn)]
    assert set(result) == {"agent_id", "lease_token", "reservation_id", "instance_no",
                           "tmux_session", "project_path"}
    assert [params for sql, params in conn.calls if "persona" in sql] == [("syn", AGENT)]


def test_enroll_refuses_a_persona_that_updated_no_row(monkeypatch: pytest.MonkeyPatch,
                                                      tmp_path: Any) -> None:
    events: list[Any] = []
    enroll_patches(monkeypatch, events)
    atomic_write, _ = transactions(FakeConn([("UPDATE agents SET persona", Cursor(rowcount=0))]))
    with pytest.raises(BindingRefused, match="persona_update_not_recorded"):
        control.handle_control({"action": "enroll", "seat_key": AGENT, "project_path": str(tmp_path),
                                "role": "builder", "persona": "syn"},
                               host=Host(), atomic_write=atomic_write)
