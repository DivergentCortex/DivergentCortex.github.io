"""pypostgres logs to its own declared target, so a library import never needs a host logger.

At the default level an idle identity lease writes nothing; connection and pool events
that change something are info and name the credential. CMLOG_LEVEL=debug restores the
lease lines.
"""
from __future__ import annotations

import importlib.util
import os
import sys
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log
from pypostgres.log_target import LOG_TARGET
from pypostgres.settings import load_settings
from test_identity import _host_with, _Pool


def _lines(folder: str) -> list[str]:
    found: list[str] = []
    for file in sorted(Path(folder).glob("*.log")):
        for line in file.read_text(encoding="utf-8").splitlines():
            found.append(line.split("]LOG]!>")[0].removeprefix("<![LOG["))
    return found


class PostgresLogTargetTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        environment = mock.patch.dict(os.environ)
        environment.start()
        self.addCleanup(environment.stop)
        os.environ.pop("CMLOG_LEVEL", None)
        if importlib.util.find_spec("psycopg_pool") is None:
            patcher = mock.patch.dict(sys.modules, {"psycopg_pool": SimpleNamespace(
                PoolClosed=type("PoolClosed", (Exception,), {}),
                PoolTimeout=type("PoolTimeout", (Exception,), {}))})
            patcher.start()
            self.addCleanup(patcher.stop)

    def _open(self) -> None:
        init_log(join_path(self.directory.name, "pypostgres.test.log"), target_name=LOG_TARGET)

    def test_the_target_is_pypostgres(self) -> None:
        self.assertEqual(LOG_TARGET, "pypostgres")

    def test_a_host_that_never_opened_the_target_drops_records_without_raising(self) -> None:
        load_settings()
        host = _host_with(_Pool())
        with host.atomic_write():
            pass
        self.assertEqual(_lines(self.directory.name), [])

    def test_an_idle_lease_writes_nothing_at_the_default_level(self) -> None:
        self._open()
        host = _host_with(_Pool())
        for _ in range(5):
            with host.atomic_write():
                pass
        self.assertEqual(_lines(self.directory.name), [])

    def test_the_settings_event_is_info_and_carries_the_values(self) -> None:
        self._open()
        load_settings()
        lines = _lines(self.directory.name)
        self.assertEqual(len(lines), 1)
        self.assertTrue(lines[0].startswith("PostgreSQL settings validated (pool_min="))
        self.assertIn("statement_timeout_ms=", lines[0])

    def test_the_switch_restores_the_lease_lines(self) -> None:
        os.environ["CMLOG_LEVEL"] = "debug"
        self._open()
        host = _host_with(_Pool())
        with host.atomic_write():
            pass
        lines = _lines(self.directory.name)
        self.assertTrue(any(line.startswith("Identity transaction lease requested") for line in lines))
        self.assertTrue(any(line.startswith("Identity transaction committed") for line in lines))


if __name__ == "__main__":
    unittest.main()
