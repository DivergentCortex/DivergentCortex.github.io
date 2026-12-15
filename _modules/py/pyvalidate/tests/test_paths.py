"""Required path assertions consume canonical pypaths directly."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from typing import cast

from pypaths import add_module_path, join_path, resolve_path

add_module_path()

from pyvalidate import require_directory, require_file


class PathTests(unittest.TestCase):
    def test_existing_file_and_directory(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            file_path = join_path(directory, "input.txt")
            Path(file_path).write_text("fixture", encoding="utf-8")
            self.assertEqual(require_file(file_path), resolve_path(file_path))
            self.assertEqual(require_file(Path(file_path)), resolve_path(file_path))
            self.assertEqual(require_directory(directory), resolve_path(directory))

    def test_missing_and_wrong_kind_paths_fail_without_values(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            file_path = join_path(directory, "input.txt")
            Path(file_path).write_text("fixture", encoding="utf-8")
            missing = join_path(directory, "private-canary-value")
            for check, path in (
                (require_file, missing), (require_directory, missing),
                (require_file, directory), (require_directory, file_path),
            ):
                with self.assertRaises(FileNotFoundError) as caught:
                    check(path)
                self.assertNotIn(directory, str(caught.exception))
                self.assertNotIn("private-canary-value", str(caught.exception))

    def test_empty_path_fails_before_existence_lookup(self) -> None:
        for check in (require_file, require_directory):
            for value in ("", None, 3, True):
                with self.assertRaises(TypeError):
                    check(cast(str, value))


if __name__ == "__main__":
    unittest.main()
