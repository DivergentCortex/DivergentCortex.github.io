"""Scoped dictionary cursor for multi-statement PostgreSQL transactions."""
from __future__ import annotations

import time
from collections.abc import Mapping, Sequence

from pylogger import log, log_error
from pyvalidate import normalize_string, required

from .backend import Cursor
from .errors import (
    DatabaseConnectError,
    DatabaseError,
    RowLimitExceeded,
    classify_error,
)
from .log_target import LOG_TARGET
from .rows import read_rows
from .statements import source_statement

_MILLISECONDS_PER_SECOND = 1000
_DURATION_DECIMALS = 3
_OVERFLOW_PROBE_ROWS = 1
_UNAVAILABLE_NAME = "unavailable"


def _duration_ms(started: float) -> float:
    return round((time.monotonic() - started) * _MILLISECONDS_PER_SECOND, _DURATION_DECIMALS)


class TransactionCursor:
    """Buffer each result within max_rows; never expose the driver connection."""

    def __init__(self, cursor: Cursor, max_rows: int) -> None:
        self._cursor = cursor
        self._max_rows = max_rows
        self._rows: list[dict[str, object]] = []
        self._rowcount = -1
        self._active = True
        self._failed = False

    def _check(self) -> None:
        if not self._active:
            raise DatabaseConnectError()
        if self._failed:
            raise DatabaseError()

    @property
    def rowcount(self) -> int:
        self._check()
        return self._rowcount

    @property
    def statusmessage(self) -> str | None:
        self._check()
        return self._cursor.statusmessage

    def bind(
        self, sql: str, params: Sequence[object] | Mapping[str, object] = (),
    ) -> str:
        """Adapt values on this lease without executing or logging the SQL."""
        self._check()
        started = time.monotonic()
        try:
            statement = source_statement(sql, params)
            return self._cursor.bind(statement.sql, statement.params)
        except Exception as error:  # noqa: BLE001 - sanitize all adaptation failures
            self._failed = True
            log(
                f"Database transaction bind failed; duration_ms={_duration_ms(started)}; "
                f"error_type={type(error).__name__}",
                "error",
                target=LOG_TARGET,
            )
            log_error(error, context={"operation": "transaction_bind"}, target=LOG_TARGET)
            raise classify_error(error) from None

    def execute(
        self, statement_name: str, sql: str,
        params: Sequence[object] | Mapping[str, object] = (),
    ) -> None:
        self._check()
        started = time.monotonic()
        name = _UNAVAILABLE_NAME
        try:
            name = normalize_string(required(statement_name))
            statement = source_statement(sql, params)
            log(f"Database transaction statement started; name={name}; params={len(statement.params)}",
                "debug", target=LOG_TARGET)
            self._rows = []
            self._cursor.execute(statement.sql, statement.params)
            self._rowcount = self._cursor.rowcount
            if self._cursor.description is not None:
                self._rows = read_rows(self._cursor, self._max_rows + _OVERFLOW_PROBE_ROWS)
                if len(self._rows) > self._max_rows:
                    raise RowLimitExceeded()
        except BaseException as error:
            self._failed = True
            log(
                f"Database transaction statement failed; name={name}; "
                f"duration_ms={_duration_ms(started)}; error_type={type(error).__name__}",
                "error",
                target=LOG_TARGET,
            )
            log_error(error, context={"operation": "transaction_statement"}, target=LOG_TARGET)
            if isinstance(error, Exception):
                raise classify_error(error) from None
            raise
        duration_ms = _duration_ms(started)
        rows = len(self._rows) if self._cursor.description is not None else self._rowcount
        log(f"Database transaction statement completed; name={name}; rows={rows}; "
            f"duration_ms={duration_ms}", "debug", target=LOG_TARGET)

    def fetchone(self) -> dict[str, object] | None:
        self._check()
        return self._rows.pop(0) if self._rows else None

    def fetchall(self) -> list[dict[str, object]]:
        self._check()
        rows, self._rows = self._rows, []
        return rows

    def finish(self) -> None:
        """Refuse commit after a caught statement failure."""
        self._check()

    def invalidate(self) -> None:
        """End the lease before the backend commits or rolls back."""
        self._active = False
        self._rows = []
