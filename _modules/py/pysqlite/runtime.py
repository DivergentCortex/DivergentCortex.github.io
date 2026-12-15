"""Process-local SQLite registry, initialized by the service entry point."""
from __future__ import annotations

from threading import RLock

from pylogger import log
from pyvalidate import normalize_string, required, to_bool

from .database import Database
from .errors import DatabaseConfigurationError, DatabaseConnectError
from .settings import load_settings

_DATABASES: dict[str, Database] = {}
_LOCK = RLock()


def init_db(
    path: str, *, read_only: bool = True, name: str = "default", create: bool = False,
) -> Database:
    """Open one SQLite instance per process/name; duplicate initialization fails."""
    log("SQLite initialization requested", "debug")
    try:
        key = normalize_string(required(name))
        database_path = normalize_string(required(path))
        reader = to_bool(read_only)
        create_file = to_bool(create)
        if reader and create_file:
            log(
                f"SQLite initialization rejected; name={key}; reason=read_only_create "
                "(a read-only database cannot create its file)",
                "error",
            )
            raise DatabaseConfigurationError()
        with _LOCK:
            if key in _DATABASES:
                log(f"SQLite initialization rejected; name={key}; reason=duplicate_name", "error")
                raise DatabaseConfigurationError()
            settings = load_settings()
            from .sqlite import SQLiteBackend

            transport = SQLiteBackend(database_path, settings, read_only=reader, create=create_file)
            database = Database(transport, settings, read_only=reader, name=key)
            _DATABASES[key] = database
    except (TypeError, ValueError):
        log("SQLite initialization arguments rejected", "error")
        raise DatabaseConfigurationError() from None
    except ImportError:
        log("SQLite driver dependency unavailable", "error")
        raise DatabaseConnectError() from None
    log(f"SQLite initialized; name={key}; read_only={reader}; create={create_file}", "success")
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
        log(f"SQLite registry entry closed and removed; name={key}", "info")
