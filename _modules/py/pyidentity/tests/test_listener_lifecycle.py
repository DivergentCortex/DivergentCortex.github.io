"""Listener cleanup, generation guard and thread-boundary tests.

Covers:
- _stop_listener logs a close() failure at Warning (error type and binding_id, never raw content),
  logs the verified outcome (Verbose when the thread exited, Warning when it outlives the join),
  and never re-raises over the refusal that caused the stop
- a listener thread from an earlier admission attempt cannot touch the shared state
- a connect_fn that raises outside psycopg, OS or Runtime errors refuses admission
"""
from __future__ import annotations

import threading
from unittest.mock import Mock

import psycopg
import pytest
from pyidentity.connection import (
    ConnectionBindingState,
    _listen_for_binding_revocation,
    _stop_listener,
    auto_register,
    reset_binding_state,
)

SECRET = "postgres://admin:VERY_SECRET_TOKEN_98765@db.host:5432/synapse"
RESOLVED = {
    "agent_id": "fixture-agent",
    "binding_id": 123,
    "reservation_id": 456,
    "lease_token": "tok",
    "project_path": "/repo",
}


@pytest.fixture
def logged(monkeypatch: pytest.MonkeyPatch) -> list[tuple[str, str]]:
    records: list[tuple[str, str]] = []

    def fake_log(message: str, *args: object, **kwargs: object) -> None:
        records.append((message, str(kwargs.get("level", args[0] if args else "info"))))

    monkeypatch.setattr("pyidentity.connection.log", fake_log)
    return records


def test_stop_listener_logs_warning_when_close_raises(logged: list[tuple[str, str]]) -> None:
    state = ConnectionBindingState()
    conn = Mock()
    conn.close.side_effect = psycopg.OperationalError(f"connection lost: {SECRET}")
    state.listener_conn = conn

    _stop_listener(state, binding_id=77)

    warnings = [message for message, level in logged if level == "warning"]
    assert any(
        "connection close failed" in m and "binding_id=77" in m and "error_type='OperationalError'" in m
        for m in warnings
    )
    assert all("VERY_SECRET_TOKEN_98765" not in message for message, _ in logged)
    assert state.listener_conn is None
    assert state.listener_stop.is_set()


def test_stop_listener_close_failure_of_any_type_is_logged_not_raised(logged: list[tuple[str, str]]) -> None:
    state = ConnectionBindingState()
    conn = Mock()
    conn.close.side_effect = AttributeError("driver object half torn down")
    state.listener_conn = conn

    _stop_listener(state, binding_id=78)

    assert any("error_type='AttributeError'" in m and level == "warning" for m, level in logged)


def test_stop_listener_logs_warning_when_thread_outlives_the_join(logged: list[tuple[str, str]]) -> None:
    state = ConnectionBindingState()
    thread = Mock(is_alive=Mock(return_value=True), join=Mock())
    state.listener_thread = thread

    _stop_listener(state, binding_id=5)

    thread.join.assert_called_once_with(timeout=1.0)
    assert any(
        "still alive after join" in m and "binding_id=5" in m and level == "warning" for m, level in logged
    )
    assert not any("listener stopped" in m for m, _ in logged)


def test_stop_listener_logs_verbose_outcome_when_thread_exited(logged: list[tuple[str, str]]) -> None:
    state = ConnectionBindingState()
    thread = threading.Thread(target=state.listener_stop.wait, args=(2.0,), daemon=True)
    state.listener_thread = thread
    thread.start()

    _stop_listener(state, binding_id=6)

    assert not thread.is_alive()
    assert any("stop requested" in m and "binding_id=6" in m and level == "verbose" for m, level in logged)
    assert any("listener stopped" in m and "binding_id=6" in m and level == "verbose" for m, level in logged)
    assert not any(level == "warning" for _, level in logged)


def test_stale_listener_exception_does_not_touch_the_adopted_state() -> None:
    state = ConnectionBindingState(generation=1)
    started = threading.Event()
    release = threading.Event()

    def slow_failing_connect() -> object:
        started.set()
        release.wait(timeout=2.0)
        raise ValueError("late failure from attempt 1")

    thread = threading.Thread(
        target=_listen_for_binding_revocation,
        args=(123, state),
        kwargs={"connect_fn": slow_failing_connect, "generation": 1},
        daemon=True,
    )
    thread.start()
    assert started.wait(timeout=2.0)

    # Attempt 2 starts and adopts the seat while attempt 1 is still inside connect_fn.
    state.generation = 2
    state.seat_id = "adopted-agent"
    state.binding_id = 124
    release.set()
    thread.join(timeout=2.0)

    assert not thread.is_alive()
    assert state.revoked is False
    assert state.last_refusal is None
    assert state.seat_id == "adopted-agent"
    assert not state.listener_ready.is_set()


def test_stale_listener_notification_does_not_revoke_the_adopted_state() -> None:
    state = ConnectionBindingState(generation=1)
    gate = threading.Event()
    listening = threading.Event()

    class _Notify:
        payload = "123"

    class _Conn:
        def execute(self, _sql: str) -> None:
            listening.set()

        def notifies(self):
            gate.wait(timeout=2.0)
            yield _Notify()

        def __enter__(self):
            return self

        def __exit__(self, *_exc: object) -> bool:
            return False

    thread = threading.Thread(
        target=_listen_for_binding_revocation,
        args=(123, state),
        kwargs={"connect_fn": _Conn, "generation": 1},
        daemon=True,
    )
    thread.start()
    assert listening.wait(timeout=2.0)

    state.generation = 2
    state.seat_id = "adopted-agent"
    gate.set()
    thread.join(timeout=2.0)

    assert not thread.is_alive()
    assert state.revoked is False
    assert state.seat_id == "adopted-agent"


def test_auto_register_and_reset_advance_the_generation(monkeypatch: pytest.MonkeyPatch) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr("pyidentity.connection.resolve_current_process", Mock(side_effect=ValueError("no")))

    assert auto_register(state=state) is None
    assert state.generation == 1
    assert auto_register(state=state) is None
    assert state.generation == 2

    reset_binding_state(state)
    assert state.generation == 3


def test_auto_register_refuses_when_connect_fn_raises_outside_the_handled_types(
    monkeypatch: pytest.MonkeyPatch,
    logged: list[tuple[str, str]],
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr("pyidentity.connection.resolve_current_process", Mock(return_value=dict(RESOLVED)))
    host_exc = KeyError("dsn")  # not a psycopg, OS or Runtime error

    result = auto_register(state=state, connect_fn=Mock(side_effect=host_exc))

    assert result is None
    assert state.seat_id is None
    assert state.last_refusal is host_exc
    assert any(
        "listener failed" in m and "error_type='KeyError'" in m and level == "error" for m, level in logged
    )


def test_auto_register_refuses_when_connect_fn_raises_value_error(monkeypatch: pytest.MonkeyPatch) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr("pyidentity.connection.resolve_current_process", Mock(return_value=dict(RESOLVED)))
    host_exc = ValueError("host connect_fn rejected its configuration")

    result = auto_register(state=state, connect_fn=Mock(side_effect=host_exc))

    assert result is None
    assert state.seat_id is None
    assert state.last_refusal is host_exc


def test_listener_logs_the_connect_and_listen_timing_without_any_connection_value(
    logged: list[tuple[str, str]],
) -> None:
    state = ConnectionBindingState(generation=1)

    class _Conn:
        def execute(self, _sql: str) -> None:
            return None

        def notifies(self):
            return iter(())

        def __enter__(self):
            return self

        def __exit__(self, *_exc: object) -> bool:
            return False

    _listen_for_binding_revocation(
        123, state, connect_fn=_Conn, generation=1, agent_id="fixture-agent", service_name="Fixture",
    )

    messages = [m for m, level in logged if level == "info"]
    assert any("opening its database connection" in m and "agent_id=fixture-agent" in m for m in messages)
    assert any("database connection open" in m and "connect_ms=" in m for m in messages)
    assert any("issuing LISTEN process_binding_events" in m for m in messages)
    active = [m for m in messages if "revocation listener active" in m]
    assert len(active) == 1
    assert all(field in active[0] for field in ("connect_ms=", "listen_ms=", "total_ms="))
    assert state.listener_ready.is_set()
    assert state.revoked is False


def test_auto_register_logs_the_wait_against_the_ready_timeout(
    monkeypatch: pytest.MonkeyPatch,
    logged: list[tuple[str, str]],
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr("pyidentity.connection.resolve_current_process", Mock(return_value=dict(RESOLVED)))
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=True))

    class _Conn:
        def execute(self, _sql: str) -> None:
            return None

        def notifies(self):
            return iter(())

        def __enter__(self):
            return self

        def __exit__(self, *_exc: object) -> bool:
            return False

    auto_register(state=state, connect_fn=_Conn, ready_timeout=5.0)

    waited = [m for m, level in logged if "listener wait finished" in m]
    assert len(waited) == 1
    assert "waited_ms=" in waited[0]
    assert "ready_timeout_ms=5000" in waited[0]
