"""errors.py - pysecrets exception hierarchy.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Imports nothing from this package (per 02-OUTLINE.md section 3's layering
rule: errors.py sits below everything else in the dependency direction).

Every exception message states what was attempted, what blocked it, and the
correct next action. No exception message ever contains a credential value, a
prefix of one, or its length: callers raise these with the credential NAME
only, never the value.
"""
from __future__ import annotations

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
    "VaultError",
]


class VaultError(Exception):
    """Base class for every error this module raises.

    Catch this to handle any pysecrets failure without needing to know which
    specific subclass fired. No fallback path exists anywhere in this module:
    every VaultError is a stop, never a signal to substitute a weaker source.
    """


class BackendUnavailable(VaultError):
    """The credential backend could not be reached at all.

    Raised when the Secret Service daemon is not running, the D-Bus session
    bus is unreachable, or the default collection could not be opened. There
    is no fallback: a caller that cannot reach its credential store refuses
    to start rather than degrade to a weaker source.
    """


class CollectionLocked(VaultError):
    """The credential collection is locked and cannot be unlocked without a
    prompt.

    Raised immediately once the collection's Locked property reads true, or
    once the backend detects a locked collection while attempting an
    operation. This module never drives an unlock prompt, so this exception
    fires instead of a non-interactive process hanging on one.
    """


class CredentialNotFound(VaultError):
    """No credential exists under the requested name.

    get_secret() always raises this rather than returning a handle for a
    nonexistent credential; there is no such thing as a Secret representing
    "not found". Use list_secrets() to check what exists without touching a
    value.
    """


class InvalidCredentialName(VaultError):
    """The requested credential name does not satisfy the naming policy.

    Raised by naming.validate_name() before any backend call is made, so a
    malformed name never reaches the Secret Service.
    """


class CredentialExists(VaultError):
    """Generation refused because a target name already holds a credential.

    Raised before any write, naming every target that already exists. The only
    way to replace a stored credential through generation is overwrite=True
    (CLI --rotate).
    """


class CredentialNotReplaceable(CredentialExists):
    """A rotation was refused because replacing the stored entry would leave two.

    The Secret Service replaces an item only when every attribute matches, so a stored
    item carrying attributes the write would not carry stays beside the new one. Nothing
    is written or deleted; the operator removes the old entry with `pysecrets rm` first.
    """


class InvalidGenerationRequest(VaultError):
    """A generate_secret or generate_postgres_dsn parameter is not acceptable.

    Raised before any lookup or write. The message names the parameter and the
    accepted form, never a generated value.
    """


class GenerationIncomplete(VaultError):
    """A multi-credential generation stopped part way through.

    The keyring has no transaction, so a backend failure after the first write
    leaves the earlier targets stored and the later ones untouched. Nothing is
    removed or rolled back. stored, failed and not_attempted hold credential
    NAMES only; retry_roles holds the role names to pass to a second call; the
    backend exception is the __cause__.
    """

    def __init__(
        self,
        stored: tuple[str, ...],
        failed: str,
        not_attempted: tuple[str, ...],
        retry_roles: tuple[str, ...],
        rotating: bool,
        cause_type: str,
    ) -> None:
        self.stored = stored
        self.failed = failed
        self.not_attempted = not_attempted
        self.retry_roles = retry_roles
        overwrite_advice = (
            "with overwrite (CLI --rotate), because this run was a rotation and those names "
            "still hold their earlier values"
            if rotating
            else "without overwrite (CLI --rotate)"
        )
        provisioning_advice = (
            " The rotated credentials hold new passwords: run the provisioning step that "
            "applies stored passwords to the database roles again for them."
            if rotating and stored
            else ""
        )
        super().__init__(
            f"Attempted to generate {len(stored) + 1 + len(not_attempted)} credentials. "
            f"Blocked by: {cause_type} while storing '{failed}'. "
            f"Stored before the failure: {', '.join(stored) or 'none'}. "
            f"Not attempted: {', '.join(not_attempted) or 'none'}. "
            "Nothing was removed and the stored credentials keep their values. Once the "
            f"backend is healthy, run the same call again with only the roles "
            f"{', '.join(retry_roles)}, {overwrite_advice}; the stored credentials are "
            f"never regenerated.{provisioning_advice}"
        )


class AuditWriteFailed(VaultError):
    """The audit log could not be written.

    Completes the exception hierarchy the build outline specifies. pylogger's
    log() is deliberately built never to raise, since a logging call must
    never crash its host over a rotation or filesystem hiccup, so audit.py
    has no call site that raises this today. It stays available for a future
    audit sink that needs to signal a write failure as fatal rather than
    swallow it.
    """
