"""Lock lifetime and Windows byte-range API contract checks."""

from __future__ import annotations

import os
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, call, patch

from pypaths import add_module_path

add_module_path("pylogger")
from pylogger.rotation_lock import rotation_lock


class RotationLockTests(unittest.TestCase):
    def test_lock_is_released_after_a_failed_operation(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = str(Path(directory) / "shared.log.lock")
            with self.assertRaisesRegex(RuntimeError, "failed write"), rotation_lock(path):
                raise RuntimeError("failed write")
            inode = os.stat(path).st_ino
            with rotation_lock(path):
                self.assertEqual(os.stat(path).st_ino, inode)

    def test_windows_lock_and_unlock_use_the_same_first_byte(self) -> None:
        positions: list[int] = []
        descriptors: list[int] = []

        def locking(fd: int, mode: int, count: int) -> None:
            positions.append(os.lseek(fd, 0, os.SEEK_CUR))
            descriptors.append(fd)

        api = SimpleNamespace(LK_LOCK=1, LK_UNLCK=0, locking=Mock(side_effect=locking))
        with tempfile.TemporaryDirectory() as directory:
            path = str(Path(directory) / "shared.log.lock")
            with (
                patch("pylogger.rotation_lock._WINDOWS", True),
                patch.dict("sys.modules", {"msvcrt": api}),
                self.assertRaisesRegex(RuntimeError, "failed write"),
                rotation_lock(path),
            ):
                raise RuntimeError("failed write")
            self.assertEqual(positions, [0, 0])
            self.assertEqual(descriptors[0], descriptors[1])
            self.assertEqual(
                api.locking.call_args_list,
                [call(descriptors[0], api.LK_LOCK, 1),
                 call(descriptors[0], api.LK_UNLCK, 1)],
            )
            with self.assertRaises(OSError):
                os.fstat(descriptors[0])

    def test_failed_windows_acquisition_does_not_unlock_or_enter_the_body(self) -> None:
        api = SimpleNamespace(
            LK_LOCK=1, LK_UNLCK=0,
            locking=Mock(side_effect=OSError("lock unavailable")),
        )
        with tempfile.TemporaryDirectory() as directory:
            path = str(Path(directory) / "shared.log.lock")
            with (
                patch("pylogger.rotation_lock._WINDOWS", True),
                patch.dict("sys.modules", {"msvcrt": api}),
                self.assertRaisesRegex(OSError, "lock unavailable"),
                rotation_lock(path),
            ):
                self.fail("Lock failure must not enter the write section")
            api.locking.assert_called_once()
            fd, mode, count = api.locking.call_args.args
            self.assertEqual((mode, count), (api.LK_LOCK, 1))
            with self.assertRaises(OSError):
                os.fstat(fd)


if __name__ == "__main__":
    unittest.main()
