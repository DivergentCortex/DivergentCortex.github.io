"""Explicit driver seam for the SQLite adapter."""
from __future__ import annotations

from collections.abc import Sequence
from contextlib import AbstractContextManager
from typing import Protocol

from .statements import Params


class Cursor(Protocol):
    description: Sequence[Sequence[object]] | None
    rowcount: int

    def execute(self, sql: str, params: Params) -> object: ...

    def fetchmany(self, size: int) -> Sequence[Sequence[object]]: ...


class Backend(Protocol):
    def transaction(self, *, read_only: bool) -> AbstractContextManager[Cursor]: ...

    def close(self) -> None: ...
