"""Shared-writer rotation regressions using independent, long-lived processes."""

from __future__ import annotations

import logging
import multiprocessing
import re
import tempfile
import unittest
import zipfile
from multiprocessing.synchronize import Barrier, Event
from pathlib import Path

from pypaths import add_module_path

add_module_path("pylogger")
from pylogger import close_log, init_log, log
from pylogger.logger import _SIZE_LIMIT, _loggers


def _logged_files(directory: str) -> dict[str, str]:
    """Every log in the folder by file name: the active files and the members of the day ZIPs."""
    files = {path.name: path.read_text(encoding="utf-8") for path in Path(directory).glob("*.log")}
    for archive_path in Path(directory).glob(".archive/.log_archive_*.zip"):
        with zipfile.ZipFile(archive_path) as archive:
            files.update({name: archive.read(name).decode("utf-8") for name in archive.namelist()})
    return files


def _fail_emit(record: logging.LogRecord) -> None:
    raise RuntimeError(f"Failed to emit {record.getMessage()[:80]}")


def _init_writer(path: str) -> None:
    init_log(path)
    _loggers["default"].handlers[0].handleError = _fail_emit


def _staged_writer(
    path: str, writer: int, ready: Barrier, filled: Event,
    rotated: Event, resume: Event,
) -> None:
    _init_writer(path)
    ready.wait(timeout=15)
    try:
        if writer == 0:
            log("before:" + "a" * 510_000)
            filled.set()
            if not resume.wait(timeout=15):
                raise TimeoutError("Parent did not release the stale writer")
            log("after:" + "c" * 2_000)
        else:
            if not filled.wait(timeout=15):
                raise TimeoutError("First writer did not fill the log")
            log("rotate:" + "b" * 4_000)
            rotated.set()
    finally:
        close_log()


def _stress_writer(path: str, writer: int, ready: Barrier) -> None:
    _init_writer(path)
    ready.wait(timeout=15)
    try:
        for index in range(100):
            log(f"record:{writer}:{index}:" + "x" * 8_000)
    finally:
        close_log()


class MultiprocessRotationTests(unittest.TestCase):
    def test_a_peer_never_appends_to_an_already_rotated_file(self) -> None:
        ctx = multiprocessing.get_context("spawn")
        with tempfile.TemporaryDirectory() as directory:
            path = str(Path(directory) / "shared.log")
            ready = ctx.Barrier(3)
            filled, rotated, resume = ctx.Event(), ctx.Event(), ctx.Event()
            writers = [
                ctx.Process(
                    target=_staged_writer,
                    args=(path, writer, ready, filled, rotated, resume),
                )
                for writer in range(2)
            ]
            try:
                for process in writers:
                    process.start()
                ready.wait(timeout=15)
                self.assertTrue(rotated.wait(timeout=15))
                numbered, frozen = next(
                    (name, text) for name, text in _logged_files(directory).items() if name.endswith("_001.log")
                )
                resume.set()
                for process in writers:
                    process.join(timeout=15)
                    self.assertEqual(process.exitcode, 0)
                files = _logged_files(directory)
                self.assertEqual(files[numbered], frozen)
                self.assertTrue(all(len(text.encode("utf-8")) <= _SIZE_LIMIT for text in files.values()))
                messages = [
                    message
                    for text in files.values()
                    for message in re.findall(r"<!\[LOG\[(.*?)\]LOG\]!>", text)
                ]
                self.assertCountEqual(
                    messages,
                    ["before:" + "a" * 510_000, "rotate:" + "b" * 4_000,
                     "after:" + "c" * 2_000],
                )
            finally:
                resume.set()
                for process in writers:
                    if process.is_alive():
                        process.terminate()
                    if process.pid is not None:
                        process.join(timeout=5)

    def test_contending_processes_preserve_every_record_and_every_file_ceiling(self) -> None:
        ctx = multiprocessing.get_context("spawn")
        with tempfile.TemporaryDirectory() as directory:
            path = str(Path(directory) / "shared.log")
            ready = ctx.Barrier(5)
            writers = [
                ctx.Process(target=_stress_writer, args=(path, writer, ready))
                for writer in range(4)
            ]
            try:
                for process in writers:
                    process.start()
                ready.wait(timeout=15)
                for process in writers:
                    process.join(timeout=30)
                    self.assertEqual(process.exitcode, 0)
                files = _logged_files(directory)
                self.assertGreater(len(files), 4)
                for name, text in files.items():
                    self.assertLessEqual(len(text.encode("utf-8")), _SIZE_LIMIT, name)
                    for line in text.splitlines():
                        self.assertRegex(line, r'^<!\[LOG\[record:.*\]LOG\]!><time=".*">$')
                records = [
                    record
                    for text in files.values()
                    for record in re.findall(r"<!\[LOG\[(record:\d+:\d+:x+)\]LOG\]!>", text)
                ]
                self.assertCountEqual(
                    records,
                    [f"record:{writer}:{index}:" + "x" * 8_000
                     for writer in range(4) for index in range(100)],
                )
            finally:
                for process in writers:
                    if process.is_alive():
                        process.terminate()
                    if process.pid is not None:
                        process.join(timeout=5)


if __name__ == "__main__":
    unittest.main()
