"""Byte ceilings, rollover boundaries and recoverable I/O failures."""

from __future__ import annotations

import logging
import tempfile
import time
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from pypaths import add_module_path

add_module_path()
from pydates import coerce_date
from pylogger import close_log, init_log, log
from pylogger.archive import next_rotation_path
from pylogger.logger import (
    _SIZE_LIMIT,
    _dated_path,
    _loggers,
    _RotatingCMTraceHandler,
)


def _archived(directory: str, day: str, name: str) -> bytes:
    """The bytes of one member of a day's log ZIP, day written YYYY-MM-DD."""
    with zipfile.ZipFile(Path(directory) / ".archive" / f".log_archive_{day}.zip") as archive:
        return archive.read(name)


class RotationBoundaryTests(unittest.TestCase):
    def test_exact_limit_rotates_before_the_next_record(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "boundary.log"))
            handler = _loggers["default"].handlers[0]
            record = logging.LogRecord("boundary", 20, "test.py", 1, "", (), None)
            overhead = len((handler.format(record) + "\n").encode("utf-8"))
            record.msg = "x" * (_SIZE_LIMIT - overhead)
            handler.handle(record)
            active = next(Path(directory).glob("*.log"))
            self.assertEqual(active.stat().st_size, _SIZE_LIMIT)
            log("next")
            today = coerce_date(time.time()).date()
            numbered = f"boundary_{today:%Y%m%d}_001.log"
            self.assertEqual(len(_archived(directory, today.isoformat(), numbered)), _SIZE_LIMIT)
            self.assertIn("LOG[next]", active.read_text(encoding="utf-8"))
            close_log()

    def test_utf8_truncation_fits_without_splitting_a_character(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "utf8.log"))
            log("\u20ac" * 200_000)
            active = next(Path(directory).glob("*.log"))
            text = active.read_text(encoding="utf-8")
            self.assertIn("[truncated: entry exceeds 500 KB]", text)
            self.assertIn("\u20ac", text)
            self.assertLessEqual(active.stat().st_size, _SIZE_LIMIT)
            close_log()

    def test_unfittable_metadata_reports_an_error_without_oversized_output(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "metadata.log"))
            handler = _loggers["default"].handlers[0]
            with patch.object(handler, "handleError") as error:
                log("message", context="x" * _SIZE_LIMIT)
            error.assert_called_once()
            active = next(Path(directory).glob("*.log"))
            self.assertEqual(active.stat().st_size, 0)
            log("recovered")
            self.assertIn("LOG[recovered]", active.read_text(encoding="utf-8"))
            close_log()

    def test_two_handlers_roll_over_without_changing_the_previous_day(self) -> None:
        first = coerce_date("2026-10-20 23:59:59")
        second = coerce_date("2026-10-21 00:00:01")
        with tempfile.TemporaryDirectory() as directory:
            template = str(Path(directory) / "daily.log")
            with patch("pylogger.logger.time.time", return_value=first.timestamp()):
                init_log(template, target_name="first")
                init_log(template, target_name="second")
                log("yesterday", target="first")
            old = Path(_dated_path(template, first.date()))
            frozen = old.read_bytes()
            with patch("pylogger.logger.time.time", return_value=second.timestamp()):
                log("today-first", target="first")
                log("today-second", target="second")
            self.assertFalse(old.exists())
            self.assertEqual(_archived(directory, "2026-10-20", old.name), frozen)
            new = Path(_dated_path(template, second.date())).read_text(encoding="utf-8")
            self.assertIn("LOG[today-first]", new)
            self.assertIn("LOG[today-second]", new)
            close_log()

    def test_failed_rename_neither_exceeds_the_ceiling_nor_poison_the_handler(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "recovery.log"))
            log("x" * 511_000)
            active = next(Path(directory).glob("*.log"))
            frozen = active.read_bytes()
            handler = _loggers["default"].handlers[0]
            with (
                patch("pylogger.logger.os.rename", side_effect=PermissionError("denied")),
                patch.object(handler, "handleError") as error,
            ):
                log("y" * 2_000)
            error.assert_called_once()
            self.assertEqual(active.read_bytes(), frozen)
            log("z" * 2_000)
            self.assertIn("z" * 2_000, active.read_text(encoding="utf-8"))
            for file in Path(directory).glob("*.log"):
                self.assertLessEqual(file.stat().st_size, _SIZE_LIMIT)
            close_log()

    def test_a_missing_active_file_is_recreated_on_the_next_emit(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "missing.log"))
            active = next(Path(directory).glob("*.log"))
            active.unlink()
            log("recreated")
            self.assertIn("LOG[recreated]", active.read_text(encoding="utf-8"))
            close_log()

    def test_sequence_discovery_preserves_four_digit_slots_and_literal_brackets(self) -> None:
        stamp = coerce_date("2026-10-22").date()
        with tempfile.TemporaryDirectory() as directory:
            template = str(Path(directory) / "shared[copy].log")
            prefix = Path(directory) / "shared[copy]_20261022_"
            for suffix in ("999.log", "1000.log", "1001junk.log"):
                Path(f"{prefix}{suffix}").write_text(suffix, encoding="utf-8")
            expected_next = f"{prefix}1001.log"
            self.assertEqual(next_rotation_path(template, stamp), expected_next)
            with patch("pylogger.logger.time.time", return_value=coerce_date(stamp).timestamp()):
                handler = _RotatingCMTraceHandler(template)
                handler.setFormatter(logging.Formatter("%(message)s"))
                record = logging.LogRecord("boundary", 20, "test.py", 1, "x" * 511_999, (), None)
                handler.handle(record)
                record.msg = "new"
                handler.handle(record)
                handler.close()
            self.assertEqual(_archived(directory, "2026-10-22", "shared[copy]_20261022_1000.log"), b"1000.log")
            self.assertEqual(len(_archived(directory, "2026-10-22", Path(expected_next).name)), _SIZE_LIMIT)


if __name__ == "__main__":
    unittest.main()
