"""lock_receipt_generation: the provider-receipt generation lock.

The fake connection records the statements so the tests can show the reservation is locked
FOR UPDATE on the caller's connection and the lease token is never selected.
"""
from __future__ import annotations

import hashlib
from typing import Any

import pytest

from pyidentity import ReceiptGenerationRefused, lock_receipt_generation

TOKEN = "lease-token-for-tests"
PROJECT = "/tmp"


class _Result:
    def __init__(self, rows: list[dict[str, Any]]) -> None:
        self._rows = rows

    def fetchall(self) -> list[dict[str, Any]]:
        return self._rows


class FakeConn:
    def __init__(self, rows: list[dict[str, Any]]) -> None:
        self.rows = rows
        self.statements: list[tuple[str, tuple[Any, ...]]] = []

    def execute(self, sql: str, params: tuple[Any, ...] = ()) -> _Result:
        self.statements.append((sql, params))
        return _Result(self.rows if "agent_instance_reservations" in sql else [])


def _seat(**overrides: Any) -> dict[str, Any]:
    seat = {"reservation_id": 41, "agent_id": "myelindrite-syn-i7-claude",
            "project_path": PROJECT, "model_provider": "anthropic/claude-opus"}
    seat.update(overrides)
    return seat


def _lock(conn: FakeConn, **overrides: Any) -> dict[str, Any]:
    args = {"lease_token": TOKEN, "agent_id": "myelindrite-syn-i7-claude",
            "project_path": PROJECT, "model_provider_prefix": "anthropic/"}
    args.update(overrides)
    return lock_receipt_generation(conn, **args)


def test_matching_generation_returns_reservation_and_digest_on_the_callers_connection() -> None:
    conn = FakeConn([_seat()])
    result = _lock(conn)
    assert result == {"reservation_id": 41,
                      "generation_digest": hashlib.sha256(TOKEN.encode("utf-8")).hexdigest()}
    lock_sql, params = conn.statements[-1]
    assert "FOR UPDATE" in lock_sql
    assert params == (TOKEN,)
    selected = lock_sql.split("FROM")[0]
    assert "lease_token" not in selected


@pytest.mark.parametrize(("rows", "overrides", "reason"), [
    ([], {}, "inactive or ambiguous launch generation"),
    ([_seat(), _seat(reservation_id=42)], {}, "inactive or ambiguous launch generation"),
    ([_seat(agent_id="myelindrite-syn-i8-claude")], {}, "receipt identity does not match"),
    ([_seat(project_path="/home")], {}, "receipt identity does not match"),
    ([_seat(model_provider="openai/gpt")], {}, "receipt provider does not match"),
    ([_seat(model_provider=None)], {}, "receipt provider does not match"),
    ([_seat()], {"lease_token": "  "}, "launch_token is required"),
])
def test_mismatched_or_missing_generation_refuses(rows: list[dict[str, Any]],
                                                 overrides: dict[str, Any], reason: str) -> None:
    with pytest.raises(ReceiptGenerationRefused, match=reason):
        _lock(FakeConn(rows), **overrides)


def test_refusal_is_a_value_error_for_existing_callers() -> None:
    assert issubclass(ReceiptGenerationRefused, ValueError)
