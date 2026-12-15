"""naming.py - credential-name policy and validation.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Imports nothing from this package (per 02-OUTLINE.md section 3's layering
rule), except errors.py for the exception it raises.

Mitigates 01-DESIGN.md risk R4: Secret Service attributes are stored
unencrypted and are searchable without unlocking the collection, so the name
itself is information. Names must describe the SERVICE and PURPOSE only, and
must never encode an identity or a value.
"""
from __future__ import annotations

import re

from .errors import InvalidCredentialName

__all__ = ["NAME_PATTERN", "validate_name"]

_MAX_SEGMENT_LENGTH = 32
_MAX_NAME_LENGTH = 64

# <service>/<purpose>, each side 1-3 lowercase alphanumeric-hyphen tokens.
# Capping each side at 3 hyphen-separated tokens (at most 2 hyphens) is a
# direct, testable rejection of R4's own worked bad example,
# "github/pat-personal-main-account" (pat, personal, main, account = 4
# tokens): a name with that many tokens reads as an encoded identity, not
# a service/purpose pair.
NAME_PATTERN = re.compile(
    r"^[a-z0-9]+(?:-[a-z0-9]+){0,2}/[a-z0-9]+(?:-[a-z0-9]+){0,2}$"
)


def validate_name(name: str) -> str:
    """Return name unchanged if it satisfies the naming policy.

    Raises InvalidCredentialName otherwise. Checked before any backend call
    is made, so a malformed name never reaches the Secret Service.
    """
    if not isinstance(name, str) or not name:
        raise InvalidCredentialName(
            "Credential name must be a non-empty string. "
            "Attempted: (empty or non-string value). "
            "Provide a name of the form '<service>/<purpose>'."
        )
    if len(name) > _MAX_NAME_LENGTH:
        raise InvalidCredentialName(
            f"Credential name exceeds the {_MAX_NAME_LENGTH}-character limit. "
            f"Attempted a name {len(name)} characters long. "
            "Shorten it to '<service>/<purpose>' with each side under "
            f"{_MAX_SEGMENT_LENGTH} characters."
        )
    if not NAME_PATTERN.fullmatch(name):
        raise InvalidCredentialName(
            f"Credential name '{name}' does not match the required "
            "'<service>/<purpose>' shape: lowercase alphanumeric segments "
            "joined by hyphens (at most 3 tokens per side), exactly one "
            "'/'. Names describe the service and purpose only, never an "
            "identity, account, or value. Rename and retry, e.g. "
            "'github/pat' rather than 'github/pat-personal-main-account'."
        )
    return name
