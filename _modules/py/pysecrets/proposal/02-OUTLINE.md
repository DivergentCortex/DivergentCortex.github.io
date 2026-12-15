# pysecrets - Build Outline

Status: Phase 0 complete, Phase 1 approved. Consolidated 2026-09-03,
incorporating round-1/2/3 review dispositions recorded in
`../docs/CHANGELOG.md`, operator-approved. This document defines exactly how
the module gets written, file by file.

Companion documents: `01-DESIGN.md` (what and why), `03-ROADMAP.md` (in what
order).

---

## 1. Location

**Build here, which is already the final home:**
`/home/savage-henry/projects/modules/py/pysecrets/`

The original plan was to build at `cortex-mcp/pysecrets/` and move the
result into `modules/py/pysecrets/` later. That question was settled by
circumstance: this proposal already lives at `modules/py/pysecrets/`
(`proposal/`, `docs/CHANGELOG.md`), so there is no separate build location in
play. Code is written directly into its final home.

Package layout matches the sibling modules already in `modules/py/`
(`pylogger`, `pydates`) rather than the nested `pysecrets/pysecrets/` shape
this document originally sketched: `pylogger/__init__.py` and
`pylogger/logger.py` sit directly under `modules/py/pylogger/`, not under a
`modules/py/pylogger/pylogger/` package folder. `pysecrets` follows the same
flat convention, confirmed by reading `pylogger/__init__.py`,
`pylogger/logger.py`, and `pydates/__init__.py` directly. Section 2 reflects
this. Operator directive: do not build sibling language modules until this
one is solid.

---

## 2. File tree

```
pysecrets/                        modules/py/pysecrets/, already the final home
  proposal/
    README.md                     reviewer entry point
    01-DESIGN.md                  design proposal
    02-OUTLINE.md                 this file
    03-ROADMAP.md                 phased roadmap
    .reviews/                     recovered review deliverables
  docs/
    CHANGELOG.md                  proposal + module changelog
  __init__.py                     public surface. Re-exports only. Zero logic.
  credentials.py                  Secret handle + get/set/list/remove orchestration
  errors.py                       exception hierarchy
  naming.py                       credential-name policy and validation
  audit.py                        audit logging, caller capture
  cli.py                          command line entry point (Phase 2)
  backends/
    __init__.py                   backend registry
    base.py                       backend Protocol. No implementation.
    secretservice.py              Secret Service / gnome-keyring implementation
  examples/                       Phase 2
    basic_usage.py                the three-line happy path
    mcp_server_wiring.py          how an MCP server consumes it at startup
  tests/
    test_handle_redaction.py
    test_retrieval.py
    test_failure_modes.py
    test_naming.py
    test_audit_no_leak.py
    test_backend_secretservice.py
    integration/                  Phase 2
      test_live_roundtrip.py

INDEX.md, DOCTRINE.md (symlink -> modules/docs/architecture/secrets-doctrine.md)
are Phase 4 work (promotion into the modules repo structural contract) and do
not exist yet. See 03-ROADMAP.md Phase 4.
```

---

## 3. Layering rule

Per `doctrine-modularization`: one responsibility per file, thin entry point,
no logic in the bootstrap.

```
cli.py  ---------> credentials.py ------> backends/base.py (Protocol)
                        |                        ^
                        |                        |
                        v                 backends/secretservice.py
                   audit.py, errors.py, naming.py
```

Dependency direction is one way. `backends/` never imports `credentials.py`.
`errors.py` and `naming.py` import nothing from this package.

---

## 4. File contracts

### 4.1 `__init__.py`

Public surface only. Re-exports and nothing else. No logic, no side effects, no
logger initialization at import time.

```python
from .credentials import Secret, get_secret, set_secret, list_secrets, remove_secret
from .errors import (
    VaultError, CredentialNotFound, BackendUnavailable,
    CollectionLocked, InvalidCredentialName,
)
__all__ = [...]
```

Size budget: under 30 lines.

### 4.2 `errors.py`

Exception hierarchy. Imports nothing from this package.

```python
class VaultError(Exception): ...
class BackendUnavailable(VaultError): ...
class CollectionLocked(VaultError): ...
class CredentialNotFound(VaultError): ...
class InvalidCredentialName(VaultError): ...
class AuditWriteFailed(VaultError): ...
```

Every exception message states what was attempted, what blocked it, and the
correct action. A bare message is a defect. No exception message ever contains
a credential value, a prefix of one, or its length.

Size budget: under 60 lines.

### 4.3 `naming.py`

Credential-name policy. Mitigates risk R4 (attribute metadata is stored
unencrypted and is searchable without unlocking).

```python
NAME_PATTERN = r"^[a-z0-9][a-z0-9-]*/[a-z0-9][a-z0-9-]*$"

def validate_name(name: str) -> str:
    """Return the normalized name or raise InvalidCredentialName."""
```

Rules enforced:
- exactly one `/`, forming `<service>/<purpose>`
- lowercase, alphanumeric and hyphen only
- length bounds
- rejects names that look like they encode an identity or a value

Size budget: under 80 lines.

### 4.4 `audit.py`

Audit logging. Wraps the canonical `pylogger` module. Does NOT hand-roll a
logger - that is a review-gate defect per `doctrine-logging`.

```python
def audit(event: str, name: str, outcome: str,
          caller: str, duration_ms: int | None = None,
          detail: str | None = None) -> None:

def capture_caller(skip: int = 2) -> str:
    """Module and function that called into pysecrets, from the stack frame."""
```

Log destination: `logs/pysecrets.log`, CMTrace format, size-rotated per fleet
logging doctrine. Log directory derived at runtime from the module root, never
hardcoded.

Hard rule: `audit()` receives a credential NAME. It has no parameter capable of
carrying a value. The function signature itself makes leaking impossible.

Events emitted: `lookup_attempt`, `lookup_hit`, `lookup_miss`, `reveal`,
`set`, `remove`, `backend_unavailable`, `collection_locked`, `name_rejected`.

Size budget: under 120 lines.

### 4.5 `backends/base.py`

The backend contract. A Protocol, no implementation.

```python
class SecretBackend(Protocol):
    name: str
    def available(self) -> bool: ...
    def get(self, name: str) -> bytes: ...
    def set(self, name: str, value: bytes, metadata: dict) -> None: ...
    def list(self) -> list[dict]: ...          # metadata only, never values
    def remove(self, name: str) -> None: ...
```

`list()` returning metadata only is enforced at the contract level, so no
backend can be written that leaks values through the listing path.

Size budget: under 60 lines.

### 4.6 `backends/secretservice.py`

The only backend in v1. Talks to `org.freedesktop.secrets` via `secretstorage`,
pinned directly to that library rather than the higher-level `keyring`
package (`../docs/CHANGELOG.md` 2026.08.17.002): `keyring` auto-selects
backends and can silently fall through to a plaintext-file backend on some
configurations, exactly the failure this module exists to prevent. Pinned
version: `secretstorage` 3.5.0, confirmed installed on this host.

Responsibilities:
- connect, and before any value-touching call, check the collection's
  `Locked` property and raise `CollectionLocked` immediately if true
- never call `Collection.unlock()` or `Item.unlock()` anywhere in this file.
  There is no no-prompt flag on `org.freedesktop.Secret.Service.Unlock()`;
  that mechanism does not exist (corrected per `../docs/CHANGELOG.md`
  2026.08.17.002, Finding 3; see `01-DESIGN.md` risk R2 for the full
  correction). `Unlock()` returns `(unlocked_paths, prompt_path)`; if
  `prompt_path` is non-null, driving the `Prompt` interface and waiting on
  its `Completed` signal is the hang. This backend never drives it, because
  it never calls the methods that would.
- verified at implementation time against the installed `secretstorage`
  3.5.0 source (`collection.py`, `item.py`, `util.py`): `Item.get_secret()`,
  `Item.set_secret()`, and `Collection.create_item()` all call
  `ensure_not_locked()` first, which raises `LockedException` from the
  `Locked` property read alone, with no prompt involved. Only
  `Collection.unlock()` / `Item.unlock()` call `unlock_objects()`, the one
  function that can invoke `exec_prompt()`. Neither is called anywhere in
  this backend, so the hang path is structurally absent, not merely avoided
  by a flag.
- map Secret Service attributes to and from the schema in `01-DESIGN.md` 5.4
  (no `owner` attribute, cut per R4, see `01-DESIGN.md` 5.4)
- translate every `secretstorage` exception into a `VaultError` subclass

Never logs. Never prints. Raises, and lets `credentials.py` handle audit.

Size budget: under 200 lines.

### 4.7 `credentials.py`

Orchestration and the `Secret` handle. The core file.

```python
class Secret:
    __slots__ = ("_name", "_metadata", "_backend")  # no __dict__, nothing to vars()

    # name and metadata are plain slots: they are not secret. The
    # credential VALUE is never stored as an instance attribute anywhere
    # on this class, in any form (this is the highest-leverage fix from
    # review round 2, `../docs/CHANGELOG.md` 2026.08.17.002): reveal()
    # re-fetches from the backend on every call instead of caching. That
    # single property makes vars(), __dict__, pickle, and deepcopy safe by
    # construction rather than requiring each to be patched individually.

    name: str          # property, reads self._name
    metadata: dict      # property, reads self._metadata (no `exists`, see 01-DESIGN.md 5.7)

    def reveal(self) -> str: ...        # the ONE materialization point. Re-fetches every call.
    def __str__(self) -> str: ...       # "<Secret NAME REDACTED>"
    def __repr__(self) -> str: ...      # "<Secret NAME REDACTED>"
    def __format__(self, spec) -> str:  # "REDACTED"
    def __bytes__(self) -> bytes: ...   # raises, does not leak
    def __eq__(self, other) -> bool: ...# raises, prevents oracle comparison
    __hash__ = None                     # explicit, not the accident of defining __eq__
                                         # without __hash__ (`../docs/CHANGELOG.md`
                                         # 2026.08.17.002): a credential handle being
                                         # unhashable and unusable as a dict key is
                                         # correct, not a defect.
    def __reduce_ex__(self, protocol): ...  # raises TypeError, no pickling
    def __copy__(self): ...                 # raises TypeError
    def __deepcopy__(self, memo): ...       # raises TypeError
    # Traceback locals capture (a debugger or unhandled-exception dump showing
    # this Secret instance's repr, which is already redacted, but showing raw
    # `_name`/`_metadata`/`_backend` if something walks frame locals directly)
    # remains open and unfixable without a C extension. Documented, not solved.

def get_secret(name: str) -> Secret: ...     # ALWAYS raises CredentialNotFound if absent
def set_secret(name: str, value: str, metadata: dict | None = None) -> None: ...
def list_secrets() -> list[dict]: ...
def remove_secret(name: str) -> None: ...
```

`Secret.exists` from the original 5.3 sketch is removed entirely (resolves the
5.3-vs-5.7 contradiction, `../docs/CHANGELOG.md` 2026.08.17.002). There is no
handle for a nonexistent credential. `get_secret()` raises `CredentialNotFound`
instead of returning one. Existence-checking without touching a value is what
`list_secrets()` is for.

Redaction covers `__str__`, `__repr__`, `__format__`, `__bytes__`, and `__eq__`.
The last two are deliberate: `bytes(sec)` is an obvious leak path, and `==`
against a string is a value oracle. Both raise instead. Beyond the outline's
original list, the security review (Finding 2, `../docs/CHANGELOG.md`
2026.08.17.002) named further leak paths this class closes: `vars()`/`__dict__`
(closed by `__slots__`), `pickle`/`copy`/`deepcopy` (closed by the raising
overrides above).

Every public function: validate name, audit attempt, call backend, audit
outcome, return or raise. No fallback on backend failure.

Size budget: under 250 lines. If it exceeds that, split the handle into its own
file.

### 4.8 `cli.py`

Thin argument parsing over `credentials.py`. Holds no logic.

| Command | Notes |
|---|---|
| `pysecrets set <name>` | Value read from TTY with echo disabled. Never argv, never env. |
| `pysecrets list` | Names and metadata. |
| `pysecrets status <name>` | Exists, rotated date, age. |
| `pysecrets rm <name>` | Confirms first. |

Exit codes: 0 success, 1 not found, 2 backend unavailable, 3 invalid name.

Size budget: under 150 lines.

---

## 5. Mandatory constraints

1. **Use `pylogger`.** No hand-rolled logging. Hand-rolled diverges from the
   fleet CMTrace format.
2. **No emojis, no em dashes, no unicode decoration** in code, output, or logs.
3. **`audit()` cannot accept a value.** Enforced by signature.
4. **No MCP tool ships in v1.** Library only.
5. **No fallback path exists in the codebase at all.** Not disabled, not
   feature-flagged. Absent. A fallback that exists can be re-enabled by a future
   agent that does not know why it was disabled, which is precisely how the
   git-pulse failure persisted.
6. **No sibling language module** until this one is solidified.

---

## 6. What must NOT exist

- Any function returning a credential value that is not `Secret.reveal()`
- Any code path writing a credential to disk outside the keystore
- Any log call taking a value parameter
- Any environment-variable fallback
- Any `.env` file read
- Any MCP tool definition
