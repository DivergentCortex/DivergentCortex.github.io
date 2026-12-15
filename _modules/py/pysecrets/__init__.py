
"""Export surface for the canonical pysecrets module. Re-exports only."""

from .credentials import Secret, get_secret, list_secrets, remove_secret, set_secret
from .errors import (
    AuditWriteFailed,
    BackendUnavailable,
    CollectionLocked,
    CredentialExists,
    CredentialNotFound,
    CredentialNotReplaceable,
    GenerationIncomplete,
    InvalidCredentialName,
    InvalidGenerationRequest,
    VaultError,
)
from .generation import generate_postgres_dsn, generate_secret

__all__ = [
    "AuditWriteFailed",
    "BackendUnavailable",
    "CollectionLocked",
    "CredentialExists",
    "CredentialNotFound",
    "CredentialNotReplaceable",
    "GenerationIncomplete",
    "InvalidCredentialName",
    "InvalidGenerationRequest",
    "Secret",
    "VaultError",
    "generate_postgres_dsn",
    "generate_secret",
    "get_secret",
    "list_secrets",
    "remove_secret",
    "set_secret",
]
