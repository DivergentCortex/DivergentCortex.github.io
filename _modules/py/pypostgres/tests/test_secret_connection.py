"""SecretConnection keeps the stored DSN's server options, without a socket or credential."""
from __future__ import annotations

import tempfile
import threading
import unittest
from types import SimpleNamespace
from typing import Any
from unittest import mock

from pypaths import add_module_path, join_path

add_module_path()

import psycopg

from pylogger import close_log, init_log
from pypostgres import DatabaseConnectError, postgres
from pysecrets.errors import BackendUnavailable

_SCRATCH_DSN = "postgresql://u@localhost:5432/db?options=-c%20search_path%3Dtest_scratch_0a1b2c3d"
_PLAIN_DSN = "postgresql://u@localhost:5432/db"
_TIMEOUT = "-c statement_timeout=15000"


class SecretConnectionOptionsTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")

    def _connect(self, dsn: str, **kwargs: Any) -> dict[str, Any]:
        """Run SecretConnection.connect and capture what it hands to psycopg."""
        captured: dict[str, Any] = {}

        def fake_connect(cls: type, conninfo: str = "", **params: Any) -> object:
            captured["conninfo"] = conninfo
            captured.update(params)
            return object()

        secret = SimpleNamespace(reveal=lambda: dsn)
        with (mock.patch.object(postgres, "get_secret", return_value=secret),
              mock.patch.object(psycopg.Connection, "connect", classmethod(fake_connect))):
            postgres.SecretConnection.connect(secret_name="test/db", **kwargs)
        return captured

    def test_stored_search_path_survives_a_statement_timeout_option(self) -> None:
        captured = self._connect(_SCRATCH_DSN, options=_TIMEOUT)
        self.assertEqual(captured["options"], f"-c search_path=test_scratch_0a1b2c3d {_TIMEOUT}")
        self.assertEqual(captured["conninfo"], _SCRATCH_DSN)

    def test_a_dsn_without_options_takes_the_requested_options_unchanged(self) -> None:
        captured = self._connect(_PLAIN_DSN, options=_TIMEOUT)
        self.assertEqual(captured["options"], _TIMEOUT)

    def test_every_connection_names_its_process_and_role(self) -> None:
        with mock.patch.dict("os.environ", {}, clear=False) as environment:
            environment.pop("PGAPPNAME", None)
            captured = self._connect(_PLAIN_DSN)
            named = postgres.application_name("identity")
        self.assertRegex(captured["application_name"], r"^.+-\d+-pool$")
        self.assertRegex(named, r"^.+-\d+-identity$")
        self.assertLessEqual(len(named), 63)

    def test_a_launcher_pgappname_is_kept(self) -> None:
        with mock.patch.dict("os.environ", {"PGAPPNAME": "synapse-dashboard-launch-1"}):
            self.assertEqual(postgres.application_name("pool"), "synapse-dashboard-launch-1")

    def test_no_requested_options_leaves_the_dsn_alone(self) -> None:
        captured = self._connect(_SCRATCH_DSN)
        self.assertNotIn("options", captured)
        self.assertEqual(captured["conninfo"], _SCRATCH_DSN)

    def test_a_credential_backend_failure_is_not_a_database_connect_error(self) -> None:
        with (mock.patch.object(postgres, "get_secret", side_effect=BackendUnavailable("no bus")),
              self.assertRaises(BackendUnavailable)):
            postgres.SecretConnection.connect(secret_name="test/db")


class AsyncSecretConnectionTests(unittest.IsolatedAsyncioTestCase):
    """The asyncio connection takes its DSN only from the stored name, off the event loop."""

    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")

    async def test_the_stored_dsn_reaches_the_driver_from_a_worker_thread(self) -> None:
        captured: dict[str, Any] = {}
        loop_thread = threading.get_ident()

        def reveal() -> str:
            captured["reveal_thread"] = threading.get_ident()
            return _SCRATCH_DSN

        async def fake_connect(cls: type, conninfo: str = "", **params: Any) -> object:
            captured["conninfo"] = conninfo
            captured.update(params)
            return object()

        with (mock.patch.object(postgres, "get_secret", return_value=SimpleNamespace(reveal=reveal)),
              mock.patch.object(psycopg.AsyncConnection, "connect", classmethod(fake_connect))):
            await postgres.AsyncSecretConnection.connect(secret_name="test/db", autocommit=True)
        self.assertEqual(captured["conninfo"], _SCRATCH_DSN)
        self.assertIs(captured["autocommit"], True)
        self.assertNotEqual(captured["reveal_thread"], loop_thread)

    async def test_a_caller_dsn_or_a_missing_name_is_refused(self) -> None:
        for kwargs in ({"conninfo": _PLAIN_DSN, "secret_name": "test/db"}, {}):
            with self.subTest(kwargs=sorted(kwargs)), self.assertRaises(ValueError):
                await postgres.AsyncSecretConnection.connect(**kwargs)

    async def test_a_driver_failure_is_sanitized(self) -> None:
        async def failing_connect(cls: type, conninfo: str = "", **params: Any) -> object:
            raise psycopg.OperationalError(f"could not connect: {conninfo}")

        secret = SimpleNamespace(reveal=lambda: _SCRATCH_DSN)
        with (mock.patch.object(postgres, "get_secret", return_value=secret),
              mock.patch.object(psycopg.AsyncConnection, "connect", classmethod(failing_connect)),
              self.assertRaises(DatabaseConnectError) as raised):
            await postgres.AsyncSecretConnection.connect(secret_name="test/db")
        self.assertIsNone(raised.exception.__cause__)
        self.assertNotIn("search_path", str(raised.exception))

    async def test_a_credential_backend_failure_is_not_a_database_connect_error(self) -> None:
        with (mock.patch.object(postgres, "get_secret", side_effect=BackendUnavailable("no bus")),
              self.assertRaises(BackendUnavailable)):
            await postgres.AsyncSecretConnection.connect(secret_name="test/db")


if __name__ == "__main__":
    unittest.main()


class BlankServiceTests(unittest.TestCase):
    """An empty PGSERVICE is removed before libpq can read it as a service name."""

    def test_an_empty_or_blank_service_is_removed(self) -> None:
        for value in ("", "  "):
            with mock.patch.dict("os.environ", {"PGSERVICE": value}):
                postgres._drop_blank_service()
                self.assertNotIn("PGSERVICE", postgres.os.environ)

    def test_a_named_service_and_an_unset_one_are_left_alone(self) -> None:
        with mock.patch.dict("os.environ", {"PGSERVICE": "reporting"}):
            postgres._drop_blank_service()
            self.assertEqual(postgres.os.environ["PGSERVICE"], "reporting")
        with mock.patch.dict("os.environ", clear=False):
            postgres.os.environ.pop("PGSERVICE", None)
            postgres._drop_blank_service()
            self.assertNotIn("PGSERVICE", postgres.os.environ)
