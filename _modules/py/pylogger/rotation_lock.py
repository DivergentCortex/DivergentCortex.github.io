"""Stable sidecar locking for cooperating writers of one log template."""

import os
from collections.abc import Iterator
from contextlib import contextmanager

_WINDOWS = os.name == "nt"


@contextmanager
def rotation_lock(path: str) -> Iterator[None]:
    """Never unlink the sidecar: all writers must lock the same file."""
    with open(path, "a+b") as lock_file:
        if _WINDOWS:
            import msvcrt

            lock_file.seek(0)
            msvcrt.locking(lock_file.fileno(), msvcrt.LK_LOCK, 1)
            try:
                yield
            finally:
                lock_file.seek(0)
                msvcrt.locking(lock_file.fileno(), msvcrt.LK_UNLCK, 1)
        else:
            import fcntl

            fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
            try:
                yield
            finally:
                fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)
