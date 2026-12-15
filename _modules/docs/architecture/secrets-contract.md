# Secrets Module Technical Contract

`cortex-toolbox:secrets-standards` owns fleet credential policy,
`cortex-toolbox:module-standards` owns consumption, and
`cortex-toolbox:logging-standards` owns operational records. This contract
describes pysecrets API behavior, guarantees and explicitly limited threat
coverage, not a competing policy source. Python `py/pysecrets` is the reference.
`ts/tssecrets` is the only sibling-language implementation; see
[TypeScript implementation](#typescript-implementation). Phase 6 of
`py/pysecrets/proposal/03-ROADMAP.md` retains the proposed expansion path for the others.

## Purpose

pysecrets exists to make a stored credential retrievable without ever having
to sit in a plaintext file at rest, and to make every retrieval leave a
record naming which code path touched it. It is not a secrets manager in the
enterprise sense: it stores nothing itself. It is a handle-based API over the
OS keystore (Secret Service / gnome-keyring) plus an audit trail whose callers
supply credential names and non-value context only. The audit API accepts text;
it does not structurally prevent a caller from supplying a secret.

## Why Secrets Are A Standard

Before pysecrets, fleet credentials lived in plaintext files at mode 600,
one per service, with no audit trail and nothing structurally preventing a
value from being read into an agent's context window. The `doctrine-secrets`
skill solved credential DELIVERY (one file, one wrapper, one registration
writer, rotation touches one file) but never addressed at-rest protection or
containment: its answer to storage was a plaintext file with a permission
bit set. Two dead PATs sat inline in four client configs for a month with no
rotation path before that skill existed to catch it, and the git-pulse
incident (`py/pysecrets/proposal/01-DESIGN.md` section 1.1) is the direct
motivation for this module's two hard rules: no silent fallback to a weaker
path under any framing, and every credential operation leaves an audit
record naming the caller.

## The Invariant

**No MCP tool returns a credential value, and none can be configured to.**

This is enforced structurally, not by policy: pysecrets ships no MCP tool
surface at all, so a value cannot cross the MCP tool-result channel into a
model's context by that path.

State this precisely, because the narrower claim is the honest one. What the
module actually closes: accidental leaks through MCP plumbing (no tool
exists to return a value), and accidental stringification leaks (an
f-string, a log line, or a stray `print(sec)` redacts instead of printing
the raw value). What it does not close: a process, agent, or human
deliberately calling `.reveal()` and doing whatever it wants with the
result. Any agent with code execution can run
`from pysecrets import get_secret; print(get_secret(name).reveal())` and the
value lands in its own context window. Writing and executing code is normal
agent operation on this fleet, not a compromise scenario. This is a
process-isolation gap, and pysecrets does not paper over it: the boundary is
the Secret Service's own trust model (any process running as this user can
reach the vault), not something a Python-side handle can enforce.

The only architecture that would create a real process-isolation boundary is
a broker daemon running as a separate UID, reachable over a Unix domain
socket, using `SO_PEERCRED` to check the calling process's UID/PID before
answering. That is named here as a future path, not built: it earns its cost
only once this fleet runs consumers under different UIDs or real container
isolation, and until then it is its own failure mode (broker down becomes a
distinct failure from Secret Service down) layered on top of the one this
module already has to handle.

## Naming Convention

Credential names take the shape `<service>/<purpose>`: exactly one `/`,
each side one to three lowercase alphanumeric-hyphen tokens, enforced by
`naming.py`'s `NAME_PATTERN`:

```python
NAME_PATTERN = re.compile(
    r"^[a-z0-9]+(?:-[a-z0-9]+){0,2}/[a-z0-9]+(?:-[a-z0-9]+){0,2}$"
)
```

Total name length is capped at 64 characters. `validate_name()` runs before
any backend call, so a malformed name never reaches the Secret Service.

The cap at three tokens per side is a direct rejection of the bad example
this rule exists to prevent: `github/pat-personal-main-account` (four
purpose tokens) reads as an encoded identity, not a service/purpose pair.
Secret Service attributes are stored unencrypted and are searchable without
unlocking the collection, so the name itself is information. Names describe
the SERVICE and PURPOSE only. They never encode an identity, an account, or
a value.

## Mandatory Usage

Credential handling is LOCKED to pysecrets, the same way date conversion is
locked to the dates module and logging is locked to the logger module. There
is no other approved path for reading, writing, or listing a fleet
credential.

A plaintext `.env` file, a hardcoded value in source, an inline
`os.environ` read of a credential-shaped variable, or any credential
handling that does not go through this module is a P0 defect, exactly as an
inline date conversion outside ingestion or a hand-rolled logger is a P0
defect elsewhere in this doctrine set. Reviewers: a credential value read,
printed, or logged by anything other than `Secret.reveal()`'s own audited
path is a P0 finding, not a style note.

## Canonical Secrets Behavior

pysecrets provides:

- a handle-based retrieval API that redacts on every stringification path
  and re-fetches from the backend on every `reveal()` call instead of
  caching the value on the instance
- name validation before any backend call
- an audit log entry on every operation, naming the credential and the
  calling module, never the value
- no fallback path anywhere in the source: a caller that cannot reach the
  credential store gets an exception, never a weaker substitute

## API

```python
from pysecrets import get_secret, set_secret, list_secrets, remove_secret, Secret
from pysecrets import (
    VaultError, BackendUnavailable, CollectionLocked,
    CredentialNotFound, InvalidCredentialName,
)

def get_secret(name: str) -> Secret: ...
    # Always raises CredentialNotFound if name does not exist. There is no
    # handle for a nonexistent credential.

def set_secret(name: str, value: str, metadata: dict | None = None) -> None: ...

def list_secrets() -> list[dict]: ...
    # Names and metadata. Never a value.

def remove_secret(name: str) -> None: ...
```

```python
class Secret:
    name: str        # property
    metadata: dict    # property, a copy

    def reveal(self) -> str: ...
        # The ONE materialization point. Audited. Re-fetches from the
        # backend on every call; the raw value is never stored as an
        # instance attribute in any form.
```

`str(sec)`, `repr(sec)`, and `f"{sec}"` all return a redacted marker.
`bytes(sec)` and `sec == other` raise instead of returning a value:
`bytes(sec)` is an obvious leak path, and `==` against a plaintext string is
a value oracle. `Secret` also has no `__dict__` (`__slots__`), no working
`__hash__`, and raises on pickling, copying, and deepcopying.

### CLI

```
pysecrets set <name>                Prompts for the value via getpass. Never a CLI argument.
pysecrets list                      Names and metadata. Never values.
pysecrets status <name>             Metadata for one credential.
pysecrets rm <name>                 Confirms, then removes.
pysecrets generate secret <name> [--length N] [--encoding urlsafe|hex] [--rotate]
                                     Generates and stores a random value. Prints only the name.
pysecrets generate dsn --prefix P --roles R [R ...] --host H --port N --database D
                       [--user-prefix U] [--rotate]
                                     Generates and stores <P>/<role>-dsn for each role.
pysecrets exec --env VAR=name [--env VAR=name ...] -- <command...>
                                     Reveals each named secret into the
                                     CHILD process environment only, then
                                     runs the command.
```

Exit codes: `0` success, `1` credential not found, `2` backend unavailable
(`generate` also uses it for an incomplete multi-credential run), `3` invalid
name, `4` generation refused because a target already exists or a rotation
cannot replace its entry (`CredentialNotReplaceable`), `5` invalid
generation request. `python3 -m pysecrets <verb>` and `python3 -m pysecrets.cli
<verb>` are the same entry point.

`exec` closes two things `doctrine-secrets`' plaintext-env-file pattern
never did: no plaintext credential ever sits on disk, and every non-Python
resolution now passes through the same audited chokepoint as Python
consumers. It does not improve two things, and this contract states them rather
than letting the improvements above be assumed to cover them: once the
value is in the child's environment, any process the child itself spawns
inherits it by default POSIX semantics, and `/proc/<pid>/environ` stays
readable by any process running as this same user for the child's entire
lifetime, not merely at exec time. Neither is a regression against the
plaintext-file pattern `exec` replaces; neither is an improvement on that
axis either.

## Generation

```python
from pysecrets import generate_secret, generate_postgres_dsn

def generate_secret(
    name: str, length: int = 36, encoding: str = "urlsafe", overwrite: bool = False,
) -> Secret: ...

def generate_postgres_dsn(
    prefix: str, roles: Sequence[str], host: str, port: int, database: str,
    user_prefix: str | None = None, overwrite: bool = False,
) -> tuple[Secret, ...]: ...
```

**The value never leaves the process and the keyring.** A generated value is
drawn with Python's `secrets` module, passed to the same audited write
`set_secret` uses, and referenced by nothing else. It is never written to stdout, stderr, a log or audit line, an
exception message, argv, a file or the environment, and neither function returns
it: both return redacting `Secret` handles (the CLI prints `Stored <name>.`).
Python cannot zero a `str`, so the value sits in process memory until it is
collected; a debugger or traceback walking frame locals is outside this
guarantee, as for `reveal()`.

**generate_secret.** `length` counts characters of the stored value. `urlsafe`
is the base64url alphabet (6 bits per character, 22 to 1024 characters) and
`hex` is lowercase hexadecimal (4 bits per character, 32 to 1024 characters);
the floor is 128 bits. A length or encoding outside that raises
`InvalidGenerationRequest`; a name that fails `validate_name` raises
`InvalidCredentialName`. Both raise before any lookup or write.

**generate_postgres_dsn.** Each role gets its own 36-character urlsafe password
and the value `postgresql://<user>:<password>@<host>:<port>/<database>`, stored
as `<prefix>/<role>-dsn`. `<user>` is `<user_prefix>_<role>` when `user_prefix`
is given and the role alone otherwise, so a consumer that requires the DSN user
to equal the PostgreSQL role name (palimpsest-v7 `ops/provision.py`) is served by
`user_prefix="palimpsest_v7"`. `user`, `password` and `database` are percent
encoded with no safe characters, so a reserved character cannot change the URL.
Roles are lowercase letters and digits, unique, and at least one; `host` is a
hostname or IPv4 address (a unix-socket DSN is not generated); `port` is 1 to
65535. A role set whose `<prefix>/<role>-dsn` names fail `validate_name` raises
`InvalidCredentialName` before any write.

**It does NOT change any PostgreSQL role.** `generate_postgres_dsn` opens no
database connection and issues no SQL. A stored DSN cannot authenticate until a
provisioning step sets the same password on the role (palimpsest-v7
`ops/provision.py --set-passwords` reads each DSN and runs `ALTER ROLE`).

**Existing names and the race.** With `overwrite=False` (CLI without
`--rotate`) generation raises `CredentialExists`, naming every target already
stored, before it writes anything, and the stored values are untouched. With
`overwrite=True` (CLI `--rotate`) existing targets are replaced and missing ones
are created. The Secret Service has no create-if-absent call, so every pysecrets
writer (`set_secret`, `remove_secret`, `generate_secret`,
`generate_postgres_dsn` and the `set`, `rm` and `generate` verbs) takes one
cross-process `flock`, and a generator holds it across its existence check as
well as its writes. A generator therefore never replaces a value another
pysecrets writer stored between its check and its write; the other writer lands
before the check or after the generator's write. The lock file is
`/run/user/<uid>/pysecrets-<uid>.lock`, always: it follows the user id, never an
environment variable and never an import-time directory check, so every process of
one user shares it whenever it started. There is no `/tmp` fallback: when the
user's runtime directory is absent the lock cannot be taken and the writer
refuses. The file is created mode 600, opened with `O_NOFOLLOW`, and refused when
another user owns it. A writer waits for the lock at most 30 seconds, polling
without blocking; this is the only wait pysecrets has (a locked keyring still
raises `CollectionLocked` at once and never waits on a prompt). When the wait
expires, or the lock is otherwise unusable, the writer raises `BackendUnavailable`
naming the lock path and the wait (exit code 2, with an audit line
`event=write_lock`) and nothing is written. The lock does not cover other keyring
clients (seahorse, `secret-tool`) or a process that bypasses pysecrets.

**What a rotation keeps, and what it refuses.** pysecrets deletes nothing on a
write: `set_secret` and the `set` verb keep their replace semantics (a silent
overwrite of the same attribute set) and now run under the shared write lock described
above, so they can raise `BackendUnavailable` where they could not before. The Secret Service
replaces an item only when every attribute equals the new item's, so an item stored
with other attributes would stay beside the new one and a later search could return
the stale value. A rotation (`overwrite=True`, `--rotate`) writes exactly these
attributes: `application` (`cortex-fleet`), `name`, and the attributes `list()`
shows for the entry, which today is `rotated` when it is set. It keeps `rotated`; it
drops nothing it can see, and it never changes `application` or `name`. Before any
write it reads the stored item's full attribute set through the read-only
`backend.attributes(name)`. When that set holds an attribute the write would not
carry (any attribute other than `application`, `name` and `rotated`), or when the
name already has more than one entry in the keyring (a write cannot reduce
several entries to one), the rotation
raises `CredentialNotReplaceable`, names the credential, writes and removes
nothing (a multi-role call refuses before any role is written, naming every such
credential), logs an `event=generate outcome=not_replaceable` audit line, and exits
`4` from the CLI. The operator removes the old entry with `pysecrets rm <name>`
first, then generates it. An attribute is therefore never silently dropped and a
second item is never silently created.

**What a mid-call failure leaves behind.** The keyring has no transaction, so
`generate_postgres_dsn` is all-or-nothing only for the checks it can make before
the first write (every name valid and, without `overwrite`, absent). If the
backend fails while storing a later role, the roles already written stay stored,
the failing role and every role after it were not written, and nothing is
removed or restored. The call raises `GenerationIncomplete` whose message and
`stored`, `failed` and `not_attempted` attributes name the credentials in each
state, with the backend exception as `__cause__`. Entries are never removed on
failure: the failure is usually a locked or unreachable keyring, which would
fail the removal too, and a stored but unprovisioned DSN is inert. In `overwrite`
mode a replaced entry's earlier value is gone, which is what rotation means.

**Completing a partial set.** The exception's `retry_roles` and its message name
the failed and not-attempted roles. Run the same call again with only those roles:
without `overwrite` after a create (the stored roles are not in the call, so they
are neither refused nor regenerated), and with `overwrite=True` after a rotation
(those roles still hold their earlier values). Never re-run the whole role list
with `--rotate` to finish a set: it regenerates the stored roles, and if a
provisioning step has already applied their passwords to PostgreSQL the new DSNs
no longer authenticate until that step runs again. After a partial rotation the
roles that were rotated hold new passwords as well, so the provisioning step must
be run again for them; the error message says so. A failure of the backend while
checking existence writes nothing and raises the backend's own error.

**Audit.** Each target writes an `event=generate` record with outcome `attempt`,
then `success`, `error` (detail is the exception class), `exists` (a warning),
`not_replaceable` (a warning, a rotation refused by `CredentialNotReplaceable`) or
`skipped` (a target after a failed one), plus the `set` records `set_secret`
already writes. Details carry only the mode (`create` or `rotate`), the encoding
or kind, and an exception class; never a value, a prefix of one or its length.
The `attempt` record is written before the write lock is taken. When the lock is
refused (unusable, or the 30 second wait expires) the only record of the refusal is
`event=write_lock name=* outcome=error`; the targets' `attempt` records then have no
terminal outcome of their own.

**A non-`VaultError` raised during the write loop.** The loop of
`generate_postgres_dsn` converts a backend failure (always a `VaultError`) into
`GenerationIncomplete`. An exception of another kind raised after the first write
(for example `KeyboardInterrupt`) propagates as itself: roles already stored stay
stored, nothing is removed, and no exception names them. List the `<prefix>/*-dsn`
names with `pysecrets list` to see what was written.

## Audit Guarantee

The current implementation writes CMTrace records through canonical
`pylogger`; `logs/pysecrets.log` is its legacy configured basename, not an
approved naming exemption. `cortex-toolbox:logging-standards` owns migration of
the target, causal grouping and logger-managed rotation/archive behavior under
the module implementation owner's task. No runtime migration is claimed here.
`audit()` accepts string fields, so its signature alone cannot exclude values:

```python
def audit(
    event: str, name: str, outcome: str, caller: str,
    duration_ms: int | None = None, detail: str | None = None,
) -> None: ...
```

`name` is the credential NAME, never a value. `detail` is documented as
non-value context only (an exception class name, a result count) and no
call site in this module puts a value there. `caller` is captured
automatically from the stack frame of whichever pysecrets function was
called, via `capture_caller()`, closing the exact gap the git-pulse
incident had: no record of what touched what.

Events: `lookup_attempt`, `lookup_hit`, `lookup_miss`, `reveal`, `set`,
`remove`, `exec`, `generate`, `write_lock`, `backend_unavailable`,
`collection_locked`, `name_rejected`.

**The chattr +a caveat.** `audit.py` attempts `chattr +a` on the log file
the first time it writes to it, to make the audit trail append-only. On
this host that attempt is currently non-functional: setting the append-only
attribute requires `CAP_LINUX_IMMUTABLE`, the same capability required to
clear it, and agent processes here run with `CapEff 0000000000000000`. The
`chattr` call fails, is caught as a warning, and never fails the operation
it wraps, but the flag is never actually set. This is not "protection at
zero operational cost." Making it functional requires a privileged
one-time step outside the process: root running `chattr +a` on the log file
once, or granting the process `CAP_LINUX_IMMUTABLE`. State this plainly
here rather than let a reader infer append-only protection from the fact
that the module attempts it.

## What This Does NOT Defend Against

Stated plainly, because a security control that oversells itself is worse
than none:

- **Secrets hardcoded in source.** Out of scope. That is a push-boundary
  gate's job (caledon's `gitleaks_scan_staged` / `trufflehog_scan`), not
  this module's.
- **A compromised or malicious process running as this user.** It can call
  `.reveal()` itself, or talk to the Secret Service directly. The keystore
  trusts the user session, not individual processes.
- **A prompt-injected agent instructing a server to USE a credential
  improperly.** The value never reaches the model, but the agent can still
  cause an authorized call to be made. That is an authorization problem,
  not a secrets-storage problem.
- **A reviewer, debugger, or incident responder reading and reproducing a
  revealed value while inspecting this module or its consumers.**
  Demonstrated, not hypothetical: during this module's own round-1 review,
  a reviewer opened credential files directly and printed their values into
  its own report. The module's guarantee covers its own log. It cannot
  cover what the humans and agents working around it choose to print, log,
  or paste.
- **The module being bypassed entirely.** Any process on the session bus
  can enumerate and read every stored secret directly through
  `secretstorage` without importing pysecrets, producing no handle, no
  redaction, and no audit entry. The audit log records pysecrets API
  access, not all credential access.
- **Memory disclosure of the running process.** Python cannot reliably
  zero a `str`. `reveal()` returns a plain `str`; this is documented, not
  engineered around.
- **`exec`'s grandchild inheritance and `/proc/<pid>/environ` exposure.**
  Covered under the CLI section above. Named there rather than only here,
  because it is specific to one command rather than the module as a whole.
- **An offline attacker with the disk and the login password.** Full
  compromise. Out of scope for a single-user workstation.

## Implementation Rule

If the OS keystore can answer a question without decrypting the secret
(existence, name, rotation date), pysecrets answers it that way. Every
function that touches a value goes through `reveal()`, the one
materialization point, and nowhere else.

## Success Condition

The secrets standard is successful when no fleet project reads, writes, or
lists a credential outside pysecrets; when every credential operation
leaves a caller-attributed audit record naming the credential and never its
value; and when the boundary between what this module actually closes
(accidental leaks) and what it does not (a deliberate `.reveal()` call, or
anything past the process boundary) stays visible in this document rather
than getting rounded up to a stronger claim than the code backs.

## TypeScript implementation

`ts/tssecrets` ([README](../../ts/tssecrets/README.md)) implements this contract natively for Node.
It reads and writes the same Secret Service items the Python module does (the default collection,
attributes `application=cortex-fleet` and `name=<service/purpose>`), names validated by the same
policy, and keeps the same guarantees: a handle that redacts on every stringification path and
re-fetches on each `reveal()`, name validation before any backend call, an audit record per
operation naming the credential and the caller and never a value, and no fallback to a weaker path.

It moves values only inside the Secret Service's `dh-ietf1024-sha256-aes128-cbc-pkcs7` session over
D-Bus (no `plain` session) and never calls `Unlock`. Differences from Python, stated rather than
hidden: the API is async; JavaScript has no operator hook for `==`, so the equality oracle
`Secret.__eq__` closes in Python cannot be closed, and a `Secret` is a frozen object that exposes
no property holding a value; a JavaScript string cannot be zeroed, so `reveal()` zeroes only the
byte buffer it decoded; there is no CLI or `exec` (launching a non-Python process with an injected
credential stays `pysecrets exec`); the audit target is the library-declared `tssecrets` tslogger
target, which the host opens. Threats under What This Does NOT Defend Against apply unchanged.
