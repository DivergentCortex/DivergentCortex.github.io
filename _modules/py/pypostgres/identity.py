"""Canonical connection supply for pyidentity's host interfaces.

pyidentity owns identity policy. This module supplies only the two database
contexts it requires: one transactional connection for admission and one
autocommit connection for LISTEN-based revocation.
"""
# ruff: noqa: BLE001
# Secret, pool and listener cleanup failures must all cross a sanitization boundary.
from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar
from typing import TYPE_CHECKING, Any

from pylogger import log, log_error
from pyvalidate import normalize_string, required

from .credential import require_credential
from .errors import (
    DatabaseConfigurationError,
    DatabaseConnectError,
    DatabaseError,
    IdentityHostError,
    classify_error,
)
from .log_target import LOG_TARGET
from .settings import PostgresSettings, load_settings

if TYPE_CHECKING:
    from psycopg import Connection


class IdentityHost:
    """Dedicated PostgreSQL connection supply for one stored service/purpose name."""

    def __init__(self, secret_name: str, settings: PostgresSettings) -> None:
        self._secret_name = secret_name
        self._settings = settings
        self._pool: Any = None
        # The transaction this host has open in the calling context, for composition:
        # a nested atomic_write joins it, and current_connection() exposes it.
        self._current: ContextVar[Connection[dict[str, Any]] | None] = ContextVar(
            f"pypostgres_identity_transaction_{id(self)}", default=None)
        log(f"Opening identity PostgreSQL pool (secret_name={secret_name}, "
            f"pool_min={settings.pool_min}, pool_max={settings.pool_max})", "info", target=LOG_TARGET)
        require_credential(secret_name)
        try:
            from psycopg.rows import dict_row
            from psycopg_pool import ConnectionPool

            from .postgres import SecretConnection, application_name

            # The pool retains the stored name, never a revealed DSN. Dictionary
            # rows are required because pyidentity addresses result columns by name.
            self._pool = ConnectionPool(
                connection_class=SecretConnection,
                kwargs={
                    "secret_name": secret_name,
                    "application_name": application_name("identity"),
                    "autocommit": True,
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
            log_error(error, context={"operation": "identity_pool"}, target=LOG_TARGET)
            if self._pool is not None:
                self._pool.close(timeout=settings.pool_timeout_seconds)
                self._pool = None
            log(f"Identity PostgreSQL pool creation failed, no identity connections are available "
                f"(secret_name={secret_name}, error_type={type(error).__name__})",
                "error", target=LOG_TARGET)
            raise DatabaseConnectError() from None
        log(f"Identity PostgreSQL pool opened (secret_name={secret_name})", "success", target=LOG_TARGET)

    @contextmanager
    def atomic_write(self) -> Iterator[Connection[dict[str, Any]]]:
        """Yield one live connection inside one transaction pyidentity controls.

        Clean exit commits; an exception rolls back. The connection carries the
        dictionary row factory pyidentity needs for named result columns.
        Failures raise IdentityHostError, a DatabaseError and RuntimeError, so
        pyidentity's admission boundary catches them, records last_refusal,
        stops the listener and returns None.

        Composition: inside an atomic_write of this host in the same context, a
        nested atomic_write joins the open transaction instead of leasing another
        connection. The outermost block alone commits or rolls back, so related
        writes made through separate calls succeed or fail together; an exception
        in a joined block propagates unchanged to the outermost one.
        """
        current = self._current.get()
        if current is not None:
            log("Identity transaction joined", "debug", target=LOG_TARGET)
            yield current
            return
        pool = self._pool
        if pool is None:
            log("Identity transaction lease rejected because the identity pool is closed "
                f"(secret_name={self._secret_name}; reason=pool_closed; action=refuse_admission)",
                "error", target=LOG_TARGET)
            raise IdentityHostError()
        log("Identity transaction lease requested", "debug", target=LOG_TARGET)
        # Imported before the try: the except clauses below name these classes, so a
        # missing driver must surface as its own ImportError, not an UnboundLocalError.
        from psycopg import Error as PsycopgError
        from psycopg_pool import PoolClosed, PoolTimeout

        try:
            with pool.connection(timeout=self._settings.pool_timeout_seconds) as connection:
                with connection.transaction():
                    token = self._current.set(connection)
                    try:
                        yield connection
                    finally:
                        self._current.reset(token)
                log("Identity transaction committed", "debug", target=LOG_TARGET)
        except DatabaseError as error:
            log(
                f"Identity transaction failed (secret_name={self._secret_name}; "
                f"error_type={type(error).__name__}; sqlstate={error.sqlstate}; action=refuse_admission)",
                "error",
                target=LOG_TARGET,
            )
            raise IdentityHostError(sqlstate=error.sqlstate) from None
        except PoolTimeout:
            log("Identity transaction lease rejected because no connection became free in time "
                f"(secret_name={self._secret_name}; reason=pool_timeout; action=refuse_admission)",
                "error", target=LOG_TARGET)
            raise IdentityHostError() from None
        except PoolClosed:
            log("Identity transaction lease rejected because the identity pool closed "
                f"(secret_name={self._secret_name}; reason=pool_closed; action=refuse_admission)",
                "error", target=LOG_TARGET)
            raise IdentityHostError() from None
        except PsycopgError as error:
            log_error(error, context={"operation": "identity_transaction"}, target=LOG_TARGET)
            log(
                f"Identity transaction failed (secret_name={self._secret_name}; "
                f"error_type={type(error).__name__}; "
                f"sqlstate={classify_error(error).sqlstate}; action=refuse_admission)",
                "error",
                target=LOG_TARGET,
            )
            raise IdentityHostError(sqlstate=classify_error(error).sqlstate) from None

    def current_connection(self) -> Connection[dict[str, Any]] | None:
        """The connection of this host's transaction open in the calling context.

        None outside any atomic_write. A host whose nested data-access code must
        take part in an enclosing identity transaction reads it here instead of
        opening its own connection. Contexts are isolated: another thread or task
        never sees this context's transaction.
        """
        return self._current.get()

    @contextmanager
    def connect_fn(self) -> Iterator[Connection[dict[str, Any]]]:
        """Yield one direct autocommit connection for a pyidentity LISTEN thread.

        The listener owns this connection for the connection lifetime, so it is
        never leased from the pool. pyidentity's stop path also closes it to
        interrupt notifies(); a repeated close is safe.
        """
        log(f"Identity listener connection requested (secret_name={self._secret_name})",
            "info", target=LOG_TARGET)
        from psycopg.rows import dict_row

        from .postgres import SecretConnection, application_name

        # The listener connection's rows are dictionaries (row_factory=dict_row), so it
        # is the dict-row specialization of the generic SecretConnection.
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
                log(
                    f"Identity listener connection close failed (secret_name={self._secret_name}; "
                    f"error_type={type(error).__name__})",
                    "warning",
                    target=LOG_TARGET,
                )
            else:
                log(f"Identity listener connection closed (secret_name={self._secret_name})",
                    "info", target=LOG_TARGET)

    def close(self) -> None:
        """Close the identity pool; safe to call once at service shutdown."""
        pool = self._pool
        if pool is None:
            return
        log(f"Closing identity PostgreSQL pool (secret_name={self._secret_name})",
            "info", target=LOG_TARGET)
        try:
            pool.close(timeout=self._settings.pool_timeout_seconds)
        except Exception as error:
            log_error(error, context={"operation": "identity_pool_close"}, target=LOG_TARGET)
            log(f"Identity PostgreSQL pool close failed (secret_name={self._secret_name}; "
                f"error_type={type(error).__name__})", "error", target=LOG_TARGET)
            raise DatabaseConnectError() from None
        self._pool = None
        log(f"Identity PostgreSQL pool closed (secret_name={self._secret_name})",
            "info", target=LOG_TARGET)


def identity_host(
    secret_name: str, *, settings: PostgresSettings | None = None,
) -> IdentityHost:
    """Open the PostgreSQL identity connection supply for one stored name."""
    try:
        name = normalize_string(required(secret_name))
        resolved = settings if settings is not None else load_settings()
    except (TypeError, ValueError) as error:
        log(f"Identity host arguments rejected (error_type={type(error).__name__})",
            "error", target=LOG_TARGET)
        raise DatabaseConfigurationError() from None
    log(f"Identity host opening (secret_name={name})", "info", target=LOG_TARGET)
    host = IdentityHost(name, resolved)
    log(f"Identity host opened (secret_name={name})", "success", target=LOG_TARGET)
    return host
