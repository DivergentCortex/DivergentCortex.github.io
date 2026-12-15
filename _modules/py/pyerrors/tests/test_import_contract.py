"""Import contracts run in a fresh child, independent of test collection order."""
from __future__ import annotations

import sys
import unittest

from pypaths import add_module_path

_MODULE_ROOT = add_module_path()

from pyprocess import run_command


class ImportContractTests(unittest.TestCase):
    def test_import_and_classification_need_no_runtime_services(self) -> None:
        result = run_command(
            [sys.executable, "-m", "pyerrors.tests.import_probe"],
            timeout_seconds=10, env={"PYTHONPATH": _MODULE_ROOT},
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Fresh classification:", result.stdout)


if __name__ == "__main__":
    unittest.main()
