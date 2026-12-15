"""Classify real vault error classes without opening a credential backend."""
from __future__ import annotations

import unittest

from pypaths import add_module_path

add_module_path()

from pyerrors import ErrorCode, classify_error, public_error


class VaultClassificationTests(unittest.TestCase):
    def test_loaded_vault_errors_do_not_open_backend(self) -> None:
        from pysecrets import credentials
        from pysecrets.errors import (
            AuditWriteFailed,
            BackendUnavailable,
            CollectionLocked,
            CredentialNotFound,
            InvalidCredentialName,
            VaultError,
        )

        before = credentials._backend_instance
        for error_type in (
            VaultError, AuditWriteFailed, BackendUnavailable, CollectionLocked,
            CredentialNotFound, InvalidCredentialName,
        ):
            error = error_type("private-canary-value")
            self.assertEqual(classify_error(error).code, ErrorCode.DEPENDENCY_UNAVAILABLE)
            self.assertNotIn("private-canary-value", str(public_error(error)))
        self.assertIs(credentials._backend_instance, before)


if __name__ == "__main__":
    unittest.main()
