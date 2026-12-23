# pysecrets

Canonical OS-backed secret management, handle-based credential access, and zero-leak audit logging for Python fleet services.

## Loading Contract

Python modules across the fleet use the two-step loading pattern anchored by `pypaths`:

```python
from pypaths import add_module_path; add_module_path("pysecrets")
from pysecrets import (
    Secret,
    get_secret,
    set_secret,
    list_secrets,
    remove_secret,
    VaultError,
    BackendUnavailable,
    CollectionLocked,
    CredentialNotFound,
    InvalidCredentialName,
    AuditWriteFailed,
)
```

Direct package import:

```python
import pysecrets
```

## API Reference

### get_secret(name: str) -> Secret

Retrieves a credential handle for the specified secret name.

Parameters:
- `name`: Credential identifier adhering to the canonical `service/purpose` format (e.g. `github/api-token`). Each side is one to three lowercase alphanumeric-hyphen tokens; the total is capped at 64 characters and underscores are rejected.

Behavior:
- Validates name formatting using `validate_name()`.
- Logs the retrieval attempt to the audit log.
- Returns a `Secret` handle instance without caching the raw credential value.
- Raises `CredentialNotFound` if the secret does not exist in the backend.
- Raises `BackendUnavailable` if the Secret Service backend is unreachable.
- When `DBUS_SESSION_BUS_ADDRESS` is unset, the backend derives the per-user session bus address (`unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus`) for the duration of initializing `secretstorage` when that socket exists, then restores the environment. A client spawned without session variables still reaches the keyring, matching `tssecrets`.
- Raises `CollectionLocked` if the key collection is locked; it never waits on a prompt. The only wait in pysecrets is the 30 second write-lock wait of the writers.

### set_secret(name: str, value: str, metadata: dict | None = None) -> None

Stores or updates a secret in the backend.

Parameters:
- `name`: Credential identifier in `service/purpose` format.
- `value`: Raw secret string to store.
- `metadata`: Optional dictionary of non-secret attributes.

Behavior:
- Audits the store operation.
- Persists the secret to the OS keyring backend, under the pysecrets write lock shared by every pysecrets writer.
- Waits for that lock for at most 30 seconds, the one wait pysecrets has; raises `BackendUnavailable` when the wait expires or the lock cannot be taken (the user's `/run/user/<uid>` directory is missing, the lock file belongs to another user).
- Returns `None`; call `get_secret()` when a handle is needed.

### list_secrets() -> list[dict]

Lists stored credentials. Each entry is the backend's name-and-metadata mapping; values are never returned. There is no pattern argument.

### remove_secret(name: str) -> None

Deletes the specified secret from the backend, under the same write lock and with the same bounded wait and `BackendUnavailable` as `set_secret`. Returns `None`; a missing credential is not a silent success.

### generate_secret(name, length=36, encoding="urlsafe", overwrite=False) -> Secret

Generates a random secret with Python's `secrets` module, stores it under `name` through `set_secret`, and returns a redacting `Secret` handle. The value is never returned, printed, logged or audited.

- `length` counts characters of the stored value (22 to 1024 for `urlsafe`, 32 to 1024 for `hex`; at least 128 bits).
- `encoding` is `"urlsafe"` (base64url alphabet) or `"hex"`.
- Raises `CredentialExists` when `name` is already stored, unless `overwrite=True`. Raises `InvalidGenerationRequest` for an unacceptable `length` or `encoding`, and `InvalidCredentialName` for a bad name.

### generate_postgres_dsn(prefix, roles, host, port, database, user_prefix=None, overwrite=False) -> tuple[Secret, ...]

Generates a fresh 36-character urlsafe password for each role and stores `postgresql://user:password@host:port/database` as `<prefix>/<role>-dsn`. The user is `<user_prefix>_<role>`, or the role name alone without `user_prefix`; user, password and database are percent-encoded. Every target name is validated and checked before the first write.

This does **not** create or change any PostgreSQL role and opens no database connection: a stored DSN cannot authenticate until a provisioning step sets the same password on the role. A backend failure part way through raises `GenerationIncomplete` naming what was stored, what failed and what was not attempted; nothing is removed. See `CONTRACT.md`, Generation.

### Secret Handle Class

`Secret` is a handle pointing to a stored credential. It prevents accidental stringification leaks:
- Uses `__slots__ = ("_backend", "_metadata", "_name")` to disallow `__dict__` introspection.
- Does not cache the credential value; `reveal()` re-fetches every time.
- `.reveal() -> str`: Fetches the credential from the backend on demand on every call. It is the one audited materialization point.
- `repr(sec)` and `str(sec)` return `<Secret <name> REDACTED>`; `f"{sec}"` returns `REDACTED`.
- `bytes(sec)`, `sec == other`, hashing, copying, deepcopying and pickling raise instead of exposing or retaining the value.
- A debugger or traceback walking frame locals directly is outside this class's control.

### Exceptions

- `VaultError(Exception)`: Base exception for all pysecrets errors.
  - `BackendUnavailable(VaultError)`: Backend keystore cannot be reached or D-Bus is inactive, or a writer could not take the write lock (it waited 30 seconds, or the lock file or its runtime directory is unusable).
  - `CollectionLocked(VaultError)`: Keystore collection is locked; pysecrets never hangs on a prompt (the write-lock wait is its one bounded wait).
  - `CredentialNotFound(VaultError)`: Requested secret does not exist.
  - `InvalidCredentialName(VaultError)`: Secret name fails validation rules.
  - `CredentialExists(VaultError)`: Generation refused because a target name is already stored.
  - `CredentialNotReplaceable(CredentialExists)`: A rotation was refused because the stored entry carries attributes the write would not carry, or the name has more than one entry; nothing is written or removed, remove the entry with `pysecrets rm` first.
  - `InvalidGenerationRequest(VaultError)`: A generation parameter (length, encoding, roles, host, port, database, user prefix) is not acceptable.
  - `GenerationIncomplete(VaultError)`: A multi-credential generation stopped part way; `stored`, `failed` and `not_attempted` hold names only.
  - `AuditWriteFailed(VaultError)`: Reserved for a future audit sink that must treat a write failure as fatal; no current call site raises it.

## CLI Usage

`pysecrets` provides a CLI entry point:

Run from `~/projects/modules/py` (or wherever `pysecrets` is importable). There is no `get` subcommand: values are never printed.

```bash
python3 -m pysecrets.cli set github/token        # prompts for the value, input hidden
python3 -m pysecrets.cli list                    # names and metadata only
python3 -m pysecrets.cli status github/token     # metadata for one credential
python3 -m pysecrets.cli rm github/token         # confirms before removing
python3 -m pysecrets.cli exec --env GITHUB_TOKEN=github/token -- my_command
python3 -m pysecrets generate secret github/token [--length 36] [--encoding urlsafe|hex] [--rotate]
python3 -m pysecrets generate dsn --prefix palimpsest-v7 --roles owner engine reader control \
    --host 127.0.0.1 --port 5432 --database palimpsest_v7 --user-prefix palimpsest_v7 [--rotate]
```

`generate` stores a random value without ever showing it and prints only `Stored <name>.`. Without `--rotate` it refuses an existing name (exit code 4); `--rotate` replaces. Exit codes: `0` success, `1` not found, `2` backend unavailable or generation incomplete, `3` invalid name, `4` already exists, `5` invalid generation request.

`exec` injects each `--env VAR=name` credential into the command's environment; `--env` is repeatable.

## Security & Architecture Guarantees

- No MCP Tool Leak: `pysecrets` exposes no MCP tool surface that returns raw credentials.
- Zero Silent Fallbacks: Failures never degrade to insecure plaintext storage.
- Audited Access: Every retrieval, storage, and removal event writes an audit record with timestamp and caller context. The trail is audited, not enforced immutable: the `chattr +a` attempt fails without `CAP_LINUX_IMMUTABLE` on this host, and a file created by later rotation is not re-hardened in the same process. The module contract records this limit.
