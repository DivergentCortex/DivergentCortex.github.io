"""Canonical synchronous SQLite API; only the standard-library driver is used."""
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
from .settings import SQLiteSettings, load_settings
from .transaction import TransactionCursor
from .types import Page

__all__ = [
    "Database", "DatabaseConfigurationError", "DatabaseConnectError", "DatabaseError",
    "DuplicateColumnError", "InvalidStatement", "Page", "ReadOnlyViolation",
    "RowLimitExceeded", "SQLiteSettings", "StatementTimeout", "TransactionCursor",
    "close_db", "get_db", "init_db", "load_settings",
]
