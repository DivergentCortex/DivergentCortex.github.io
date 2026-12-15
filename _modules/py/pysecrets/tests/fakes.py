"""fakes.py - in-memory SecretBackend fake for unit tests.

Not a test file itself (no test_ prefix). Shared by test_retrieval.py,
test_failure_modes.py, test_handle_redaction.py, and test_audit_no_leak.py,
which import it from the test directory supplied by the test runner.
"""
from __future__ import annotations

from pysecrets.errors import BackendUnavailable, CollectionLocked, CredentialNotFound


class FakeBackend:
    """Implements the SecretBackend protocol entirely in memory."""

    name = "fake"

    def __init__(self) -> None:
        self._store: dict[str, tuple[bytes, dict]] = {}
        self.locked = False
        self.unreachable = False

    def available(self) -> bool:
        return not self.unreachable

    def get(self, name: str) -> bytes:
        self._check_reachable()
        self._check_locked()
        if name not in self._store:
            raise CredentialNotFound(f"No credential named '{name}' exists.")
        return self._store[name][0]

    def set(self, name: str, value: bytes, metadata: dict) -> None:
        self._check_reachable()
        self._check_locked()
        self._store[name] = (value, dict(metadata))

    def list(self) -> list[dict]:
        self._check_reachable()
        return [{"name": n, **meta} for n, (_, meta) in self._store.items()]

    def attributes(self, name: str) -> dict[str, str] | None:
        self._check_reachable()
        if name not in self._store:
            return None
        return {**self._store[name][1], "application": "cortex-fleet", "name": name}

    def remove(self, name: str) -> None:
        self._check_reachable()
        self._check_locked()
        if name not in self._store:
            raise CredentialNotFound(f"No credential named '{name}' exists.")
        del self._store[name]

    def _check_reachable(self) -> None:
        if self.unreachable:
            raise BackendUnavailable("Fake backend marked unreachable for this test.")

    def _check_locked(self) -> None:
        if self.locked:
            raise CollectionLocked("Fake backend marked locked for this test.")
