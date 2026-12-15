"""Driver-free cursor and transaction fixtures, never a database implementation."""
from __future__ import annotations

from collections.abc import Iterator, Sequence
from contextlib import contextmanager
from dataclasses import dataclass, field

from pydb.statements import Dialect, Params

Response = tuple[Sequence[str], Sequence[Sequence[object]]]


@dataclass
class CursorFake:
    responses: list[Response] = field(default_factory=list)
    description: Sequence[Sequence[object]] | None = None
    rowcount: int = 0
    failure: Exception | None = None
    calls: list[tuple[str, Params]] = field(default_factory=list)
    rows: list[Sequence[object]] = field(default_factory=list)

    statusmessage: str | None = None
    bound_sql: str = "SELECT driver_bound_value"
    bindings: list[tuple[str, Params]] = field(default_factory=list)

    def bind(self, sql: str, params: Params) -> str:
        self.bindings.append((sql, params))
        if self.failure is not None:
            raise self.failure
        return self.bound_sql

    def execute(self, sql: str, params: Params) -> None:
        self.calls.append((sql, params))
        if self.failure is not None:
            raise self.failure
        if self.responses:
            names, rows = self.responses.pop(0)
            self.description = [(name,) for name in names]
            self.rows = list(rows)

    def fetchmany(self, size: int) -> Sequence[Sequence[object]]:
        result = self.rows[:size]
        self.rows = self.rows[size:]
        return result


@dataclass
class BackendFake:
    cursor: CursorFake
    dialect: Dialect = Dialect.POSTGRES
    events: list[object] = field(default_factory=list)
    close_failure: Exception | None = None

    @contextmanager
    def transaction(self, *, read_only: bool, snapshot: bool) -> Iterator[CursorFake]:
        self.events.append(("borrow", read_only, snapshot))
        try:
            yield self.cursor
        except BaseException:
            self.events.append("rollback")
            raise
        else:
            self.events.append("commit")
        finally:
            self.events.append("release")

    def close(self) -> None:
        self.events.append("close")
        if self.close_failure is not None:
            raise self.close_failure
