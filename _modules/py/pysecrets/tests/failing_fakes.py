"""failing_fakes.py - FakeBackend variants for write-failure and write-timing tests.

Not a test file itself (no test_ prefix). Shared by test_generation.py and
test_write_lock.py.
"""

from __future__ import annotations

import threading
import time
from typing import Any

from fakes import FakeBackend

from pysecrets.errors import BackendUnavailable


class FailingFake(FakeBackend):
    """Raises BackendUnavailable on the nth set call (1-based), then works again."""

    def __init__(self, fail_on_set: int) -> None:
        super().__init__()
        self._fail_on_set = fail_on_set
        self._set_calls = 0

    def set(self, name: str, value: bytes, metadata: dict[str, Any]) -> None:
        self._set_calls += 1
        if self._set_calls == self._fail_on_set:
            raise BackendUnavailable(
                f"Attempted to store credential '{name}'. Blocked by: test."
            )
        super().set(name, value, metadata)


class ListingLimitedFake(FakeBackend):
    """Lists only the name and rotated date, as the Secret Service backend does.

    attributes() still returns every stored attribute, so an attribute hidden from
    list() is visible only through it.
    """

    def list(self) -> list[dict[str, Any]]:
        self._check_reachable()
        return [
            {"name": name, "rotated": meta.get("rotated")}
            for name, (_, meta) in self._store.items()
        ]


class DuplicateListingFake(FakeBackend):
    """Lists every stored entry twice, as a keyring holding two items under one name does."""

    def list(self) -> list[dict[str, Any]]:
        self._check_reachable()
        return [{"name": name, **meta} for name, (_, meta) in self._store.items()] * 2


class SlowFake(FakeBackend):
    """Signals when a write has begun, then holds it open before it lands."""

    def __init__(self) -> None:
        super().__init__()
        self.write_started = threading.Event()

    def set(self, name: str, value: bytes, metadata: dict[str, Any]) -> None:
        self.write_started.set()
        time.sleep(0.2)
        super().set(name, value, metadata)
