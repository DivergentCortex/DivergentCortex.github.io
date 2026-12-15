"""Canonical synchronous database API; drivers load only at initialization."""
from .database import Database
from .errors import (
    DatabaseConfigurationError,
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    InvalidStatement,
    ReadOnlyViolation,
    RowLimitExceeded,
    StatementTimeout,
)
from .runtime import close_db, get_db, init_db
from .settings import DatabaseSettings, load_settings
from .transaction import TransactionCursor
from .types import Page

__all__ = [
    "Database", "DatabaseConfigurationError", "DatabaseConnectError", "DatabaseError",
    "DatabaseSettings", "DuplicateColumnError", "InvalidStatement", "Page",
    "ReadOnlyViolation", "RowLimitExceeded", "StatementTimeout", "TransactionCursor",
    "close_db", "get_db", "init_db", "load_settings",
]
