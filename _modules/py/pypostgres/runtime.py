"""Process-local PostgreSQL registry.

init_db/get_db/close_db hold named general Database instances. get_connection_host and
get_identity_host hold one pooled host per stored credential name, opened on first use,
so a consumer imports and calls them instead of keeping its own host cache.
init_connection names the process's default connection once; get_conn, atomic_write and
connect then serve it to any caller without host plumbing.
"""
from __future__ import annotations

import atexit
import re
import sys
from collections.abc import Iterator
from contextlib import contextmanager
from threading import RLock
from typing import TYPE_CHECKING, Any

from pyconfig import get_raw_env
from pylogger import log
from pysecrets import get_secret
from pyvalidate import normalize_string, required, to_bool

from .connection import ConnectionHost, connection_host
from .database import Database
from .errors import DatabaseConfigurationError, DatabaseConnectError
from .identity import IdentityHost, identity_host
from .log_target import LOG_TARGET
from .settings import PostgresSettings, load_settings, validate_settings

if TYPE_CHECKING:
    from psycopg import Connection

_DATABASES: dict[str, Database] = {}
_CONNECTION_HOSTS: dict[str, ConnectionHost] = {}
_IDENTITY_HOSTS: dict[str, IdentityHost] = {}
_LOCK = RLock()
_TEST_SCHEMA = re.compile(r"test_[A-Za-z0-9_]+")


def _require_test_scope(secret_name: str) -> None:
    """Under pytest, refuse a stored credential that is not scoped to a scratch schema.

    A test grants database access by storing the credential with test_schema metadata
    naming a test_* schema. Without it the request refuses here, before any connection,
    rather than reach the operational database through the real store.
    """
    if "pytest" not in sys.modules and not get_raw_env("PYTEST_CURRENT_TEST"):
        return
    schema = get_secret(secret_name).metadata.get("test_schema")
    if not isinstance(schema, str) or not _TEST_SCHEMA.fullmatch(schema):
        log(f"Connection host refused, the stored credential is not scoped to a test schema "
            f"(secret_name={secret_name}, reason=unscoped_test_credential)", "error", target=LOG_TARGET)
        raise DatabaseConfigurationError()


def get_connection_host(secret_name: str, *,
                        settings: PostgresSettings | None = None) -> ConnectionHost:
    """The process's general connection host for one stored name, opened on first use.

    settings apply when the host is first opened; later calls return that same host.
    """
    key = normalize_string(required(secret_name))
    _require_test_scope(key)
    with _LOCK:
        host = _CONNECTION_HOSTS.get(key)
        if host is None:
            host = connection_host(key, settings=settings)
            _CONNECTION_HOSTS[key] = host
        return host


def get_identity_host(secret_name: str, *,
                      settings: PostgresSettings | None = None) -> IdentityHost:
    """The process's identity host for one stored name, opened on first use."""
    key = normalize_string(required(secret_name))
    _require_test_scope(key)
    with _LOCK:
        host = _IDENTITY_HOSTS.get(key)
        if host is None:
            host = identity_host(key, settings=settings)
            _IDENTITY_HOSTS[key] = host
        return host


_DEFAULT: tuple[str, PostgresSettings | None] | None = None


def init_connection(secret_name: str, *, settings: PostgresSettings | None = None) -> None:
    """Name the process's default connection: its stored credential and pool settings.

    Opens nothing. A service calls it once at startup; afterwards any code in the
    process imports get_conn, atomic_write or connect and calls them directly. Calling
    it again with the same name is a no-op; a different name replaces the default.

    It writes no log record: hosts call it while their modules import, before their own
    init_log, and a record on an unopened target would fail the import. The host's
    first connection logs as usual.
    """
    global _DEFAULT
    key = normalize_string(required(secret_name))
    with _LOCK:
        if _DEFAULT is not None and _DEFAULT[0] == key:
            return
        _DEFAULT = (key, settings)


def default_connection_host() -> ConnectionHost:
    """The default connection's host, opened on first use."""
    with _LOCK:
        default = _DEFAULT
    if default is None:
        log("Default connection requested before init_connection named a stored credential",
            "error", target=LOG_TARGET)
        raise DatabaseConfigurationError()
    return get_connection_host(default[0], settings=default[1])


@contextmanager
def get_conn() -> Iterator[Connection[dict[str, Any]]]:
    """One transactional dict-row connection from the default host.

    Inside an open atomic_write it is that transaction's connection; otherwise a
    leased one that commits on a clean exit and rolls back on an exception.
    """
    with default_connection_host().connection() as conn:
        yield conn


@contextmanager
def atomic_write() -> Iterator[Connection[dict[str, Any]]]:
    """One connection that nested get_conn and atomic_write calls in this context
    share; the outermost block alone commits or rolls back."""
    with default_connection_host().atomic_write() as conn:
        yield conn


@contextmanager
def connect() -> Iterator[Connection[dict[str, Any]]]:
    """One direct autocommit connection from the default credential, never pooled,
    for LISTEN or session-level work."""
    with default_connection_host().connect_fn() as conn:
        yield conn


def close_hosts() -> None:
    """Close and forget every shared host; the next get_* call opens a new one.

    Service shutdown calls this once. A test harness calls it when the scratch schema
    behind a stored name changes, because pooled connections keep their schema. The
    default connection's name and settings are kept, so it reopens on next use.
    """
    with _LOCK:
        hosts: list[ConnectionHost | IdentityHost] = [
            *_CONNECTION_HOSTS.values(), *_IDENTITY_HOSTS.values()]
        _CONNECTION_HOSTS.clear()
        _IDENTITY_HOSTS.clear()
    for host in hosts:
        host.close()
    if hosts:
        log(f"Shared PostgreSQL hosts closed; count={len(hosts)}", "info", target=LOG_TARGET)


def _close_pools_at_exit() -> None:
    """Close every pool this registry still holds when the interpreter exits.

    A pool left open is closed by its finalizer during interpreter shutdown, which waits
    five seconds for each worker thread that can no longer run: about twenty seconds per
    pool, measured on a process that only ran one query. A service that calls close_hosts()
    or close_db() itself leaves nothing here to do.

    This runs after the consumer's own exit handlers, because it is registered when this
    module is imported, so a handler that still queries finds its pool open. It closes the
    driver pools directly and writes no log record: the consumer may already have closed
    its log, and a refused record must not leave a pool open.
    """
    with _LOCK:
        holders: list[object] = [
            *_CONNECTION_HOSTS.values(), *_IDENTITY_HOSTS.values(),
            *(database.backend for database in _DATABASES.values())]
        _CONNECTION_HOSTS.clear()
        _IDENTITY_HOSTS.clear()
        _DATABASES.clear()
    for holder in holders:
        pool = getattr(holder, "_pool", None)
        if pool is None:
            continue
        try:
            pool.close(timeout=2.0)
        except Exception:  # noqa: BLE001, S110 - exit cleanup; the finalizer remains the fallback
            pass


atexit.register(_close_pools_at_exit)


def init_db(secret_name: str, *, read_only: bool = True, name: str = "default",
            settings: PostgresSettings | None = None) -> Database:
    """Open one PostgreSQL instance per process/name; duplicate initialization fails.

    settings is this instance's pool size, statement timeout, row cap, page limit and idle
    limit, checked against the same bounds as the environment path. Without it the instance
    reads the PYPOSTGRES_* environment variables once, as every instance did before.
    """
    log(f"PostgreSQL initialization requested (name={name}, read_only={read_only})",
        "info", target=LOG_TARGET)
    try:
        key = normalize_string(required(name))
        reader = to_bool(read_only)
        with _LOCK:
            if key in _DATABASES:
                log(f"PostgreSQL initialization rejected, a database named {key} is already open; "
                    f"name={key}; reason=duplicate_name", "error", target=LOG_TARGET)
                raise DatabaseConfigurationError()
            limits = load_settings() if settings is None else validate_settings(settings)
            from .postgres import PostgresBackend

            transport = PostgresBackend(required(secret_name), limits, read_only=reader)
            database = Database(transport, limits, read_only=reader, name=key)
            _DATABASES[key] = database
    except (TypeError, ValueError) as error:
        log(f"PostgreSQL initialization arguments rejected (name={name}, "
            f"error_type={type(error).__name__})", "error", target=LOG_TARGET)
        raise DatabaseConfigurationError() from None
    except ImportError as error:
        log("PostgreSQL driver dependency unavailable, psycopg could not be imported "
            f"(name={name}, error_type={type(error).__name__})", "error", target=LOG_TARGET)
        raise DatabaseConnectError() from None
    log(f"PostgreSQL initialized (name={key}, read_only={reader})", "success", target=LOG_TARGET)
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
