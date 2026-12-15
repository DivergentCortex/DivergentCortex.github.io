"""credentials.py - the Secret handle and get/set/list/remove orchestration.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

Every public function: validate name, audit attempt, call backend, audit
outcome, return or raise. No fallback on backend failure anywhere in this
file: BackendUnavailable, CollectionLocked, CredentialNotFound, and
InvalidCredentialName always propagate to the caller.

Mid-flight backend loss: a consumer holding an already-open connection when
the backend becomes unreachable is a caller-lifecycle concern, not this
module's. Every function here raises correctly and consistently once the
backend is confirmed unreachable; it does not manage a consuming server's
shutdown sequence. A server that wants in-flight requests holding an
already-revealed value to finish while refusing new reveal() calls
implements that in its own shutdown path.
"""
from __future__ import annotations

import time
from typing import Never

from .audit import audit, capture_caller
from .backends.base import SecretBackend
from .backends.secretservice import SecretServiceBackend
from .errors import CredentialNotFound, VaultError
from .lock import keyring_write_lock
from .naming import validate_name

__all__ = ["Secret", "get_secret", "list_secrets", "remove_secret", "set_secret"]

_backend_instance: SecretBackend | None = None


def _get_backend() -> SecretBackend:
    global _backend_instance
    if _backend_instance is None:
        _backend_instance = SecretServiceBackend()
    return _backend_instance


class Secret:
    """A handle to a stored credential. Never holds the raw value.

    __slots__ forbids a __dict__, so vars(sec) and sec.__dict__ have nothing
    to return. _name and _metadata are not secret; the credential VALUE is
    never assigned to an instance attribute anywhere on this class, in any
    form: reveal() re-fetches from the backend on every call instead of
    caching, the highest-leverage fix from review round 2.
    """

    __slots__ = ("_backend", "_metadata", "_name")

    def __init__(self, name: str, metadata: dict, backend: SecretBackend) -> None:
        self._name = name
        self._metadata = metadata
        self._backend = backend

    @property
    def name(self) -> str:
        return self._name

    @property
    def metadata(self) -> dict:
        return dict(self._metadata)

    def reveal(self) -> str:
        """The ONE materialization point. Audited. Re-fetches every call."""
        caller = capture_caller()
        start = time.monotonic()
        audit("reveal", self._name, "attempt", caller)
        try:
            raw = self._backend.get(self._name)
        except VaultError as exc:
            audit("reveal", self._name, "error", caller, detail=type(exc).__name__)
            raise
        duration_ms = int((time.monotonic() - start) * 1000)
        audit("reveal", self._name, "success", caller, duration_ms=duration_ms)
        return raw.decode("utf-8")

    def __str__(self) -> str:
        return f"<Secret {self._name} REDACTED>"

    def __repr__(self) -> str:
        return f"<Secret {self._name} REDACTED>"

    def __format__(self, format_spec: str) -> str:
        return "REDACTED"

    def __bytes__(self) -> Never:
        raise TypeError(
            "Secret does not support bytes(). Call reveal() and encode "
            "explicitly if a byte value is genuinely required."
        )

    def __eq__(self, other: object) -> Never:
        raise TypeError(
            "Secret does not support equality comparison: it would let a "
            "caller guess a stored value one comparison at a time. Call "
            "reveal() and compare the returned string explicitly if this is "
            "genuinely required."
        )

    # Defining __eq__ without __hash__ makes Python set __hash__ = None
    # automatically. Stated here explicitly rather than left as that
    # accident: a credential handle being unhashable and unusable as a dict
    # key is correct, not a defect. Nothing should be keying collections on
    # credential identity through this object.
    __hash__ = None  # type: ignore[assignment]

    def __reduce_ex__(self, protocol: int) -> Never:
        raise TypeError("Secret cannot be pickled.")

    def __copy__(self) -> Never:
        raise TypeError("Secret cannot be copied.")

    def __deepcopy__(self, memo: dict) -> Never:
        raise TypeError("Secret cannot be deepcopied.")

    # Traceback locals capture (a debugger or unhandled-exception dump
    # walking frame locals directly, bypassing __repr__ entirely) remains
    # open and unfixable without a C extension. Documented, not solved.


def get_secret(name: str) -> Secret:
    """Return a Secret handle for name. ALWAYS raises CredentialNotFound if
    name does not exist: there is no handle for a nonexistent credential."""
    caller = capture_caller()
    start = time.monotonic()
    normalized = validate_name(name)
    audit("lookup_attempt", normalized, "attempt", caller)
    try:
        backend = _get_backend()
        entries = backend.list()
    except VaultError as exc:
        audit("lookup_attempt", normalized, "error", caller, detail=type(exc).__name__)
        raise
    match = next((e for e in entries if e.get("name") == normalized), None)
    duration_ms = int((time.monotonic() - start) * 1000)
    if match is None:
        audit("lookup_miss", normalized, "not_found", caller, duration_ms=duration_ms)
        raise CredentialNotFound(
            f"Attempted to look up credential '{normalized}'. Blocked by: "
            "no credential exists under that name. Store it first with "
            "set_secret()."
        )
    audit("lookup_hit", normalized, "success", caller, duration_ms=duration_ms)
    return Secret(normalized, dict(match), backend)


def set_secret(name: str, value: str, metadata: dict | None = None) -> None:
    """Store value under name. No fallback: any backend failure raises.

    Holds the keyring write lock, so a concurrent generate_secret cannot check the
    name absent and then replace this value without noticing it.
    """
    caller = capture_caller()
    normalized = validate_name(name)
    with keyring_write_lock():
        store_secret_unlocked(normalized, value, caller, metadata)


def store_secret_unlocked(
    name: str, value: str, caller: str, metadata: dict | None = None
) -> Secret:
    """Write one already-validated name and return its handle. Package-internal.

    The caller must hold keyring_write_lock(): set_secret does, and generation holds it
    across its existence check and its writes. Audited exactly as set_secret always was.
    """
    start = time.monotonic()
    meta = dict(metadata) if metadata else {}
    audit("set", name, "attempt", caller)
    try:
        backend = _get_backend()
        backend.set(name, value.encode("utf-8"), meta)
    except VaultError as exc:
        audit("set", name, "error", caller, detail=type(exc).__name__)
        raise
    duration_ms = int((time.monotonic() - start) * 1000)
    audit("set", name, "success", caller, duration_ms=duration_ms)
    return Secret(name, {"name": name, **meta}, backend)


def stored_attributes(name: str, caller: str) -> dict[str, str] | None:
    """Every attribute stored on the item under an already-validated name, or None.

    Package-internal and read-only: generation uses it to see whether a rotation's write
    would match the stored item's attributes. It never reads the secret.
    """
    audit("lookup_attempt", name, "attempt", caller, detail="attributes")
    try:
        found = _get_backend().attributes(name)
    except VaultError as exc:
        audit("lookup_attempt", name, "error", caller, detail=type(exc).__name__)
        raise
    audit("lookup_attempt", name, "success", caller, detail="attributes")
    return found


def list_secrets() -> list[dict]:
    """Names and metadata for every stored credential. Never a value."""
    caller = capture_caller()
    audit("lookup_attempt", "*", "attempt", caller)
    try:
        backend = _get_backend()
        entries = backend.list()
    except VaultError as exc:
        audit("lookup_attempt", "*", "error", caller, detail=type(exc).__name__)
        raise
    audit("lookup_attempt", "*", "success", caller, detail=f"count={len(entries)}")
    return entries


def remove_secret(name: str) -> None:
    """Remove the credential stored under name. No fallback on failure."""
    caller = capture_caller()
    normalized = validate_name(name)
    with keyring_write_lock():
        audit("remove", normalized, "attempt", caller)
        try:
            backend = _get_backend()
            backend.remove(normalized)
        except VaultError as exc:
            audit("remove", normalized, "error", caller, detail=type(exc).__name__)
            raise
        audit("remove", normalized, "success", caller)
