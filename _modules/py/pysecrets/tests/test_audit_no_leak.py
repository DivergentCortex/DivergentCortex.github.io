"""test_audit_no_leak.py - the single most important test in this suite.

Writes a known sentinel value through the full set_secret/reveal path,
exercises every code path that touches it (set, get_secret, reveal, list,
remove, and the failure paths), then greps the entire logs/ tree that
audit.py actually writes to for that sentinel string. Fails if it appears
anywhere.
"""
from __future__ import annotations

import pathlib

from pypaths import add_module_path

add_module_path()
import pysecrets.audit as audit_module
from fakes import FakeBackend
from pysecrets import credentials
from pysecrets.errors import CollectionLocked, CredentialNotFound, InvalidCredentialName

SENTINEL = "sentinel-audit-no-leak-Zx9qLm4vP"
NAME = "test/audit-sentinel"


def _grep_logs_for_sentinel() -> list[str]:
    """Recursively scan every file under audit.py's own log directory."""
    log_dir = pathlib.Path(audit_module._LOG_DIR)
    if not log_dir.is_dir():
        return []
    needle = SENTINEL.encode("utf-8")
    return [str(p) for p in log_dir.rglob("*") if p.is_file() and needle in p.read_bytes()]


def _expect_raises(exc_type: type[BaseException], fn) -> None:
    try:
        fn()
    except exc_type:
        return
    raise AssertionError(f"expected {exc_type.__name__} to be raised")


def test_full_path_never_writes_sentinel_to_logs() -> None:
    backend = FakeBackend()
    credentials._backend_instance = backend
    try:
        # set -> get_secret -> reveal -> list -> remove: every audited code
        # path that could theoretically touch the value.
        credentials.set_secret(NAME, SENTINEL, {"rotated": "2026-08-17"})
        sec = credentials.get_secret(NAME)
        assert sec.reveal() == SENTINEL
        credentials.list_secrets()

        # Also exercise the failure paths with the sentinel in play: a
        # locked-collection error on reveal() (get_secret()'s existence
        # check via list() never touches a value, so it succeeds even
        # locked; only reveal() requires the collection unlocked), a
        # not-found error, and an invalid-name error whose attempted name
        # embeds the sentinel.
        locked_sec = credentials.get_secret(NAME)
        backend.locked = True
        _expect_raises(CollectionLocked, locked_sec.reveal)
        backend.locked = False

        credentials.remove_secret(NAME)
        _expect_raises(CredentialNotFound, lambda: credentials.get_secret(NAME))
        _expect_raises(
            InvalidCredentialName,
            lambda: credentials.get_secret("not a valid name" + SENTINEL),
        )

        hits = _grep_logs_for_sentinel()
        assert hits == [], f"sentinel leaked into log file(s): {hits}"
    finally:
        credentials._backend_instance = None


if __name__ == "__main__":
    test_full_path_never_writes_sentinel_to_logs()
    print("test_audit_no_leak.py passed (1/1)")
