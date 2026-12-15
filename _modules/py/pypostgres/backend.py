"""Explicit driver seam for the PostgreSQL adapter."""
from __future__ import annotations

from collections.abc import Sequence
from contextlib import AbstractContextManager
from typing import Protocol

from .statements import Params


class Cursor(Protocol):
    # Read-only members: the adapter exposes the driver's values as properties, and
    # nothing in pypostgres assigns them. A plain attribute still satisfies them.
    @property
    def description(self) -> Sequence[Sequence[object]] | None: ...

    @property
    def rowcount(self) -> int: ...

    @property
    def statusmessage(self) -> str | None: ...

    def bind(self, sql: str, params: Params) -> str: ...

    def execute(self, sql: str, params: Params) -> object: ...

    def fetchmany(self, size: int) -> Sequence[Sequence[object]]: ...


class Backend(Protocol):
    def transaction(self, *, read_only: bool, snapshot: bool) -> AbstractContextManager[Cursor]: ...

    def close(self) -> None: ...
