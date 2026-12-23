"""Stored-credential preflight shared by PostgreSQL pool constructors.

A credential backend failure is not a database connectivity failure. Resolving
the stored name before a pool opens raises the pysecrets VaultError itself so
callers see BackendUnavailable or CredentialNotFound instead of a pool timeout
reported as DatabaseConnectError. Non-VaultError failures stay sanitized.
"""
from __future__ import annotations

from pylogger import log, log_error
from pysecrets import VaultError, get_secret

from .errors import DatabaseConnectError
from .log_target import LOG_TARGET


def require_credential(secret_name: str) -> None:
    """Resolve the stored credential now; propagate pysecrets failures unchanged."""
    try:
        get_secret(secret_name).reveal()
    except VaultError as error:
        log(
            f"Database credential resolution failed; secret_name={secret_name}; "
            f"error_type={type(error).__name__}",
            "error",
            target=LOG_TARGET,
        )
        raise
    except Exception as error:  # noqa: BLE001 - sanitize any non-VaultError failure
        log_error(error, context={"operation": "postgres_credential"}, target=LOG_TARGET)
        log(
            f"Database credential resolution failed; secret_name={secret_name}; "
            f"error_type={type(error).__name__}",
            "error",
            target=LOG_TARGET,
        )
        raise DatabaseConnectError() from None
