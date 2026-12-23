"""General raw-connection supply for services that own their own SQL.

IdentityHost serves pyidentity alone. This host serves a service's ordinary data
layer: one pool of transactional dictionary-row connections, opened from a
stored service/purpose name, with the same composition rule as IdentityHost.
"""
# ruff: noqa: BLE001
# Secret, pool and listener cleanup failures must all cross a sanitization boundary.
from __future__ import annotations

from collections.abc import AsyncIterator, Iterator
from contextlib import ExitStack, asynccontextmanager, contextmanager
from contextvars import ContextVar
from typing import TYPE_CHECKING, Any

from pylogger import log, log_error
from pyvalidate import normalize_string, required

from .credential import require_credential
from .errors import DatabaseConfigurationError, DatabaseConnectError
from .log_target import LOG_TARGET
from .settings import PostgresSettings, load_settings

if TYPE_CHECKING:
    from psycopg import AsyncConnection, Connection


class ConnectionHost:
    """Pooled transactional connections for one stored service/purpose name.

    connection() leases one connection whose transaction commits on a clean exit
    and rolls back on an exception; the caller may also commit explicitly inside
    the block. atomic_write() does the same and makes nested connection() and
    atomic_write() calls in the same context join its transaction.
    """

    def __init__(self, secret_name: str, settings: PostgresSettings) -> None:
        self._secret_name = secret_name
        self._settings = settings
        self._pool: Any = None
        self._current: ContextVar[Connection[dict[str, Any]] | None] = ContextVar(
            f"pypostgres_connection_transaction_{id(self)}", default=None)
        log(f"Opening PostgreSQL connection pool (secret_name={secret_name}, "
            f"pool_min={settings.pool_min}, pool_max={settings.pool_max})", "info", target=LOG_TARGET)
        require_credential(secret_name)
        try:
            from psycopg.rows import dict_row
            from psycopg_pool import ConnectionPool

            from .postgres import SecretConnection, application_name

            # The pool retains the stored name, never a revealed DSN.
            self._pool = ConnectionPool(
                connection_class=SecretConnection,
                kwargs={
                    "secret_name": secret_name,
                    "application_name": application_name("pool"),
                    "autocommit": False,
                    "row_factory": dict_row,
                    "options": f"-c statement_timeout={settings.statement_timeout_ms}",
                },
                min_size=settings.pool_min,
                max_size=settings.pool_max,
                max_idle=settings.pool_max_idle_seconds,
                timeout=settings.pool_timeout_seconds,
                open=False,
                reconnect_timeout=settings.pool_timeout_seconds,
            )
            self._pool.open(wait=True, timeout=settings.pool_timeout_seconds)
        except Exception as error:
            log_error(error, context={"operation": "connection_pool"}, target=LOG_TARGET)
            if self._pool is not None:
                self._pool.close(timeout=settings.pool_timeout_seconds)
                self._pool = None
            log(f"PostgreSQL connection pool creation failed, the database is unreachable "
                f"(secret_name={secret_name}, error_type={type(error).__name__})",
                "error", target=LOG_TARGET)
            raise DatabaseConnectError() from None
        log(f"PostgreSQL connection pool opened (secret_name={secret_name})", "success",
            target=LOG_TARGET)

    @contextmanager
    def _lease(self) -> Iterator[Connection[dict[str, Any]]]:
        """Lease one pooled connection; only the lease itself is translated.

        Exceptions raised by the caller's block pass through unchanged, after the
        transaction has been rolled back. A returned connection stays in the pool
        for reuse, and the pool closes it after pool_max_idle_seconds without a lease.
        """
        pool = self._pool
        if pool is None:
            log("Connection lease rejected because the connection pool is closed "
                f"(secret_name={self._secret_name}; reason=pool_closed)", "error", target=LOG_TARGET)
            raise DatabaseConnectError()
        from psycopg import Error as PsycopgError
        from psycopg_pool import PoolClosed, PoolTimeout

        with ExitStack() as stack:
            try:
                connection = stack.enter_context(
                    pool.connection(timeout=self._settings.pool_timeout_seconds))
            except PoolTimeout:
                log("Connection lease rejected because no connection became free in time "
                    f"(secret_name={self._secret_name}; reason=pool_timeout)", "error", target=LOG_TARGET)
                raise DatabaseConnectError() from None
            except PoolClosed:
                log("Connection lease rejected because the connection pool closed "
                    f"(secret_name={self._secret_name}; reason=pool_closed)", "error", target=LOG_TARGET)
                raise DatabaseConnectError() from None
            except PsycopgError as error:
                log(f"Connection lease failed (secret_name={self._secret_name}; "
                    f"error_type={type(error).__name__})", "error", target=LOG_TARGET)
                raise DatabaseConnectError() from None
            # pool.connection() exits through the connection's own context: commit on
            # a clean exit, rollback on an exception, then return to the pool.
            yield connection

    @contextmanager
    def connection(self) -> Iterator[Connection[dict[str, Any]]]:
        """Yield the open atomic_write connection, or lease a new transactional one."""
        current = self._current.get()
        if current is not None:
            yield current
            return
        with self._lease() as leased:
            yield leased

    @contextmanager
    def atomic_write(self) -> Iterator[Connection[dict[str, Any]]]:
        """Yield one connection that nested calls in this context share.

        The outermost block alone commits or rolls back. Callers inside it must
        not commit explicitly.
        """
        current = self._current.get()
        if current is not None:
            yield current
            return
        with self._lease() as leased:
            token = self._current.set(leased)
            try:
                yield leased
            finally:
                self._current.reset(token)

    def current_connection(self) -> Connection[dict[str, Any]] | None:
        """The atomic_write connection open in the calling context, or None."""
        return self._current.get()

    @contextmanager
    def connect_fn(self) -> Iterator[Connection[dict[str, Any]]]:
        """Yield one direct autocommit connection, never pooled, for LISTEN."""
        log(f"Listener connection requested (secret_name={self._secret_name})", "info",
            target=LOG_TARGET)
        from psycopg.rows import dict_row

        from .postgres import SecretConnection, application_name

        connection = SecretConnection[dict[str, Any]].connect(
            secret_name=self._secret_name,
            application_name=application_name("listen"),
            autocommit=True,
            row_factory=dict_row,
        )
        try:
            yield connection
        finally:
            try:
                connection.close()
            except Exception as error:
                log(f"Listener connection close failed (secret_name={self._secret_name}; "
                    f"error_type={type(error).__name__})", "warning", target=LOG_TARGET)
            else:
                log(f"Listener connection closed (secret_name={self._secret_name})", "info",
                    target=LOG_TARGET)

    @asynccontextmanager
    async def async_connect_fn(self) -> AsyncIterator[AsyncConnection[dict[str, Any]]]:
        """Yield one direct autocommit asyncio connection, never pooled, for LISTEN."""
        log(f"Async listener connection requested (secret_name={self._secret_name})", "info",
            target=LOG_TARGET)
        from psycopg.rows import dict_row

        from .postgres import AsyncSecretConnection

        connection = await AsyncSecretConnection[dict[str, Any]].connect(
            secret_name=self._secret_name,
            autocommit=True,
            row_factory=dict_row,
        )
        try:
            yield connection
        finally:
            try:
                await connection.close()
            except Exception as error:
                log(f"Async listener connection close failed (secret_name={self._secret_name}; "
                    f"error_type={type(error).__name__})", "warning", target=LOG_TARGET)
            else:
                log(f"Async listener connection closed (secret_name={self._secret_name})", "info",
                    target=LOG_TARGET)

    def close(self) -> None:
        """Close the pool; safe to call once at service shutdown."""
        pool = self._pool
        if pool is None:
            return
        log(f"Closing PostgreSQL connection pool (secret_name={self._secret_name})", "info",
            target=LOG_TARGET)
        try:
            pool.close(timeout=self._settings.pool_timeout_seconds)
        except Exception as error:
            log_error(error, context={"operation": "connection_pool_close"}, target=LOG_TARGET)
            log(f"PostgreSQL connection pool close failed (secret_name={self._secret_name}; "
                f"error_type={type(error).__name__})", "error", target=LOG_TARGET)
            raise DatabaseConnectError() from None
        self._pool = None
        log(f"PostgreSQL connection pool closed (secret_name={self._secret_name})", "info",
            target=LOG_TARGET)


def connection_host(
    secret_name: str, *, settings: PostgresSettings | None = None,
) -> ConnectionHost:
    """Open the general PostgreSQL connection supply for one stored name.

    Pass explicit settings when this host's pool or statement timeout must differ
    from the process-wide PYPOSTGRES_* values that also feed identity_host.
    """
    try:
        name = normalize_string(required(secret_name))
        resolved = settings if settings is not None else load_settings()
    except (TypeError, ValueError) as error:
        log(f"Connection host arguments rejected (error_type={type(error).__name__})", "error",
            target=LOG_TARGET)
        raise DatabaseConfigurationError() from None
    log(f"Connection host opening (secret_name={name})", "info", target=LOG_TARGET)
    host = ConnectionHost(name, resolved)
    log(f"Connection host opened (secret_name={name})", "success", target=LOG_TARGET)
    return host
