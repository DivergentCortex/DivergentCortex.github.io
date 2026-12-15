"""Instrumented SQLite query operations over the explicit driver transaction seam."""
from __future__ import annotations

import time
from collections.abc import Iterator, Mapping, Sequence
from contextlib import contextmanager
from dataclasses import dataclass, field
from types import TracebackType
from typing import Self

from pylogger import log, log_error
from pyvalidate import in_range, normalize_string, required, to_bool, to_int

from .backend import Backend
from .errors import (
    DatabaseConnectError,
    DatabaseError,
    InvalidStatement,
    ReadOnlyViolation,
    RowLimitExceeded,
)
from .rows import read_rows
from .settings import SQLiteSettings
from .statements import page_metadata, source_statement
from .transaction import TransactionCursor
from .types import Page

_MILLISECONDS_PER_SECOND = 1000
_DURATION_DECIMALS = 3
_OVERFLOW_PROBE_ROWS = 1
_METADATA_ROW_PROBE = 2
_SINGLE_METADATA_ROW = 1
_MIN_ROW_LIMIT = 1
_METADATA_FIELDS = frozenset(("returned", "available", "complete"))
_UNAVAILABLE_NAME = "unavailable"


def _duration_ms(started: float) -> float:
    return round((time.monotonic() - started) * _MILLISECONDS_PER_SECOND, _DURATION_DECIMALS)


@dataclass
class Database:
    backend: Backend
    settings: SQLiteSettings
    read_only: bool = True
    name: str = "default"
    _closed: bool = field(default=False, init=False)

    def query(
        self, statement_name: str, sql: str,
        params: Sequence[object] | Mapping[str, object] = (),
    ) -> list[dict[str, object]]:
        started = time.monotonic()
        name = _UNAVAILABLE_NAME
        try:
            if self._closed:
                raise DatabaseConnectError()
            name = normalize_string(required(statement_name))
            source = source_statement(sql, params)
            log(f"Database query started; name={name}; params={len(source.params)}", "debug")
            bound = self.settings.max_rows + _OVERFLOW_PROBE_ROWS
            with self.backend.transaction(read_only=True) as cursor:
                cursor.execute(source.sql, source.params)
                rows = read_rows(cursor, bound)
                if len(rows) > self.settings.max_rows:
                    raise RowLimitExceeded()
        except Exception as error:
            log(
                f"Database query failed (database={self.name}); name={name}; duration_ms={_duration_ms(started)}; "
                f"error_type={type(error).__name__}",
                "error",
            )
            log_error(error, context={"operation": "query"})
            if isinstance(error, DatabaseError):
                raise
            raise DatabaseError() from None
        duration_ms = _duration_ms(started)
        log(f"Database query completed; name={name}; rows={len(rows)}; duration_ms={duration_ms}", "debug")
        return rows

    def query_page(
        self, statement_name: str, sql: str,
        params: Sequence[object] | Mapping[str, object] = (), *, limit: int | None = None,
    ) -> Page:
        started = time.monotonic()
        name = _UNAVAILABLE_NAME
        requested_limit = limit
        try:
            if self._closed:
                raise DatabaseConnectError()
            name = normalize_string(required(statement_name))
            source = source_statement(sql, params)
            try:
                bound = to_int(limit if limit is not None else min(self.settings.page_limit, self.settings.max_rows))
                in_range(bound, minimum=_MIN_ROW_LIMIT, maximum=self.settings.max_rows)
            except (TypeError, ValueError):
                raise InvalidStatement() from None
            metadata_statement = page_metadata(source, bound)
            log(f"Database page started; name={name}; params={len(source.params)}", "debug")
            with self.backend.transaction(read_only=True) as cursor:
                cursor.execute(metadata_statement.sql, metadata_statement.params)
                metadata_rows = read_rows(cursor, _METADATA_ROW_PROBE)
                if len(metadata_rows) != _SINGLE_METADATA_ROW or set(metadata_rows[0]) != _METADATA_FIELDS:
                    raise DatabaseError()
                metadata = metadata_rows[0]
                returned = to_int(metadata["returned"])
                available = to_int(metadata["available"])
                in_range(returned, minimum=0, maximum=bound)
                in_range(available, minimum=returned)
                cursor.execute(source.sql, source.params)
                rows = read_rows(cursor, bound)
                if returned != len(rows):
                    raise DatabaseError()
                complete = to_bool(metadata["complete"])
                if complete != (returned == available):
                    raise DatabaseError()
                page = Page(rows, returned, available, complete)
        except Exception as error:
            limit_text = "default" if requested_limit is None else str(requested_limit)
            log(
                f"Database page failed (database={self.name}); name={name}; limit={limit_text}; "
                f"duration_ms={_duration_ms(started)}; error_type={type(error).__name__}",
                "error",
            )
            log_error(error, context={"operation": "query_page"})
            if isinstance(error, DatabaseError):
                raise
            raise DatabaseError() from None
        duration_ms = _duration_ms(started)
        log(f"Database page completed; name={name}; rows={page.returned}; duration_ms={duration_ms}", "debug")
        return page

    def execute(
        self, statement_name: str, sql: str,
        params: Sequence[object] | Mapping[str, object] = (),
    ) -> int:
        started = time.monotonic()
        name = _UNAVAILABLE_NAME
        try:
            if self._closed:
                raise DatabaseConnectError()
            if self.read_only:
                raise ReadOnlyViolation()
            name = normalize_string(required(statement_name))
            statement = source_statement(sql, params)
            log(f"Database write started; name={name}; params={len(statement.params)}", "debug")
            with self.backend.transaction(read_only=False) as cursor:
                cursor.execute(statement.sql, statement.params)
                rowcount = cursor.rowcount
        except Exception as error:
            log(
                f"Database write failed (database={self.name}); name={name}; duration_ms={_duration_ms(started)}; "
                f"error_type={type(error).__name__}",
                "error",
            )
            log_error(error, context={"operation": "execute"})
            if isinstance(error, DatabaseError):
                raise
            raise DatabaseError() from None
        duration_ms = _duration_ms(started)
        log(
            f"Database write completed (database={self.name}); name={name}; rows={rowcount}; "
            f"duration_ms={duration_ms}",
            "info",
        )
        return rowcount

    @contextmanager
    def transaction(self, statement_name: str, *, read_only: bool = False) -> Iterator[TransactionCursor]:
        started = time.monotonic()
        name = _UNAVAILABLE_NAME
        try:
            if self._closed:
                raise DatabaseConnectError()
            if self.read_only and not read_only:
                raise ReadOnlyViolation()
            name = normalize_string(required(statement_name))
            log(f"Database transaction started; name={name}", "debug")
            with self.backend.transaction(read_only=read_only) as cursor:
                scoped = TransactionCursor(cursor, self.settings.max_rows)
                try:
                    yield scoped
                    scoped.finish()
                finally:
                    scoped.invalidate()
        except Exception as error:
            log(
                f"Database transaction failed (database={self.name}); name={name}; "
                f"duration_ms={_duration_ms(started)}; "
                f"error_type={type(error).__name__}",
                "error",
            )
            log_error(error, context={"operation": "transaction"})
            if isinstance(error, DatabaseError):
                raise
            raise DatabaseError() from None
        duration_ms = _duration_ms(started)
        log(
            f"Database transaction committed (database={self.name}); name={name}; duration_ms={duration_ms}",
            "info",
        )

    def close(self) -> None:
        if self._closed:
            return
        log(f"Closing database backend (database={self.name})", "info")
        try:
            self.backend.close()
        except Exception as error:
            log_error(error, context={"operation": "close"})
            log(
                f"Database backend close failed (database={self.name}; error_type={type(error).__name__})",
                "error",
            )
            if isinstance(error, DatabaseError):
                raise
            raise DatabaseError() from None
        self._closed = True
        log(f"Database backend closed (database={self.name})", "info")

    def __enter__(self) -> Self:
        if self._closed:
            raise DatabaseConnectError()
        return self

    def __exit__(
        self, exc_type: type[BaseException] | None, exc: BaseException | None,
        traceback: TracebackType | None,
    ) -> None:
        try:
            self.close()
        except DatabaseError:
            if exc is None:
                raise
            # close() recorded the cleanup failure; preserve the original error.
