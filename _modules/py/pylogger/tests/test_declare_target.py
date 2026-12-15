"""declare_target: a library names its log target without opening it; the host opens it later."""

from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from pypaths import add_module_path

add_module_path()
from pylogger import close_log, declare_target, init_log, log
from pylogger.logger import _declared, _loggers


class DeclareTargetTests(unittest.TestCase):
    def tearDown(self) -> None:
        close_log()
        _declared.discard("declared-lib")

    def test_a_declared_target_that_no_host_opened_drops_the_record(self) -> None:
        declare_target("declared-lib")

        log("nobody listening", "info", target="declared-lib")

        self.assertNotIn("declared-lib", _loggers)

    def test_records_are_written_once_the_host_opens_the_target(self) -> None:
        declare_target("declared-lib")
        log("dropped before the host starts", "info", target="declared-lib")
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "lib.log"), target_name="declared-lib")

            log("written after the host starts", "info", target="declared-lib")

            content = next(Path(directory).glob("lib_*.log")).read_text(encoding="utf-8")
            close_log("declared-lib")
        self.assertIn("written after the host starts", content)
        self.assertNotIn("dropped before the host starts", content)

    def test_a_target_that_was_never_declared_still_raises(self) -> None:
        with self.assertRaises(RuntimeError):
            log("typo", "info", target="never-declared-xyz")

    def test_declaring_does_not_open_a_file_or_register_the_target(self) -> None:
        declare_target("declared-lib")

        self.assertNotIn("declared-lib", _loggers)

    def test_a_blank_or_non_string_name_is_refused(self) -> None:
        for bad in ("", "  ", None, 3):
            with self.subTest(name=bad), self.assertRaises(TypeError):
                declare_target(bad)


if __name__ == "__main__":
    unittest.main()
