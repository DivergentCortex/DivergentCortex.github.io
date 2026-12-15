"""base.py - the credential backend contract.

A Protocol, no implementation. backends/ never imports credentials.py.
list() returns metadata only, never a value: enforced here at the contract
level so no backend can leak a value through the listing path.
"""
from __future__ import annotations

from typing import Protocol, runtime_checkable

__all__ = ["SecretBackend"]


@runtime_checkable
class SecretBackend(Protocol):
    name: str

    def available(self) -> bool: ...

    def get(self, name: str) -> bytes: ...

    def set(self, name: str, value: bytes, metadata: dict) -> None: ...

    def list(self) -> list[dict]: ...

    def attributes(self, name: str) -> dict[str, str] | None: ...

    def remove(self, name: str) -> None: ...
