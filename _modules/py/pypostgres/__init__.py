"""Canonical synchronous PostgreSQL API; the driver loads only at initialization."""
from .connection import ConnectionHost, connection_host
from .database import Database
from .errors import (
    DatabaseConfigurationError,
    DatabaseConnectError,
    DatabaseError,
    DuplicateColumnError,
    IdentityHostError,
    InvalidStatement,
    ReadOnlyViolation,
    RowLimitExceeded,
    StatementTimeout,
)
from .identity import IdentityHost, identity_host
from .runtime import (
    atomic_write,
    close_db,
    close_hosts,
    connect,
    default_connection_host,
    get_conn,
    get_connection_host,
    get_db,
    get_identity_host,
    init_connection,
    init_db,
)
from .settings import PostgresSettings, load_settings
from .transaction import TransactionCursor
from .types import Page

__all__ = [
    "ConnectionHost", "Database", "DatabaseConfigurationError", "DatabaseConnectError",
    "DatabaseError",
    "DuplicateColumnError", "IdentityHost", "IdentityHostError", "InvalidStatement", "Page",
    "PostgresSettings",
    "ReadOnlyViolation", "RowLimitExceeded", "StatementTimeout", "TransactionCursor",
    "atomic_write", "close_db", "close_hosts", "connect", "connection_host",
    "default_connection_host", "get_conn", "get_connection_host", "get_db",
    "get_identity_host", "identity_host", "init_connection", "init_db", "load_settings",
]
