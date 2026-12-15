"""Exclusive, bounded SQLite connection leases over owner-supplied paths."""
from __future__ import annotations

import os
import sqlite3
import time
from collections.abc import Iterator
from contextlib import contextmanager
from threading import Condition
from urllib.parse import quote

from pylogger import log, log_error
from pypaths import resolve_path

from .backend import Cursor
from .errors import (
    DatabaseConnectError,
    StatementTimeout,
    classify_error,
)
from .settings import SQLiteSettings
from .statements import Params

_MILLISECONDS_PER_SECOND = 1000
_PROGRESS_INSTRUCTIONS = 1000


class SQLiteCursor:
    """The sqlite3 cursor narrowed to the backend Cursor seam."""

    def __init__(self, cursor: sqlite3.Cursor) -> None:
        self._cursor = cursor

    @property
    def description(self) -> tuple[tuple[object, ...], ...] | None:
        return self._cursor.description

    @property
    def rowcount(self) -> int:
        return self._cursor.rowcount

    def execute(self, sql: str, params: Params) -> None:
        self._cursor.execute(sql, params)

    def fetchmany(self, size: int) -> list[tuple[object, ...]]:
        return self._cursor.fetchmany(size)


class SQLiteBackend:
    def __init__(
        self, path: str, settings: SQLiteSettings, *, read_only: bool, create: bool = False,
    ) -> None:
        self._settings = settings
        self._read_only = read_only
        self._closed = False
        self._condition = Condition()
        self._connections: set[sqlite3.Connection] = set()
        self._idle: list[sqlite3.Connection] = []
        self._file = os.path.basename(path)
        log(f"Opening SQLite connections (file={self._file}; read_only={read_only}; create={create})", "debug")
        try:
            if read_only and create:
                raise DatabaseConnectError()
            mode = "ro" if read_only else ("rwc" if create else "rw")
            self._uri = f"file:{quote(resolve_path(path), safe='/:')}?mode={mode}"
            for _ in range(settings.pool_max if settings.pool_min else 1):
                connection = self._connect()
                if settings.pool_min == 0:
                    connection.close()
                    self._connections.remove(connection)
                else:
                    self._idle.append(connection)
        except Exception as error:  # noqa: BLE001 - sanitize every connection-setup failure
            log_error(error, context={"operation": "sqlite_connect"})
            for connection in self._connections:
                connection.close()
            self._connections.clear()
            self._idle.clear()
            log(
                f"SQLite connection creation failed (file={self._file}; read_only={read_only}; "
                f"create={create}; error_type={type(error).__name__})",
                "error",
            )
            raise DatabaseConnectError() from None
        log(
            f"SQLite connections opened (file={self._file}; mode={mode}; pool_min={settings.pool_min}; "
            f"pool_max={settings.pool_max})",
            "info",
        )

    def _connect(self) -> sqlite3.Connection:
        log("Creating SQLite connection", "debug")
        try:
            connection = sqlite3.connect(
                self._uri, uri=True, isolation_level=None, check_same_thread=False,
                timeout=self._settings.sqlite_busy_ms / _MILLISECONDS_PER_SECOND,
            )
        except Exception as error:  # noqa: BLE001 - sanitize driver setup failures
            log_error(error, context={"operation": "sqlite_connect"})
            raise DatabaseConnectError() from None
        self._connections.add(connection)
        log("SQLite connection created", "debug")
        return connection

    @contextmanager
    def transaction(self, *, read_only: bool) -> Iterator[Cursor]:
        with self._condition:
            ready = self._condition.wait_for(
                lambda: self._closed or bool(self._idle) or len(self._connections) < self._settings.pool_max,
                timeout=self._settings.pool_timeout_seconds,
            )
            if self._closed:
                raise DatabaseConnectError()
            if not ready:
                raise StatementTimeout()
            connection = self._idle.pop() if self._idle else self._connect()
        deadline = time.monotonic() + self._settings.statement_timeout_ms / _MILLISECONDS_PER_SECOND
        cursor: sqlite3.Cursor | None = None
        reader = self._read_only or read_only
        try:
            connection.execute(f"PRAGMA query_only={'ON' if reader else 'OFF'}")
            busy_ms = min(self._settings.sqlite_busy_ms, self._settings.statement_timeout_ms)
            connection.execute(f"PRAGMA busy_timeout={busy_ms}")
            connection.set_progress_handler(lambda: int(time.monotonic() >= deadline), _PROGRESS_INSTRUCTIONS)
            # A reader's deferred BEGIN pins every statement of the scope to its first read snapshot.
            # A writer takes the write lock up front: a deferred BEGIN that reads and then writes fails
            # at once with SQLITE_BUSY when another connection committed in between, without waiting
            # for busy_timeout, while BEGIN IMMEDIATE waits for the lock within the bound.
            connection.execute("BEGIN" if reader else "BEGIN IMMEDIATE")
            cursor = connection.cursor()
            yield SQLiteCursor(cursor)
            connection.commit()
        except BaseException as error:
            try:
                connection.rollback()
            except sqlite3.Error as cleanup_error:
                log_error(cleanup_error, context={"operation": "sqlite_rollback"})
                # A lease whose rollback failed must never be reused.
                with self._condition:
                    self._closed = True
                    self._condition.notify_all()
                log(
                    f"SQLite backend closed to new leases after a failed rollback (file={self._file}; "
                    f"error_type={type(cleanup_error).__name__})",
                    "error",
                )
            if isinstance(error, sqlite3.Error):
                log_error(error, context={"operation": "sqlite_transaction"})
                raise classify_error(error) from None
            raise
        finally:
            try:
                if cursor is not None:
                    cursor.close()
                connection.set_progress_handler(None, 0)
            finally:
                with self._condition:
                    if self._closed or self._settings.pool_min == 0:
                        connection.close()
                        self._connections.remove(connection)
                    else:
                        self._idle.append(connection)
                    self._condition.notify_all()

    def close(self) -> None:
        log(f"Closing SQLite connections (file={self._file})", "debug")
        with self._condition:
            self._closed = True
            for connection in self._idle:
                connection.close()
                self._connections.remove(connection)
            self._idle.clear()
            self._condition.notify_all()
            if not self._condition.wait_for(
                lambda: not self._connections, timeout=self._settings.pool_timeout_seconds,
            ):
                raise StatementTimeout()
        log(f"SQLite connections closed (file={self._file})", "info")
