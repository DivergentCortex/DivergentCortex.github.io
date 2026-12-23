# pysecrets Architecture

Architectural specifications and design contracts for the canonical Python secrets module.

## Architectural Objectives

1. Prevent At-Rest Plaintext: Credentials remain stored inside the OS keystore (Linux Secret Service / gnome-keyring) rather than unencrypted environment files or disk configurations.
2. Zero Silent Degeneration: When the keystore is unavailable or locked, operations raise explicit exceptions (`BackendUnavailable`, `CollectionLocked`) instead of quietly writing to fallback plaintext storage.
3. Structurally Leak-Proof Handle: The `Secret` handle object uses `__slots__` without an instance dictionary, never caches decrypted values in memory attributes, and re-fetches credentials on each call to `.reveal()`.
4. Mandatory Audit Trail: All access attempts (get, set, reveal, remove, exec) record structured audit entries with caller stack inspection. The audit API accepts text fields, so call sites must supply credential names and non-value context; the signature itself cannot enforce that.

## Component Layout

```
py/pysecrets/
├── __init__.py           # Re-exports public handle, functions, and exceptions
├── credentials.py        # Orchestration layer and Secret handle class
├── naming.py             # Credential name policy validation (service/purpose)
├── audit.py              # Structured forensic logging with pylogger integration
├── errors.py             # VaultError domain exception hierarchy
├── cli.py                # Command-line interface and bounded subshell execution
├── backends/
│   ├── base.py           # SecretBackend protocol definition
│   └── secretservice.py  # D-Bus Secret Service implementation via secretstorage
├── docs/                 # Documentation suite (README, ARCHITECTURE, INDEX, CHANGELOG)
├── tests/                # Pytest unit and integration test suite
└── proposal/             # Historic design proposals and review transcripts
```

## Layer Responsibilities

### Orchestration Layer (`credentials.py`)

- Manages module-level backend instance caching (`_get_backend()`).
- Coordinates execution flow: `validate_name()` -> `audit(attempt)` -> backend execution -> `audit(outcome)`.
- Defines `Secret`:
  - `__slots__ = ("_backend", "_metadata", "_name")`.
  - `__repr__` and `__str__` return `<Secret <name> REDACTED>`; `__format__` returns `REDACTED`.
  - Prohibits hashing, equality, copy, deepcopy, pickle, and direct byte conversion.

### Backend Layer (`backends/`)

- `base.SecretBackend`: Protocol declaring `get_secret`, `set_secret`, `list_secrets`, and `remove_secret`.
- `secretservice.SecretServiceBackend`: Connects to `org.freedesktop.secrets` via `secretstorage`. When `DBUS_SESSION_BUS_ADDRESS` is unset, it derives `unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus` from the existing per-user socket for initialization and restores the environment afterward. Checks collection lock status upfront and refuses to prompt interactively, preventing unattended process hangs.

### Audit Layer (`audit.py`)

- Dispatches structured audit records through canonical `pylogger`.
- Extracts caller metadata via `capture_caller()` using Python call frame inspection.
- Signature is `audit(event, name, outcome, caller, duration_ms=None, detail=None)`. It accepts strings, so call sites must supply credential names and non-value context; the signature cannot structurally exclude a value.

### Validation Layer (`naming.py`)

- Enforces credential identifier naming constraints: exactly one `/`, one to three lowercase alphanumeric-hyphen tokens per side, 64-character total cap. Underscores are rejected.

### CLI Layer (`cli.py`)

- Provides CLI utilities for operators and administrative scripts.
- Implements `exec`: reveals each named secret into the child's environment, runs the child, drops the parent's references after it returns, and audits launch outcomes. Python cannot zero the strings, and the value remains in the child's environment, including descendants and `/proc/<pid>/environ` for the child's lifetime.
