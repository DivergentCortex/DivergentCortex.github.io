"""Explicit driver seam shared by PostgreSQL and SQLite adapters."""
from __future__ import annotations

from collections.abc import Sequence
from contextlib import AbstractContextManager
from typing import Protocol

from .statements import Dialect, Params


class Cursor(Protocol):
    description: Sequence[Sequence[object]] | None
    rowcount: int
    statusmessage: str | None

    def bind(self, sql: str, params: Params) -> str: ...

    def execute(self, sql: str, params: Params) -> object: ...

    def fetchmany(self, size: int) -> Sequence[Sequence[object]]: ...


class Backend(Protocol):
    dialect: Dialect

    def transaction(self, *, read_only: bool, snapshot: bool) -> AbstractContextManager[Cursor]: ...

    def close(self) -> None: ...
