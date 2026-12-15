"""SQLite domain failures use the canonical fleet public error taxonomy."""
from __future__ import annotations

import sqlite3

from pyerrors import CortexError, ErrorCode

# SQLite primary result codes (sqlite3.h). The driver reports an extended code,
# so classify_error masks it to the primary code before comparing.
_SQLITE_PERM = 3
_SQLITE_BUSY = 5
_SQLITE_LOCKED = 6
_SQLITE_READONLY = 8
_SQLITE_INTERRUPT = 9
_SQLITE_AUTH = 23


class DatabaseError(CortexError):
    """Base SQLite failure; raw driver details never become public messages."""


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
    """Map sqlite3 failures before they cross a public cursor boundary."""
    if isinstance(error, DatabaseError):
        return error
    if isinstance(error, sqlite3.Error):
        code = getattr(error, "sqlite_errorcode", 0) & 0xFF
        if code in (_SQLITE_READONLY, _SQLITE_AUTH, _SQLITE_PERM):
            return ReadOnlyViolation()
        if code in (_SQLITE_INTERRUPT, _SQLITE_BUSY, _SQLITE_LOCKED):
            return StatementTimeout()
    return DatabaseError()
