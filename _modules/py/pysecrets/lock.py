"""lock.py - the cross-process lock every pysecrets writer takes.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

The Secret Service has no create-if-absent call: create_item(replace=False)
adds a duplicate item and create_item(replace=True) overwrites. A generator that
checks a name absent and then writes it would silently replace a value another
writer stored in between, so set_secret, remove_secret and the generators all hold
this flock across their keyring writes, and a generator holds it across its
existence check as well. It excludes pysecrets writers only; another keyring client
(seahorse, secret-tool) is outside it (CONTRACT.md, Generation).
"""

from __future__ import annotations

import fcntl
import os
import time
from collections.abc import Iterator
from contextlib import contextmanager

from . import paths
from .audit import audit
from .errors import BackendUnavailable

__all__ = ["LOCK_WAIT_SECONDS", "keyring_write_lock"]

LOCK_WAIT_SECONDS = 30.0
_LOCK_POLL_SECONDS = 0.05
_LOCK_MODE = 0o600
_AUDIT_CALLER = "pysecrets:keyring_write_lock"


def _refuse(reason: str, error_type: str, action: str) -> BackendUnavailable:
    audit("write_lock", "*", "error", _AUDIT_CALLER, detail=error_type)
    return BackendUnavailable(
        f"Attempted to take the pysecrets write lock at '{paths.LOCK_PATH}'. "
        f"Blocked by: {reason}. {action}"
    )


@contextmanager
def keyring_write_lock() -> Iterator[None]:
    """Wait up to LOCK_WAIT_SECONDS for the write lock, hold it, release on exit.

    O_NOFOLLOW refuses a symlink planted at the lock path, and a file owned by
    another user is refused. Closing the descriptor releases the flock, including
    when the process dies. An unusable lock, or a wait that expires, raises
    BackendUnavailable, the same failure a missing keyring raises, never a bare OSError.
    """
    try:
        descriptor = os.open(
            paths.LOCK_PATH, os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW, _LOCK_MODE
        )
    except OSError as exc:
        raise _refuse(
            f"{type(exc).__name__} ({exc.strerror})",
            type(exc).__name__,
            "The lock file lives in the user's runtime directory, which logind creates "
            "for a login session: run from a login session (or create the directory "
            "owned by this user), then retry.",
        ) from exc
    try:
        if os.fstat(descriptor).st_uid != os.getuid():
            raise _refuse(
                "the lock file belongs to another user",
                "NotOwnedByUser",
                "Remove that file as its owner or an administrator, then retry.",
            )
        _acquire(descriptor)
        yield
    finally:
        os.close(descriptor)


def _acquire(descriptor: int) -> None:
    """Take the exclusive flock, polling without blocking for at most LOCK_WAIT_SECONDS.

    A writer stuck in a hung keyring call holds the lock; a bounded wait turns that into
    a named refusal instead of every other writer hanging silently behind it.
    """
    deadline = time.monotonic() + LOCK_WAIT_SECONDS
    while True:
        try:
            fcntl.flock(descriptor, fcntl.LOCK_EX | fcntl.LOCK_NB)
            return
        except BlockingIOError:
            if time.monotonic() >= deadline:
                raise _refuse(
                    f"another pysecrets writer held the lock for more than "
                    f"{LOCK_WAIT_SECONDS:g} seconds",
                    "LockWaitExpired",
                    "Find the other running pysecrets process (it may be stuck in a hung "
                    "keyring call), stop it, then retry.",
                ) from None
            time.sleep(_LOCK_POLL_SECONDS)
