"""SQLite exception construction only; no connection or SQL execution."""
from __future__ import annotations

import sqlite3
import unittest

from pypaths import add_module_path

add_module_path()

from pyerrors import ErrorCode, classify_error


class SQLiteClassificationTests(unittest.TestCase):
    def test_standard_library_classification(self) -> None:
        for error, code in (
            (sqlite3.OperationalError(), ErrorCode.DEPENDENCY_UNAVAILABLE),
        ):
            self.assertEqual(classify_error(error).code, code)


if __name__ == "__main__":
    unittest.main()
