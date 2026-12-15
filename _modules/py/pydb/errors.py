"""Database domain failures use the canonical fleet public error taxonomy."""
from __future__ import annotations

import sqlite3

from pyerrors import CortexError, ErrorCode


class DatabaseError(CortexError):
    """Base database failure; raw driver details never become public messages."""

    def __init__(self, *, sqlstate: str | None = None) -> None:
        super().__init__()
        self.sqlstate = sqlstate


class DatabaseConfigurationError(DatabaseError):
    """Runtime settings are invalid."""


class DatabaseConnectError(DatabaseError):
    code = ErrorCode.DEPENDENCY_UNAVAILABLE


class ReadOnlyViolation(DatabaseError):
    code = ErrorCode.FORBIDDEN


class RowLimitExceeded(DatabaseError):
    code = ErrorCode.RESOURCE_EXHAUSTED


class StatementTimeout(DatabaseError):
    code = ErrorCode.TIMEOUT


class DuplicateColumnError(DatabaseError):
    """A dictionary result would silently lose a duplicated SQL column."""


class InvalidStatement(DatabaseError):
    code = ErrorCode.INVALID_PARAMETER


def classify_error(error: Exception) -> DatabaseError:
    """Map driver failures before they cross a public cursor boundary."""
    if isinstance(error, DatabaseError):
        return error
    state = getattr(error, "sqlstate", None)
    state = state if isinstance(state, str) else None
    if state in ("25006", "42501"):
        return ReadOnlyViolation(sqlstate=state)
    if state == "57014":
        return StatementTimeout(sqlstate=state)
    if state is not None and state.startswith("08"):
        return DatabaseConnectError(sqlstate=state)
    if state in ("42601", "42P02"):
        return InvalidStatement(sqlstate=state)
    if isinstance(error, sqlite3.Error):
        code = getattr(error, "sqlite_errorcode", 0) & 0xFF
        if code in (sqlite3.SQLITE_READONLY, sqlite3.SQLITE_AUTH, sqlite3.SQLITE_PERM):
            return ReadOnlyViolation()
        if code in (sqlite3.SQLITE_INTERRUPT, sqlite3.SQLITE_BUSY, sqlite3.SQLITE_LOCKED):
            return StatementTimeout()
    return DatabaseError(sqlstate=state)
