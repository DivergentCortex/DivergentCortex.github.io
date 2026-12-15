"""Safe error recording uses the real CMTrace sink and preserves callers."""
from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from pypaths import add_module_path, join_path

add_module_path()

from pyerrors import ErrorCode, classify_error, public_error, to_report
from pylogger import close_log, init_log, log, log_error
from pyprocess import ProcessError, ProcessOutputLimit, ProcessTimeout


class UnprintableError(Exception):
    def __str__(self) -> str:
        raise AssertionError("Do not stringify exception detail.")

    def __repr__(self) -> str:
        raise AssertionError("Do not inspect exception detail.")


class ErrorRecordingTests(unittest.TestCase):
    def tearDown(self) -> None:
        close_log()

    def test_real_sink_has_frames_but_no_secret_values(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            init_log(join_path(directory, "safe.log"), target_name="safe-error")
            init_log(join_path(directory, "other.log"), target_name="other-error")
            log("unrelated", target="other-error")
            secret = "private-canary-value"
            try:
                try:
                    raise ValueError(secret)
                except ValueError as cause:
                    error = UnprintableError(secret)
                    error.add_note(secret)
                    raise error from cause
            except UnprintableError as error:
                log_error(error, target="safe-error", context={"password": secret, "object": error})
                self.assertNotIn(secret, json.dumps(public_error(error)))
            content = next(Path(directory).glob("safe_*.log")).read_text(encoding="utf-8")
            self.assertNotIn(secret, content)
            self.assertIn('"password": "[omitted]"', content)
            self.assertIn('"exception_type": "UnprintableError"', content)
            self.assertIn('"frames": [{"filename":', content)
            self.assertIn('component="test_real_sink_has_frames_but_no_secret_values"', content)
            self.assertIn('type="3"', content)
            self.assertEqual(len(content.splitlines()), 1)
            self.assertNotIn("Operation failed", next(Path(directory).glob("other_*.log")).read_text(encoding="utf-8"))

    def test_missing_target_refuses_and_classification_still_works(self) -> None:
        close_log()
        error = RuntimeError("private-canary-value")
        self.assertEqual(classify_error(error).code, ErrorCode.INTERNAL_ERROR)
        self.assertEqual(to_report(error).frames, ())
        with self.assertRaises(RuntimeError):
            log_error(error, target="unregistered-safe-error")

    def test_loaded_process_domain_identity_and_precedence(self) -> None:
        for error, code in (
            (ProcessError(), ErrorCode.DEPENDENCY_UNAVAILABLE),
            (ProcessTimeout(), ErrorCode.TIMEOUT),
            (ProcessOutputLimit(), ErrorCode.RESOURCE_EXHAUSTED),
        ):
            self.assertEqual(classify_error(error).code, code)
        unrelated = type("ProcessTimeout", (Exception,), {})
        self.assertEqual(classify_error(unrelated()).code, ErrorCode.INTERNAL_ERROR)


if __name__ == "__main__":
    unittest.main()
