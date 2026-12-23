"""PostgreSQL transport with pooled, secret-name-only connection creation."""
# ruff: noqa: BLE001
# Third-party secret and pool failures must all cross the sanitization boundary.
from __future__ import annotations

import asyncio
import os
import sys
from collections.abc import Iterator, Sequence
from contextlib import contextmanager
from typing import Self

import psycopg
from psycopg.abc import AdaptContext
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import AsyncRowFactory, Row, RowFactory
from psycopg_pool import ConnectionPool, PoolClosed, PoolTimeout

from pylogger import log, log_error
from pysecrets import VaultError, get_secret

from .backend import Cursor
from .credential import require_credential
from .errors import (
    DatabaseConnectError,
    DatabaseError,
    StatementTimeout,
    classify_error,
)
from .log_target import LOG_TARGET
from .settings import PostgresSettings
from .statements import Params


def _drop_blank_service() -> None:
    """Remove an empty PGSERVICE from the environment before libpq reads it.

    libpq treats a set-but-empty PGSERVICE as a service name and refuses the connection.
    A client configuration that passes the variable through empty means "no service".
    """
    if "PGSERVICE" in os.environ and not os.environ["PGSERVICE"].strip():
        del os.environ["PGSERVICE"]


def application_name(role: str) -> str:
    """Name this process and the job of one connection, so pg_stat_activity shows its owner.

    A PGAPPNAME the launcher set wins and is returned unchanged, because libpq would
    otherwise be overridden by the keyword. The name is process-name, pid and role
    (pool, identity, listen), cut to PostgreSQL's 63 character limit.
    """
    configured = os.environ.get("PGAPPNAME", "").strip()
    if configured:
        return configured
    try:
        with open("/proc/self/comm", encoding="utf-8") as comm_file:
            process = comm_file.read().strip()
    except OSError:
        process = ""
    process = process or os.path.basename(sys.argv[0]) or "python"
    return f"{process}-{os.getpid()}-{role}"[:63]


class SecretConnection(psycopg.Connection[Row]):
    """Sanitize connect failures before a pool worker can log them.

    Generic over its row type like psycopg.Connection: query pools use
    SecretConnection[tuple[object, ...]], and the identity host's listener uses
    SecretConnection[dict[str, Any]] with row_factory=dict_row.
    """

    @classmethod
    def connect(
        cls,
        conninfo: str = "",
        *,
        autocommit: bool = False,
        prepare_threshold: int | None = 5,
        context: AdaptContext | None = None,
        row_factory: RowFactory[Row] | None = None,
        cursor_factory: type[psycopg.Cursor[Row]] | None = None,
        **kwargs: str | int | None,
    ) -> Self:
        # psycopg's exact signature lets the pool and type checkers substitute this
        # class. secret_name arrives as a connection parameter and is the only
        # accepted source; a caller-supplied conninfo DSN is refused.
        secret_name = kwargs.pop("secret_name", None)
        if not isinstance(secret_name, str) or not secret_name or conninfo:
            log(
                "PostgreSQL connection refused; a stored secret_name is required and "
                f"conninfo must be empty; secret_name_supplied={secret_name is not None}; "
                f"conninfo_supplied={bool(conninfo)}",
                "error",
                target=LOG_TARGET,
            )
            raise ValueError(
                "SecretConnection.connect requires secret_name and accepts no conninfo"
            )
        kwargs.setdefault("application_name", application_name("pool"))
        log(f"Creating PostgreSQL connection; secret_name={secret_name}", "debug", target=LOG_TARGET)
        try:
            _drop_blank_service()
            dsn = get_secret(secret_name).reveal()
            # psycopg lets a keyword replace the same DSN parameter outright, so an
            # options keyword (statement_timeout) would drop the stored DSN's own
            # options (a search_path, for one). Both sets of server options apply.
            requested_options = kwargs.get("options")
            if requested_options:
                stored_options = conninfo_to_dict(dsn).get("options")
                if stored_options:
                    kwargs["options"] = f"{stored_options} {requested_options}"
            connection = super().connect(
                dsn,
                autocommit=autocommit,
                prepare_threshold=prepare_threshold,
                context=context,
                row_factory=row_factory,
                cursor_factory=cursor_factory,
                **kwargs,
            )
        except VaultError as error:
            log(
                f"Database credential resolution failed; secret_name={secret_name}; "
                f"error_type={type(error).__name__}",
                "error",
                target=LOG_TARGET,
            )
            raise
        except Exception as error:
            log_error(error, context={"operation": "postgres_connect"}, target=LOG_TARGET)
            log(
                f"Database connection creation failed; secret_name={secret_name}; "
                # The five-character SQLSTATE is the server's reason (53300 is too many
                # connections) and carries no connection detail; a network failure has none.
                f"error_type={type(error).__name__}; sqlstate={getattr(error, 'sqlstate', None)}",
                "error",
                target=LOG_TARGET,
            )
            raise DatabaseConnectError() from None
        log(f"PostgreSQL connection created; secret_name={secret_name}", "info", target=LOG_TARGET)
        return connection


class AsyncSecretConnection(psycopg.AsyncConnection[Row]):
    """The asynchronous form of SecretConnection, for an event loop's LISTEN connection.

    The same rule applies: a stored secret_name is the only accepted source and a
    caller-supplied conninfo DSN is refused. The secret is revealed on a worker thread,
    because the secrets backend blocks and must not stall the event loop.
    """

    @classmethod
    async def connect(
        cls,
        conninfo: str = "",
        *,
        autocommit: bool = False,
        prepare_threshold: int | None = 5,
        context: AdaptContext | None = None,
        row_factory: AsyncRowFactory[Row] | None = None,
        cursor_factory: type[psycopg.AsyncCursor[Row]] | None = None,
        **kwargs: str | int | None,
    ) -> Self:
        secret_name = kwargs.pop("secret_name", None)
        if not isinstance(secret_name, str) or not secret_name or conninfo:
            log(
                "PostgreSQL async connection refused; a stored secret_name is required and "
                f"conninfo must be empty; secret_name_supplied={secret_name is not None}; "
                f"conninfo_supplied={bool(conninfo)}",
                "error",
                target=LOG_TARGET,
            )
            raise ValueError(
                "AsyncSecretConnection.connect requires secret_name and accepts no conninfo"
            )
        kwargs.setdefault("application_name", application_name("listen"))
        log(f"Creating PostgreSQL async connection; secret_name={secret_name}", "debug",
            target=LOG_TARGET)
        try:
            _drop_blank_service()
            dsn = await asyncio.to_thread(lambda: get_secret(secret_name).reveal())
            connection = await super().connect(
                dsn,
                autocommit=autocommit,
                prepare_threshold=prepare_threshold,
                context=context,
                row_factory=row_factory,
                cursor_factory=cursor_factory,
                **kwargs,
            )
        except VaultError as error:
            log(
                f"Database credential resolution failed; secret_name={secret_name}; "
                f"error_type={type(error).__name__}",
                "error",
                target=LOG_TARGET,
            )
            raise
        except Exception as error:
            log_error(error, context={"operation": "postgres_async_connect"}, target=LOG_TARGET)
            log(
                f"Database async connection creation failed; secret_name={secret_name}; "
                f"error_type={type(error).__name__}; sqlstate={getattr(error, 'sqlstate', None)}",
                "error",
                target=LOG_TARGET,
            )
            raise DatabaseConnectError() from None
        log(f"PostgreSQL async connection created; secret_name={secret_name}", "info",
            target=LOG_TARGET)
        return connection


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
    def __init__(self, secret_name: str, settings: PostgresSettings, *, read_only: bool) -> None:
        self._read_only = read_only
        self._settings = settings
        self._pool: ConnectionPool[SecretConnection[tuple[object, ...]]] | None = None
        log(f"Opening PostgreSQL pool (secret_name={secret_name}, read_only={read_only}, "
            f"pool_min={settings.pool_min}, pool_max={settings.pool_max})", "info", target=LOG_TARGET)
        require_credential(secret_name)
        try:
            # The pool retains a name, not a materialized DSN. Its workers can
            # only see sanitized exceptions from SecretConnection.connect().
            self._pool = ConnectionPool(
                connection_class=SecretConnection,
                kwargs={
                    "secret_name": secret_name, "autocommit": True,
                    "application_name": application_name("pool"),
                    "options": f"-c statement_timeout={settings.statement_timeout_ms}",
                },
                min_size=settings.pool_min, max_size=settings.pool_max,
                max_idle=settings.pool_max_idle_seconds,
                timeout=settings.pool_timeout_seconds, open=False,
                reconnect_timeout=settings.pool_timeout_seconds,
            )
            self._pool.open(wait=True, timeout=settings.pool_timeout_seconds)
        except Exception as error:
            log_error(error, context={"operation": "postgres_pool"}, target=LOG_TARGET)
            if self._pool is not None:
                self._pool.close(timeout=settings.pool_timeout_seconds)
            log(f"PostgreSQL pool creation failed, the database is unreachable "
                f"(secret_name={secret_name}, error_type={type(error).__name__})",
                "error", target=LOG_TARGET)
            raise DatabaseConnectError() from None
        log(f"PostgreSQL pool opened (secret_name={secret_name})", "success", target=LOG_TARGET)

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
            log_error(error, context={"operation": "postgres_transaction"}, target=LOG_TARGET)
            raise classify_error(error) from None

    def close(self) -> None:
        if self._pool is not None:
            log("Closing PostgreSQL pool", "info", target=LOG_TARGET)
            self._pool.close(timeout=self._settings.pool_timeout_seconds)
            self._pool = None
            log("PostgreSQL pool closed", "info", target=LOG_TARGET)
