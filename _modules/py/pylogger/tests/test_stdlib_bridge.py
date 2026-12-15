"""Public stdlib handler ownership, diagnostics and rotation contracts."""

from __future__ import annotations

import logging
import tempfile
import unittest
import zipfile
from pathlib import Path

from pypaths import add_module_path

add_module_path()
from pylogger import close_log, create_handler, init_log, log
from pylogger.logger import _SIZE_LIMIT, _loggers


class StdlibBridgeTests(unittest.TestCase):
    def test_root_and_named_loggers_preserve_origin_and_severity(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            handler = create_handler(str(Path(directory) / "bridge.log"))
            root = logging.getLogger()
            previous_level = root.level
            named = logging.getLogger("pylogger.bridge.test")
            previous_named_level = named.level
            previous_propagate = named.propagate
            try:
                root.setLevel(logging.DEBUG)
                root.addHandler(handler)
                named.setLevel(logging.DEBUG)
                named.propagate = True
                named.info("normal %s", "entry")
                named.critical("critical entry")
                root.warning("root entry")
            finally:
                root.removeHandler(handler)
                root.setLevel(previous_level)
                named.setLevel(previous_named_level)
                named.propagate = previous_propagate
                handler.close()
            content = next(Path(directory).glob("*.log")).read_text(encoding="utf-8")
            self.assertIn("LOG[normal entry]", content)
            self.assertIn('component="test_root_and_named_loggers_preserve_origin_and_severity"', content)
            self.assertIn('file="test_stdlib_bridge.py:', content)
            critical = next(line for line in content.splitlines() if "critical entry" in line)
            self.assertIn('type="3"', critical)
            warning = next(line for line in content.splitlines() if "root entry" in line)
            self.assertIn('type="2"', warning)

    def test_factory_does_not_mutate_registry_or_logger_handlers(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "registered.log"), target_name="bridge-registry")
            before = dict(_loggers)
            registered = _loggers["bridge-registry"]
            handlers = list(registered.handlers)
            handler = create_handler(str(Path(directory) / "owned.log"))
            self.assertEqual(_loggers, before)
            self.assertEqual(registered.handlers, handlers)
            close_log()
            record = logging.LogRecord("owned", logging.INFO, "owner.py", 12, "still owned", (), None)
            handler.handle(record)
            handler.close()
            content = next(Path(directory).glob("owned_*.log")).read_text(encoding="utf-8")
            self.assertIn("still owned", content)

    def test_exception_and_stack_diagnostics_remain_single_line(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            handler = create_handler(str(Path(directory) / "diagnostic.log"))
            logger = logging.Logger("isolated", logging.DEBUG)  # noqa: LOG001 - isolate from global handlers
            logger.addHandler(handler)
            try:
                try:
                    raise ValueError("bridge failure")
                except ValueError:
                    logger.exception("failed %s", "operation", stack_info=True)
            finally:
                logger.removeHandler(handler)
                handler.close()
            lines = next(Path(directory).glob("*.log")).read_text(encoding="utf-8").splitlines()
            self.assertEqual(len(lines), 1)
            self.assertIn("failed operation", lines[0])
            self.assertIn("Traceback (most recent call last)", lines[0])
            self.assertIn("ValueError: bridge failure", lines[0])
            self.assertIn("Stack (most recent call last)", lines[0])
            self.assertIn('type="3"', lines[0])

    def test_rotation_and_oversized_diagnostics_observe_byte_ceiling(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            handler = create_handler(str(Path(directory) / "ceiling.log"))
            logger = logging.Logger("ceiling", logging.DEBUG)  # noqa: LOG001 - isolate oversized test records
            logger.addHandler(handler)
            try:
                logger.info("x" * 511_000)
                logger.warning("y" * 2_000)
                record = logging.LogRecord("ceiling", logging.ERROR, "origin.py", 7, "failure", (), None)
                record.exc_text = "exception " + "\u20ac" * 200_000
                record.stack_info = "stack " + "z" * 520_000
                logger.handle(record)
            finally:
                logger.removeHandler(handler)
                handler.close()
            logs = [path.read_bytes() for path in Path(directory).glob("*.log")]
            for archive_path in Path(directory).glob(".archive/.log_archive_*.zip"):
                with zipfile.ZipFile(archive_path) as archive:
                    logs.extend(archive.read(name) for name in archive.namelist())
            self.assertGreaterEqual(len(logs), 3)
            for data in logs:
                self.assertLessEqual(len(data), _SIZE_LIMIT)
            content = "\n".join(data.decode("utf-8") for data in logs)
            self.assertIn("y" * 2_000, content)
            self.assertIn("[truncated: entry exceeds 500 KB]", content)

    def test_formatters_preserve_record_and_console_diagnostics(self) -> None:
        from pylogger.logger import _LEVEL_COLOR, _CMTraceConsoleFormatter

        with tempfile.TemporaryDirectory() as directory:
            handler = create_handler(str(Path(directory) / "copy.log"))
            record = logging.LogRecord("copy", logging.CRITICAL, "source.py", 9, "line %s\nnext", ("one",), None)
            record.exc_text = "ValueError: original"
            record.stack_info = "stack context"
            original = dict(record.__dict__)
            handler.handle(record)
            console = _CMTraceConsoleFormatter().format(record)
            handler.close()
            self.assertEqual(record.__dict__, original)
            self.assertTrue(console.startswith(_LEVEL_COLOR["error"]))
            self.assertIn("ValueError: original", console)
            self.assertIn("stack context", console)
            self.assertNotIn("\n", console)
            self.assertIn("line one\\nnext", console)

    def test_handler_creates_parent_directory_and_preserves_registered_logging(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(str(Path(directory) / "default.log"))
            handler = create_handler(str(Path(directory) / "nested" / "bridge.log"))
            log("registered still works")
            handler.close()
            close_log()
            self.assertTrue(list((Path(directory) / "nested").glob("bridge_*.log")))
            content = next(Path(directory).glob("default_*.log")).read_text(encoding="utf-8")
            self.assertIn("registered still works", content)


if __name__ == "__main__":
    unittest.main()
