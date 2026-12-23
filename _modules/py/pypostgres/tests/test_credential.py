"""Credential preflight keeps keyring failures distinct from database connect failures."""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from unittest import mock

from pypaths import add_module_path, join_path

add_module_path()

from pylogger import close_log, init_log
from pypostgres import DatabaseConnectError, PostgresSettings
from pypostgres.connection import ConnectionHost
from pypostgres.credential import require_credential
from pypostgres.identity import IdentityHost
from pysecrets.errors import BackendUnavailable


class CredentialPreflightTests(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.addCleanup(close_log)
        init_log(join_path(self.directory.name, "pypostgres.test.log"),
                 target_name="pypostgres", level="debug")

    def log_text(self) -> str:
        return next(Path(self.directory.name).glob("*.log")).read_text(encoding="utf-8")

    def test_backend_unavailable_propagates_without_becoming_a_database_connect_error(self) -> None:
        with (mock.patch("pypostgres.credential.get_secret",
                         side_effect=BackendUnavailable("no session bus")),
              self.assertRaises(BackendUnavailable)):
            require_credential("test/connection")
        self.assertIn("error_type=BackendUnavailable", self.log_text())

    def test_other_credential_failures_stay_sanitized(self) -> None:
        with (mock.patch("pypostgres.credential.get_secret",
                         side_effect=RuntimeError("password=private-canary")),
              self.assertRaises(DatabaseConnectError) as raised):
            require_credential("test/connection")
        self.assertNotIn("private-canary", str(raised.exception))
        self.assertNotIn("private-canary", self.log_text())

    def test_pool_constructors_propagate_the_credential_failure_before_opening_a_pool(self) -> None:
        targets = (
            ("pypostgres.connection.require_credential", ConnectionHost),
            ("pypostgres.identity.require_credential", IdentityHost),
        )
        for target, host_class in targets:
            with (self.subTest(target=target),
                  mock.patch(target, side_effect=BackendUnavailable("no session bus")),
                  self.assertRaises(BackendUnavailable)):
                host_class("test/connection", PostgresSettings())

    def test_database_backend_requires_the_credential_before_the_pool(self) -> None:
        from pypostgres import postgres

        with (mock.patch.object(postgres, "require_credential",
                                side_effect=BackendUnavailable("no session bus")),
              mock.patch.object(postgres, "ConnectionPool") as pool,
              self.assertRaises(BackendUnavailable)):
            postgres.PostgresBackend("test/connection", PostgresSettings(), read_only=True)
        pool.assert_not_called()


if __name__ == "__main__":
    unittest.main()
