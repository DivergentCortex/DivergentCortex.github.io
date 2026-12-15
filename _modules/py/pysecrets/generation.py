"""generation.py - generate_secret and generate_postgres_dsn.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

A generated value exists only in this process's memory and the keyring. It is
handed to the keyring write set_secret uses and nowhere else: not returned (the
public functions return redacting Secret handles), not audited, not placed in an
exception message. Existence checks and writes run under the keyring write lock
every pysecrets writer takes, so a generator cannot silently replace a value
stored between its check and its write.

Neither function changes a PostgreSQL role or opens a database connection.
"""

from __future__ import annotations

import math
import re
import secrets
from collections import Counter
from collections.abc import Mapping, Sequence
from typing import Any

from .audit import audit, capture_caller
from .credentials import Secret, list_secrets, store_secret_unlocked, stored_attributes
from .dsn import build_postgres_dsn
from .errors import (
    CredentialExists,
    CredentialNotReplaceable,
    GenerationIncomplete,
    InvalidGenerationRequest,
    VaultError,
)
from .lock import keyring_write_lock
from .naming import validate_name

__all__ = ["DEFAULT_LENGTH", "generate_postgres_dsn", "generate_secret"]

DEFAULT_LENGTH = 36
MAX_LENGTH = 1024
_MIN_ENTROPY_BITS = 128
_BITS_PER_CHARACTER = {"urlsafe": 6, "hex": 4}
_DSN_PASSWORD_ENCODING = "urlsafe"
_MIN_PORT = 1
_MAX_PORT = 65535
_ROLE_PATTERN = re.compile(r"^[a-z0-9]+$")
_USER_PREFIX_PATTERN = re.compile(r"^[a-z][a-z0-9_]*$")
_HOST_PATTERN = re.compile(r"^[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?$")


def _min_length(encoding: str) -> int:
    return math.ceil(_MIN_ENTROPY_BITS / _BITS_PER_CHARACTER[encoding])


def _draw(length: int, encoding: str) -> str:
    """Return exactly length characters of CSPRNG output in the encoding.

    Both encodings carry a whole number of bits per character, so truncating
    to length keeps every kept character uniform; the partial final base64
    character is always the one dropped.
    """
    if encoding == "hex":
        return secrets.token_hex(math.ceil(length / 2))[:length]
    return secrets.token_urlsafe(math.ceil(length * 3 / 4))[:length]


def _require_length_and_encoding(length: int, encoding: str) -> None:
    if encoding not in _BITS_PER_CHARACTER:
        raise InvalidGenerationRequest(
            f"Attempted to generate with encoding {encoding!r}. Blocked by: encoding must be "
            f"one of {', '.join(sorted(_BITS_PER_CHARACTER))}."
        )
    minimum = _min_length(encoding)
    if (
        isinstance(length, bool)
        or not isinstance(length, int)
        or not minimum <= length <= MAX_LENGTH
    ):
        raise InvalidGenerationRequest(
            f"Attempted to generate a {encoding} secret with length {length!r}. Blocked by: "
            f"length must be an integer from {minimum} to {MAX_LENGTH} "
            f"({_MIN_ENTROPY_BITS} bits at minimum)."
        )


def _require_dsn_request(
    roles: Sequence[str], host: str, port: int, database: str, user_prefix: str | None
) -> None:
    if isinstance(roles, str) or not roles:
        raise InvalidGenerationRequest(
            "Attempted to generate DSNs. Blocked by: roles must be a non-empty sequence of role names."
        )
    bad_roles = [
        r for r in roles if not isinstance(r, str) or not _ROLE_PATTERN.fullmatch(r)
    ]
    if bad_roles or len(set(roles)) != len(roles):
        raise InvalidGenerationRequest(
            "Attempted to generate DSNs. Blocked by: each role must be unique and match "
            "lowercase letters and digits only (for example owner, engine, reader)."
        )
    if user_prefix is not None and not _USER_PREFIX_PATTERN.fullmatch(user_prefix):
        raise InvalidGenerationRequest(
            "Attempted to generate DSNs. Blocked by: user_prefix must start with a lowercase "
            "letter and contain lowercase letters, digits and underscores only."
        )
    if not isinstance(host, str) or not _HOST_PATTERN.fullmatch(host):
        raise InvalidGenerationRequest(
            "Attempted to generate DSNs. Blocked by: host must be a hostname or IPv4 address."
        )
    if (
        isinstance(port, bool)
        or not isinstance(port, int)
        or not _MIN_PORT <= port <= _MAX_PORT
    ):
        raise InvalidGenerationRequest(
            f"Attempted to generate DSNs. Blocked by: port must be an integer from {_MIN_PORT} "
            f"to {_MAX_PORT}."
        )
    if not isinstance(database, str) or not database:
        raise InvalidGenerationRequest(
            "Attempted to generate DSNs. Blocked by: database must be a non-empty string."
        )


def _lookup_existing(
    names: Sequence[str], caller: str
) -> tuple[dict[str, dict[str, Any]], dict[str, int]]:
    """The stored entries under any of names keyed by name, and the entry count of every
    name that has more than one. Runs inside the lock."""
    try:
        entries = list_secrets()
    except VaultError as exc:
        for name in names:
            audit("generate", name, "error", caller, detail=type(exc).__name__)
        raise
    stored = {entry.get("name"): entry for entry in entries}
    counts = Counter(entry.get("name") for entry in entries)
    existing = {name: stored[name] for name in names if name in stored}
    duplicates = {name: counts[name] for name in names if counts[name] > 1}
    return existing, duplicates


def _refuse_existing(existing: Mapping[str, Any], overwrite: bool, caller: str) -> None:
    """Raise CredentialExists naming every target already stored, unless overwriting."""
    if overwrite or not existing:
        return
    for name in existing:
        audit("generate", name, "exists", caller, detail="mode=create")
    raise CredentialExists(
        f"Attempted to generate {', '.join(repr(n) for n in existing)}. Blocked by: "
        "already stored, and nothing was written. Pass overwrite=True (CLI --rotate) to replace."
    )


def _refuse_unreplaceable(
    existing: Mapping[str, Any], duplicates: Mapping[str, int], caller: str
) -> None:
    """Raise CredentialNotReplaceable when a rotation's write would not replace its item.

    The Secret Service replaces an item only when every attribute matches. A rotation
    writes the name plus the attributes list() shows, so a stored item holding any other
    attribute would stay beside the new one, and a name that already has more than one
    entry cannot be reduced to one by a write. Refuse before any write; nothing is deleted.
    """
    unsafe: list[str] = []
    for name, count in duplicates.items():
        audit("generate", name, "not_replaceable", caller, detail=f"mode=rotate entries={count}")
        unsafe.append(name)
    for name, entry in existing.items():
        if name in duplicates:
            continue
        try:
            stored = stored_attributes(name, caller)
        except VaultError as exc:
            audit("generate", name, "error", caller, detail=type(exc).__name__)
            raise
        if stored is None:
            continue
        actual = {key: value for key, value in stored.items() if key != "application"}
        if actual != {"name": name, **_carried_metadata(entry)}:
            audit("generate", name, "not_replaceable", caller, detail="mode=rotate")
            unsafe.append(name)
    if unsafe:
        raise CredentialNotReplaceable(
            f"Attempted to rotate {', '.join(repr(n) for n in unsafe)}. Blocked by: the stored "
            "entry carries attributes a rotation would not write, or the name already has "
            "more than one entry, so a second item would remain beside the new one. Nothing "
            "was written or removed. Remove the old entry with `pysecrets rm <name>` first "
            "(repeat it until the name is gone when it has several entries), then generate it."
        )


def _carried_metadata(entry: Mapping[str, Any] | None) -> dict[str, Any]:
    """The attributes the keyring lists for an entry being replaced, minus its name.

    A rotation writes the name plus these. Any attribute the item holds beyond them is
    not carried, which is why _refuse_unreplaceable refuses such an item.
    """
    if entry is None:
        return {}
    return {
        key: value
        for key, value in entry.items()
        if key != "name" and value is not None
    }


def _store(name: str, value: str, caller: str, metadata: dict[str, Any]) -> Secret:
    try:
        handle = store_secret_unlocked(name, value, caller, metadata)
    except VaultError as exc:
        audit("generate", name, "error", caller, detail=type(exc).__name__)
        raise
    audit("generate", name, "success", caller)
    return handle


def generate_secret(
    name: str,
    length: int = DEFAULT_LENGTH,
    encoding: str = "urlsafe",
    overwrite: bool = False,
) -> Secret:
    """Generate a random secret, store it under name, and return its handle.

    length counts characters of the stored value. encoding is "urlsafe"
    (base64url alphabet) or "hex". Refuses with CredentialExists when name is
    already stored unless overwrite=True. The value is never returned.
    """
    caller = capture_caller()
    normalized = validate_name(name)
    _require_length_and_encoding(length, encoding)
    mode = "rotate" if overwrite else "create"
    audit(
        "generate",
        normalized,
        "attempt",
        caller,
        detail=f"mode={mode} encoding={encoding}",
    )
    with keyring_write_lock():
        existing, duplicates = _lookup_existing([normalized], caller)
        _refuse_existing(existing, overwrite, caller)
        _refuse_unreplaceable(existing, duplicates, caller)
        return _store(
            normalized,
            _draw(length, encoding),
            caller,
            _carried_metadata(existing.get(normalized)),
        )


def generate_postgres_dsn(
    prefix: str,
    roles: Sequence[str],
    host: str,
    port: int,
    database: str,
    user_prefix: str | None = None,
    overwrite: bool = False,
) -> tuple[Secret, ...]:
    """Generate a DSN with a fresh password per role, stored as <prefix>/<role>-dsn.

    The DSN user is <user_prefix>_<role>, or the role alone without user_prefix.
    Every target name is validated and checked for existence before the first
    write. A backend failure part way through raises GenerationIncomplete naming
    what was stored, what failed and what was not attempted; nothing is removed.
    This does NOT create or alter any PostgreSQL role: a stored DSN cannot
    authenticate until a provisioning step sets the same password on the role.
    """
    caller = capture_caller()
    _require_dsn_request(roles, host, port, database, user_prefix)
    targets = [(validate_name(f"{prefix}/{role}-dsn"), role) for role in roles]
    names = [name for name, _ in targets]
    mode = "rotate" if overwrite else "create"
    for name in names:
        audit(
            "generate", name, "attempt", caller, detail=f"mode={mode} kind=postgres-dsn"
        )
    with keyring_write_lock():
        existing, duplicates = _lookup_existing(names, caller)
        _refuse_existing(existing, overwrite, caller)
        _refuse_unreplaceable(existing, duplicates, caller)
        handles: list[Secret] = []
        for index, (name, role) in enumerate(targets):
            user = f"{user_prefix}_{role}" if user_prefix else role
            dsn = build_postgres_dsn(
                user,
                _draw(DEFAULT_LENGTH, _DSN_PASSWORD_ENCODING),
                host,
                port,
                database,
            )
            try:
                handles.append(
                    _store(name, dsn, caller, _carried_metadata(existing.get(name)))
                )
            except VaultError as exc:
                skipped = tuple(names[index + 1 :])
                for pending in skipped:
                    audit(
                        "generate",
                        pending,
                        "skipped",
                        caller,
                        detail="earlier_target_failed",
                    )
                raise GenerationIncomplete(
                    tuple(handle.name for handle in handles),
                    name,
                    skipped,
                    tuple(role for _, role in targets[index:]),
                    overwrite,
                    type(exc).__name__,
                ) from exc
    return tuple(handles)
