"""Daily ZIP publication and recovery contracts."""

import os
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from pylogger.archive import archive_logs


class DailyArchiveTests(unittest.TestCase):
    def test_groups_days_and_components_and_preserves_content(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            names = ["api_20261007.log", "api_20261007_001.log",
                     "mcp_20261007.log", "api_20261008.log"]
            for name in names:
                (root / name).write_bytes((name + "\n").encode() * 100)
            self.assertEqual(archive_logs([str(root / name) for name in names], directory), 4)
            self.assertFalse((root / ".archives").exists())
            for day, expected in [("07", names[:3]), ("08", names[3:])]:
                with zipfile.ZipFile(root / ".archive" / f".log_archive_2026-10-{day}.zip") as archive:
                    self.assertEqual(sorted(archive.namelist()), sorted(expected))
                    self.assertIsNone(archive.testzip())
                    for name in expected:
                        self.assertEqual(archive.read(name), (name + "\n").encode() * 100)
                        self.assertEqual(archive.getinfo(name).compress_type, zipfile.ZIP_DEFLATED)
                        self.assertFalse((root / name).exists())

    def test_addition_and_identical_replay_are_idempotent(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"first")
            archive_logs([str(source)], directory)
            source.write_bytes(b"first")
            second = root / "mcp_20261007.log"
            second.write_bytes(b"second")
            archive_logs([str(source), str(second)], directory)
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-07.zip") as archive:
                self.assertEqual(archive.namelist().count(source.name), 1)
                self.assertEqual(archive.read(source.name), b"first")
                self.assertEqual(archive.read(second.name), b"second")

    def test_changed_content_collision_retains_both_versions(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"first")
            archive_logs([str(source)], directory)
            source.write_bytes(b"changed")
            archive_logs([str(source)], directory)
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-07.zip") as archive:
                self.assertEqual({archive.read(name) for name in archive.namelist()}, {b"first", b"changed"})

    def test_publish_failure_keeps_original_and_previous_zip(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            first = root / "api_20261007.log"
            first.write_bytes(b"first")
            archive_logs([str(first)], directory)
            destination = root / ".archive" / ".log_archive_2026-10-07.zip"
            original_zip = destination.read_bytes()
            second = root / "mcp_20261007.log"
            second.write_bytes(b"second")
            with (
                patch("pylogger.archive.os.replace", side_effect=OSError("publish denied")),
                self.assertRaisesRegex(OSError, "publish denied"),
            ):
                archive_logs([str(second)], directory)
            self.assertEqual(destination.read_bytes(), original_zip)
            self.assertEqual(second.read_bytes(), b"second")
            self.assertFalse(list(destination.parent.glob("*.tmp")))
            self.assertFalse(Path(str(destination) + ".lock").exists())

    def test_corrupt_zip_is_not_overwritten(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            archive_dir = root / ".archive"
            archive_dir.mkdir()
            destination = archive_dir / ".log_archive_2026-10-07.zip"
            destination.write_bytes(b"broken")
            source = root / "api_20261007.log"
            source.write_bytes(b"original")
            with self.assertRaises(zipfile.BadZipFile):
                archive_logs([str(source)], directory)
            self.assertEqual(destination.read_bytes(), b"broken")
            self.assertEqual(source.read_bytes(), b"original")

    def test_concurrent_archive_lock_refuses_without_deleting_source(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"original")
            lock = root / ".archive" / ".log_archive_2026-10-07.zip.lock"
            lock.mkdir(parents=True)
            with patch("pylogger.archive._LOCK_WAIT_SECONDS", 0.1), self.assertRaises(FileExistsError):
                archive_logs([str(source)], directory)
            self.assertTrue(lock.exists())
            self.assertEqual(source.read_bytes(), b"original")

    def test_changed_source_is_retained_after_publication(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"original")
            replace = os.replace

            def publish_then_append(pending, destination):
                replace(pending, destination)
                source.write_bytes(b"new data")

            with (
                patch("pylogger.archive.os.replace", side_effect=publish_then_append),
                self.assertRaisesRegex(OSError, "Log changed"),
            ):
                archive_logs([str(source)], directory)
            self.assertEqual(source.read_bytes(), b"new data")
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-07.zip") as archive:
                self.assertEqual(archive.read(source.name), b"original")

    def test_sweep_archives_every_closed_log_in_the_folder(self):
        from pydates import coerce_date
        from pylogger.archive import sweep_logs

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            # this target, another target, a retired name and another language's logger
            archived = {
                "api_20261007.log": "20261007",
                "api.child_20261007.log": "20261007",
                "retired.name_20261005_003.log": "20261005",
                "corvex.powershell.analysis_20261006.log": "20261006",
                "api_20261008_001.log": "20261008",  # size-rotated today: closed
            }
            for name in archived:
                (root / name).write_bytes(b"closed")
            kept = ["api_20261008.log", "api.child_20261008.log", "api_20261009.log", "notes.log"]
            for name in kept:
                (root / name).write_bytes(b"kept")
            self.assertEqual(sweep_logs(directory, coerce_date("2026-10-08").date()), len(archived))
            for name, day in archived.items():
                self.assertFalse((root / name).exists(), name)
                zip_name = f".log_archive_{day[:4]}-{day[4:6]}-{day[6:]}.zip"
                with zipfile.ZipFile(root / ".archive" / zip_name) as archive:
                    self.assertEqual(archive.read(name), b"closed")
            self.assertTrue(all((root / name).exists() for name in kept))

    def test_sweep_moves_loose_day_folders_into_the_zips(self):
        from pydates import coerce_date
        from pylogger.archive import sweep_logs

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            loose = root / ".archives"
            (loose / "20261006").mkdir(parents=True)
            (loose / "20261006" / "api_20261006_001.log").write_bytes(b"numbered")
            (loose / "20261006" / "api_20261006_001_1791000000000.log").write_bytes(b"collided")
            (loose / "api_20261007.log").write_bytes(b"loose")
            (loose / ".cleanup_manifest.jsonl").write_bytes(b"{}\n")
            self.assertEqual(sweep_logs(directory, coerce_date("2026-10-08").date()), 3)
            self.assertFalse(loose.exists())
            self.assertEqual((root / ".archive" / ".cleanup_manifest.jsonl").read_bytes(), b"{}\n")
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-06.zip") as archive:
                self.assertEqual({archive.read(name) for name in archive.namelist()}, {b"numbered", b"collided"})
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-07.zip") as archive:
                self.assertEqual(archive.read("api_20261007.log"), b"loose")

    def test_sweep_keeps_a_non_log_file_and_its_loose_folder(self):
        from pydates import coerce_date
        from pylogger.archive import sweep_logs

        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory) / ".archives" / "20261006"
            folder.mkdir(parents=True)
            (folder / "operator-notes.txt").write_bytes(b"keep me")
            self.assertEqual(sweep_logs(directory, coerce_date("2026-10-08").date()), 0)
            self.assertEqual((folder / "operator-notes.txt").read_bytes(), b"keep me")

    def test_stale_lock_is_released_and_the_archive_published(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"original")
            lock = root / ".archive" / ".log_archive_2026-10-07.zip.lock"
            lock.mkdir(parents=True)
            os.utime(lock, (0, 0))
            self.assertEqual(archive_logs([str(source)], directory), 1)
            self.assertFalse(lock.exists())

    def test_rotation_number_follows_the_zip_members(self):
        from pydates import coerce_date
        from pylogger.archive import next_rotation_path

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "api_20261007_004.log"
            source.write_bytes(b"rotated")
            archive_logs([str(source)], directory)
            self.assertEqual(
                next_rotation_path(str(root / "api.log"), coerce_date("2026-10-07").date()),
                str(root / "api_20261007_005.log"),
            )

    def test_midnight_failure_preserves_record_then_retries_archival(self):
        from pydates import coerce_date
        from pylogger import close_log, init_log, log

        first = coerce_date("2026-10-07 23:59:59").timestamp()
        second = coerce_date("2026-10-08 00:00:01").timestamp()
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            with patch("pylogger.logger.time.time", return_value=first):
                init_log(str(root / "api.log"))
                log("yesterday")
            old = root / "api_20261007.log"
            frozen = old.read_bytes()
            with (
                patch("pylogger.logger.time.time", return_value=second),
                patch("pylogger.archive.os.replace", side_effect=PermissionError("denied")),
            ):
                log("today-first")
            self.assertEqual(old.read_bytes(), frozen)
            active = root / "api_20261008.log"
            self.assertIn(b"today-first", active.read_bytes())
            self.assertIn(b"Log archival failed", active.read_bytes())
            with (
                patch("pylogger.logger.time.time", return_value=second),
                patch("pylogger.logger.time.monotonic", return_value=float("inf")),
            ):
                log("today-second")
            self.assertFalse(old.exists())
            self.assertEqual(active.read_bytes().count(b"today-first"), 1)
            self.assertIn(b"today-second", active.read_bytes())
            with zipfile.ZipFile(root / ".archive" / ".log_archive_2026-10-07.zip") as archive:
                self.assertEqual(archive.read(old.name), frozen)
            close_log()

    def test_cleanup_corrupt_archive_records_warning_and_keeps_original(self):
        from pylogger import close_log, init_log
        from pylogger.cleanup import cleanup_logs

        with tempfile.TemporaryDirectory() as directory, tempfile.TemporaryDirectory() as logs:
            root = Path(directory)
            source = root / "api_20261007.log"
            source.write_bytes(b"original")
            os.utime(source, (0, 0))
            archive_dir = root / ".archive"
            archive_dir.mkdir()
            (archive_dir / ".log_archive_2026-10-07.zip").write_bytes(b"broken")
            init_log(str(Path(logs) / "test.log"))
            self.assertEqual(cleanup_logs(directory), 0)
            self.assertEqual(source.read_bytes(), b"original")
            active = next(Path(logs).glob("*.log"))
            self.assertIn("Log archival failed", active.read_text())
            self.assertIn("BadZipFile", active.read_text())
            close_log()

    def test_sweep_merges_cleanup_manifests_when_retiring_loose_folders(self):
        from pydates import coerce_date
        from pylogger.archive import sweep_logs

        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            loose = root / ".archives"
            zip_root = root / ".archive"
            (loose / "20261006").mkdir(parents=True)
            zip_root.mkdir(parents=True)
            (loose / "20261006" / "api_20261006.log").write_bytes(b"legacy")
            (loose / ".cleanup_manifest.jsonl").write_text('{"day":"2026-10-06"}\n{"day":"2026-10-07"}\n', encoding="utf-8")
            (zip_root / ".cleanup_manifest.jsonl").write_text('{"day":"2026-10-06"}\n{"day":"2026-10-08"}\n', encoding="utf-8")
            self.assertEqual(sweep_logs(directory, coerce_date("2026-10-09").date()), 1)
            self.assertFalse(loose.exists())
            lines = (zip_root / ".cleanup_manifest.jsonl").read_text(encoding="utf-8").splitlines()
            self.assertEqual(lines, ['{"day":"2026-10-06"}', '{"day":"2026-10-08"}', '{"day":"2026-10-07"}'])


if __name__ == "__main__":
    unittest.main()
