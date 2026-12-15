"""PostgreSQL domain failures use the canonical fleet public error taxonomy."""
from __future__ import annotations

from pyerrors import CortexError, ErrorCode


class DatabaseError(CortexError):
    """Base PostgreSQL failure; raw driver details never become public messages."""

    def __init__(self, *, sqlstate: str | None = None) -> None:
        super().__init__()
        self.sqlstate = sqlstate


class DatabaseConfigurationError(DatabaseError):
    """Runtime settings are invalid."""


class DatabaseConnectError(DatabaseError):
    code = ErrorCode.DEPENDENCY_UNAVAILABLE


class IdentityHostError(DatabaseError, RuntimeError):
    """atomic_write failure that pyidentity's admission boundary catches.

    pyidentity catches RuntimeError, so this dual-derived failure makes a
    database fault return None from auto_register and stop the listener instead
    of escaping admission with a live LISTEN connection.
    """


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
    """Map PostgreSQL driver failures before they cross a public cursor boundary."""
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
    return DatabaseError(sqlstate=state)
