"""Process-local database registry, initialized by the service entry point."""
from __future__ import annotations

from threading import RLock

from pylogger import log
from pyvalidate import normalize_string, required, to_bool

from .backend import Backend
from .database import Database
from .errors import DatabaseConfigurationError, DatabaseConnectError
from .settings import load_settings
from .statements import Dialect

_DATABASES: dict[str, Database] = {}
_LOCK = RLock()


def init_db(
    backend: str | Dialect, *, secret_name: str | None = None, path: str | None = None,
    read_only: bool = True, name: str = "default", create: bool = False,
) -> Database:
    """Open once per name; conflicting initialization fails instead of replacing."""
    log("Database initialization requested", "debug")
    try:
        engine = Dialect(backend)
        key = normalize_string(required(name))
        reader = to_bool(read_only)
        create_file = to_bool(create)
        with _LOCK:
            if key in _DATABASES:
                raise DatabaseConfigurationError()
            settings = load_settings()
            transport: Backend
            if engine is Dialect.POSTGRES:
                if path is not None or create_file:
                    raise DatabaseConfigurationError()
                from .postgres import PostgresBackend
                transport = PostgresBackend(required(secret_name), settings, read_only=reader)
            else:
                if secret_name is not None or (reader and create_file):
                    raise DatabaseConfigurationError()
                from .sqlite import SQLiteBackend
                transport = SQLiteBackend(required(path), settings, read_only=reader, create=create_file)
            database = Database(transport, settings, read_only=reader, name=key)
            _DATABASES[key] = database
    except (TypeError, ValueError):
        log("Database initialization arguments rejected", "error")
        raise DatabaseConfigurationError() from None
    except ImportError:
        log("Database driver dependency unavailable", "error")
        raise DatabaseConnectError() from None
    log("Database initialized", "debug")
    return database


def get_db(name: str = "default") -> Database:
    try:
        key = normalize_string(required(name))
        with _LOCK:
            return _DATABASES[key]
    except (TypeError, ValueError, KeyError):
        raise DatabaseConnectError() from None


def close_db(name: str = "default") -> None:
    key = normalize_string(required(name))
    with _LOCK:
        database = _DATABASES.get(key)
        if database is None:
            return
        database.close()
        del _DATABASES[key]
