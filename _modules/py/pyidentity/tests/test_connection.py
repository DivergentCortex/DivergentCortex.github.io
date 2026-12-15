"""Unit tests for pyidentity connection module.

Tests cover:
- verify_process_binding O(1) checks (health, revoked, dead listener, pid mismatch, unseated)
- _listen_for_binding_revocation event handling and fail-closed termination
- auto_register lifecycle, listener ready wait, window check, and seat mismatch
- get_process_seat_id caching and registration
- canonicalize separator collapse, casefold, and edge hyphen stripping
- Safe refusal logging: synthetic secret-bearing driver exception never leaks into logs
"""
from __future__ import annotations

import os
import threading
from unittest.mock import Mock

import psycopg
import pytest
from pyidentity.connection import (
    ConnectionBindingState,
    _listen_for_binding_revocation,
    _refusal_detail,
    auto_register,
    canonicalize,
    get_process_seat_id,
    reset_binding_state,
    verify_process_binding,
)
from pyidentity.errors import BindingRefused


@pytest.fixture
def state() -> ConnectionBindingState:
    thread = Mock(is_alive=Mock(return_value=True))
    s = ConnectionBindingState(
        seat_id="myelindrite-fixture-claude",
        binding_id=456,
        revoked=False,
        bound_os_pid=os.getpid(),
        listener_thread=thread,
    )
    return s


def test_canonicalize_exact_semantics() -> None:
    assert canonicalize("A::B") == "a-b"
    assert canonicalize("---test__agent...name---") == "test-agent-name"
    assert canonicalize("Agent_123") == "agent-123"
    assert canonicalize("   mixedCASE-with_underscores   ") == "mixedcase-with-underscores"
    assert canonicalize("") == ""
    assert canonicalize("seat-fixture") == "seat-fixture"


def test_refusal_detail_safe_formatting() -> None:
    assert _refusal_detail(BindingRefused("no_recorded_process_binding")) == "reason='no_recorded_process_binding'"
    assert _refusal_detail(ValueError("caller_process_seat_mismatch")) == "reason='caller_process_seat_mismatch'"
    secret_exc = psycopg.OperationalError("fatal: password=SUPER_SECRET_12345 invalid")
    detail = _refusal_detail(secret_exc)
    assert detail == "error_type='OperationalError'"
    assert "SUPER_SECRET_12345" not in detail


def test_verify_process_binding_passes_on_healthy_connection(state: ConnectionBindingState) -> None:
    verify_process_binding(state)


def test_verify_process_binding_refuses_when_revoked(state: ConnectionBindingState) -> None:
    state.revoked = True
    with pytest.raises(ValueError, match="revoked or its revocation listener"):
        verify_process_binding(state)


def test_verify_process_binding_refuses_with_no_established_seat(state: ConnectionBindingState) -> None:
    state.seat_id = None
    with pytest.raises(ValueError, match="revoked or its revocation listener"):
        verify_process_binding(state)


def test_verify_process_binding_refuses_on_pid_mismatch(state: ConnectionBindingState) -> None:
    state.bound_os_pid = os.getpid() + 1
    with pytest.raises(ValueError, match="revoked or its revocation listener"):
        verify_process_binding(state)


def test_verify_process_binding_refuses_when_listener_dead(state: ConnectionBindingState) -> None:
    assert state.listener_thread is not None
    state.listener_thread.is_alive = Mock(return_value=False)
    with pytest.raises(ValueError, match="revoked or its revocation listener"):
        verify_process_binding(state)


def test_verify_process_binding_refuses_with_no_listener_thread(state: ConnectionBindingState) -> None:
    state.listener_thread = None
    with pytest.raises(ValueError, match="revoked or its revocation listener"):
        verify_process_binding(state)


def test_listen_for_binding_revocation_sets_revoked_on_matching_notification(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class _Notify:
        def __init__(self, payload: str) -> None:
            self.payload = payload

    class _Conn:
        def execute(self, _sql: str) -> None:
            return None

        def notifies(self):
            return iter([_Notify("456")])

        def __enter__(self):
            return self

        def __exit__(self, *_exc):
            return False

    state = ConnectionBindingState()
    _listen_for_binding_revocation(456, state, connect_fn=lambda: _Conn())
    assert state.revoked is True
    assert state.listener_ready.is_set()


def test_listen_for_binding_revocation_fails_closed_on_error() -> None:
    state = ConnectionBindingState()
    failing_connect = Mock(side_effect=RuntimeError("db unavailable"))

    _listen_for_binding_revocation(456, state, connect_fn=failing_connect)
    assert state.revoked is True
    assert state.listener_ready.is_set()


def test_listen_for_binding_revocation_aborts_without_connect_fn() -> None:
    state = ConnectionBindingState()
    _listen_for_binding_revocation(456, state, connect_fn=None)
    assert state.revoked is True
    assert state.listener_ready.is_set()


def test_listen_for_binding_revocation_ignores_non_matching_notification() -> None:
    class _Notify:
        def __init__(self, payload: str) -> None:
            self.payload = payload

    class _Conn:
        def execute(self, _sql: str) -> None:
            return None

        def notifies(self):
            return iter([_Notify("999"), _Notify("456")])

        def __enter__(self):
            return self

        def __exit__(self, *_exc):
            return False

    state = ConnectionBindingState()
    revoked_called = False

    def on_revoked():
        nonlocal revoked_called
        revoked_called = True

    _listen_for_binding_revocation(456, state, connect_fn=lambda: _Conn(), on_revoked=on_revoked)
    assert state.revoked is True
    assert state.listener_ready.is_set()
    assert revoked_called is True


def test_auto_register_refuses_when_listener_readiness_not_confirmed(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    thread = Mock(start=Mock(), is_alive=Mock(return_value=False))
    monkeypatch.setattr("threading.Thread", Mock(return_value=thread))

    # wait times out
    result = auto_register(state=state, ready_timeout=0.01)
    assert result is None
    assert state.seat_id is None
    assert state.bound_os_pid is None


def test_auto_register_binds_when_listener_confirms_and_binding_open(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "reservation_id": 789,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=True))
    thread = Mock(start=lambda: state.listener_ready.set(), is_alive=Mock(return_value=True))
    monkeypatch.setattr("threading.Thread", Mock(return_value=thread))

    result = auto_register(state=state)
    assert result == "fixture-agent"
    assert state.seat_id == "fixture-agent"
    assert state.binding_id == 123
    assert state.reservation_id == 789
    assert state.bound_os_pid == os.getpid()
    assert state.last_refusal is None


def test_auto_register_refuses_when_binding_closed_in_window(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=False))
    thread = Mock(start=lambda: state.listener_ready.set(), is_alive=Mock(return_value=True))
    monkeypatch.setattr("threading.Thread", Mock(return_value=thread))

    result = auto_register(state=state)
    assert result is None
    assert state.seat_id is None


def test_auto_register_refuses_caller_seat_mismatch(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "actual-agent",
                "binding_id": 123,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    result = auto_register(seat="different-agent", state=state)
    assert result is None
    assert state.seat_id is None


def test_auto_register_safe_logging_never_leaks_driver_secret(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    secret_marker = "postgres://admin:VERY_SECRET_TOKEN_98765@db.host:5432/synapse"
    sensitive_exc = psycopg.OperationalError(f"connection refused: {secret_marker}")

    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(side_effect=sensitive_exc),
    )
    logged_messages: list[str] = []

    def mock_log(msg: str, *args, **kwargs) -> None:
        logged_messages.append(msg)

    monkeypatch.setattr("pyidentity.connection.log", mock_log)

    result = auto_register(state=state)
    assert result is None

    assert len(logged_messages) > 0
    for message in logged_messages:
        assert secret_marker not in message
        assert "VERY_SECRET_TOKEN_98765" not in message
    assert any("errorType='OperationalError'" in m for m in logged_messages)


def test_get_process_seat_id_returns_cached_or_registers(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState(seat_id="cached-agent")
    assert get_process_seat_id(state) == "cached-agent"

    state.seat_id = None
    monkeypatch.setattr("pyidentity.connection.auto_register", Mock(return_value="registered-agent"))
    assert get_process_seat_id(state) == "registered-agent"


def test_reset_binding_state() -> None:
    state = ConnectionBindingState(
        seat_id="agent",
        binding_id=1,
        reservation_id=99,
        launch_token="tok",
        project_path="/p",
        bound_os_pid=10,
        revoked=True,
        last_refusal=RuntimeError("transient refusal"),
    )
    reset_binding_state(state)
    assert state.seat_id is None
    assert state.binding_id is None
    assert state.reservation_id is None
    assert state.revoked is False
    assert state.bound_os_pid is None
    assert state.last_refusal is None


def test_auto_register_forwards_parent_transport(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    mock_resolve = Mock(
        return_value={
            "agent_id": "fixture-agent",
            "binding_id": 123,
            "reservation_id": 456,
            "lease_token": "tok",
            "project_path": "/repo",
        }
    )
    monkeypatch.setattr("pyidentity.connection.resolve_current_process", mock_resolve)
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=True))
    thread = Mock(start=lambda: state.listener_ready.set(), is_alive=Mock(return_value=True))
    monkeypatch.setattr("threading.Thread", Mock(return_value=thread))

    result = auto_register(state=state, parent_transport=False)
    assert result == "fixture-agent"
    mock_resolve.assert_called_once_with(
        "connexon",
        internal_credential=True,
        parent_transport=False,
        conn=None,
        atomic_write=None,
    )
    assert state.reservation_id == 456
    assert state.last_refusal is None


def test_auto_register_records_last_refusal_on_resolve_refusal(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    refusal_exc = BindingRefused("no_recorded_process_binding")
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(side_effect=refusal_exc),
    )

    result = auto_register(state=state)
    assert result is None
    assert state.seat_id is None
    assert state.last_refusal is refusal_exc


def test_auto_register_records_last_refusal_on_listener_refusal(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "reservation_id": 456,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    thread = Mock(start=Mock(), is_alive=Mock(return_value=False))
    monkeypatch.setattr("threading.Thread", Mock(return_value=thread))

    result = auto_register(state=state, ready_timeout=0.01)
    assert result is None
    assert state.seat_id is None
    assert isinstance(state.last_refusal, RuntimeError)
    assert str(state.last_refusal) == "revocation_listener_not_confirmed"


def test_auto_register_refuses_when_connect_fn_raises(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "reservation_id": 456,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    host_exc = psycopg.OperationalError("host database connect failed")
    failing_connect = Mock(side_effect=host_exc)

    result = auto_register(state=state, connect_fn=failing_connect)
    assert result is None
    assert state.seat_id is None
    assert state.last_refusal is host_exc


def test_auto_register_listener_thread_exits_on_readiness_timeout(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "reservation_id": 456,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )

    unblock_connect = threading.Event()

    def slow_connect():
        while not state.listener_stop.is_set():
            if unblock_connect.wait(timeout=0.01):
                break
        raise RuntimeError("connect timed out")

    result = auto_register(state=state, connect_fn=slow_connect, ready_timeout=0.05)
    assert result is None
    assert state.seat_id is None
    assert isinstance(state.last_refusal, RuntimeError)
    assert str(state.last_refusal) == "revocation_listener_not_confirmed"
    assert state.listener_thread is not None
    assert not state.listener_thread.is_alive()


def test_auto_register_listener_thread_exits_when_binding_closed_in_window(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "fixture-agent",
                "binding_id": 123,
                "reservation_id": 456,
                "lease_token": "tok",
                "project_path": "/repo",
            }
        ),
    )
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=False))

    class BlockingConn:
        def __init__(self) -> None:
            self.closed = False
            self._wake = threading.Event()

        def execute(self, _sql: str) -> None:
            pass

        def notifies(self):
            while not self.closed and not state.listener_stop.is_set():
                if self._wake.wait(timeout=0.02):
                    break
            return []

        def close(self) -> None:
            self.closed = True
            self._wake.set()

        def __enter__(self):
            return self

        def __exit__(self, *args):
            self.close()
            return False

    blocking_conn = BlockingConn()
    result = auto_register(state=state, connect_fn=lambda: blocking_conn, ready_timeout=1.0)
    assert result is None
    assert state.seat_id is None
    assert isinstance(state.last_refusal, RuntimeError)
    assert str(state.last_refusal) == "binding_closed_before_listener_confirmed"
    assert state.listener_thread is not None
    assert not state.listener_thread.is_alive()
    assert blocking_conn.closed is True


def test_auto_register_retry_after_resolve_refusal_succeeds_with_live_listener(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    state = ConnectionBindingState()

    # First attempt: resolve fails with BindingRefused
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(side_effect=BindingRefused("transient_resolve_refusal")),
    )
    result1 = auto_register(state=state)
    assert result1 is None
    assert state.seat_id is None
    assert isinstance(state.last_refusal, BindingRefused)

    # Second attempt (retry): resolve succeeds, connect_fn provides working connection
    monkeypatch.setattr(
        "pyidentity.connection.resolve_current_process",
        Mock(
            return_value={
                "agent_id": "retry-agent",
                "binding_id": 999,
                "reservation_id": 111,
                "lease_token": "tok-retry",
                "project_path": "/repo",
            }
        ),
    )
    monkeypatch.setattr("pyidentity.connection.binding_is_open", Mock(return_value=True))

    class ActiveConn:
        def __init__(self) -> None:
            self.closed = False
            self.listen_executed = False
            self._wake = threading.Event()

        def execute(self, sql: str) -> None:
            if "LISTEN" in sql:
                self.listen_executed = True

        def notifies(self):
            while not self.closed and not state.listener_stop.is_set():
                if self._wake.wait(timeout=0.05):
                    break
            return []

        def close(self) -> None:
            self.closed = True
            self._wake.set()

        def __enter__(self):
            return self

        def __exit__(self, *args):
            self.close()
            return False

    active_conn = ActiveConn()
    result2 = auto_register(state=state, connect_fn=lambda: active_conn, ready_timeout=1.0)

    assert result2 == "retry-agent"
    assert state.seat_id == "retry-agent"
    assert state.binding_id == 999
    assert state.last_refusal is None
    assert active_conn.listen_executed is True
    assert state.listener_thread is not None
    assert state.listener_thread.is_alive()

    # Verify that verify_process_binding passes with the live listener
    verify_process_binding(state)

    # Clean teardown
    reset_binding_state(state)
