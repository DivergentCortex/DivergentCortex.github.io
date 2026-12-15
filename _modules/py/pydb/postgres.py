"""PostgreSQL transport with pooled, secret-name-only connection creation."""
# ruff: noqa: BLE001
# Third-party secret and pool failures must all cross the sanitization boundary.
from __future__ import annotations

from collections.abc import Iterator, Sequence
from contextlib import contextmanager
from typing import Any, Self

import psycopg
from psycopg_pool import ConnectionPool, PoolClosed, PoolTimeout
from pylogger import log, log_error
from pysecrets import get_secret

from .backend import Cursor
from .errors import (
    DatabaseConnectError,
    DatabaseError,
    StatementTimeout,
    classify_error,
)
from .settings import DatabaseSettings
from .statements import Dialect, Params


class SecretConnection(psycopg.Connection[tuple[object, ...]]):
    """Sanitize connect failures before a pool worker can log them."""

    @classmethod
    def connect(cls, conninfo: str = "", *, secret_name: str, **kwargs: Any) -> Self:
        try:
            return super().connect(get_secret(secret_name).reveal(), **kwargs)
        except Exception as error:
            log_error(error, context={"operation": "postgres_connect"})
            log("Database connection creation failed", "error")
            raise DatabaseConnectError() from None


class PostgresCursor:
    def __init__(self, cursor: psycopg.Cursor[tuple[object, ...]]) -> None:
        self._cursor = cursor

    @property
    def description(self) -> Sequence[Sequence[object]] | None:
        return self._cursor.description

    @property
    def rowcount(self) -> int:
        return self._cursor.rowcount

    @property
    def statusmessage(self) -> str | None:
        return self._cursor.statusmessage

    def bind(self, sql: str, params: Params) -> str:
        with psycopg.ClientCursor(self._cursor.connection) as binder:
            return binder.mogrify(sql, params)

    def execute(self, sql: str, params: Params) -> None:
        # Force extended protocol even without values: multiple statements fail.
        self._cursor.execute(sql, params, prepare=True)

    def fetchmany(self, size: int) -> Sequence[Sequence[object]]:
        return self._cursor.fetchmany(size)


class PostgresBackend:
    dialect = Dialect.POSTGRES

    def __init__(self, secret_name: str, settings: DatabaseSettings, *, read_only: bool) -> None:
        self._read_only = read_only
        self._settings = settings
        self._pool: ConnectionPool[SecretConnection] | None = None
        log("Opening PostgreSQL pool", "debug")
        try:
            # The pool retains a name, not a materialized DSN. Its workers can
            # only see sanitized exceptions from SecretConnection.connect().
            self._pool = ConnectionPool(
                connection_class=SecretConnection,
                kwargs={
                    "secret_name": secret_name, "autocommit": True,
                    "options": f"-c statement_timeout={settings.statement_timeout_ms}",
                },
                min_size=settings.pool_min, max_size=settings.pool_max,
                timeout=settings.pool_timeout_seconds, open=False,
                reconnect_timeout=settings.pool_timeout_seconds,
            )
            self._pool.open(wait=True, timeout=settings.pool_timeout_seconds)
        except Exception as error:
            log_error(error, context={"operation": "postgres_pool"})
            if self._pool is not None:
                self._pool.close(timeout=settings.pool_timeout_seconds)
            log("PostgreSQL pool creation failed", "error")
            raise DatabaseConnectError() from None
        log("PostgreSQL pool opened", "debug")

    @contextmanager
    def transaction(self, *, read_only: bool, snapshot: bool) -> Iterator[Cursor]:
        if self._pool is None:
            raise DatabaseConnectError()
        try:
            with self._pool.connection(timeout=self._settings.pool_timeout_seconds) as connection:
                try:
                    connection.read_only = self._read_only or read_only
                    connection.isolation_level = (
                        psycopg.IsolationLevel.REPEATABLE_READ if snapshot
                        else psycopg.IsolationLevel.READ_COMMITTED
                    )
                    with connection.transaction(), connection.cursor() as cursor:
                        yield PostgresCursor(cursor)
                finally:
                    # Close before pool return, including queued waiters: zero
                    # minimum means no physical connection survives its lease.
                    if self._settings.pool_min == 0:
                        connection.close()
        except DatabaseError:
            raise
        except PoolTimeout:
            raise StatementTimeout() from None
        except PoolClosed:
            raise DatabaseConnectError() from None
        except psycopg.Error as error:
            log_error(error, context={"operation": "postgres_transaction"})
            raise classify_error(error) from None

    def close(self) -> None:
        if self._pool is not None:
            log("Closing PostgreSQL pool", "debug")
            self._pool.close(timeout=self._settings.pool_timeout_seconds)
            self._pool = None
            log("PostgreSQL pool closed", "debug")
