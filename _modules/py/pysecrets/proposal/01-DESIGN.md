# pysecrets - Fleet Credential Module

Status: Phase 0 complete, Phase 1 approved. Consolidated 2026-09-03,
incorporating round-1/2/3 review dispositions recorded in
`../docs/CHANGELOG.md`, operator-approved.

Author: mcp-developer
Date: 2026-08-17 (proposal), consolidated 2026-09-03

---

## 1. Problem

Every tool in this fleet needs credentials. Today they live in plaintext files
at mode 600, one per service, with no audit trail and nothing structurally
preventing a value from being read into an agent's context window.

The existing `doctrine-secrets` skill governs credential DELIVERY (one file, one
wrapper, one registration writer, rotation touches one file). It solved a real
problem: two dead PATs sat inline in four client configs for a month with no
rotation path. It does not address at-rest protection, and it does not address
containment. Its answer is a plaintext file with a permission bit set.

The operator requirement, stated directly:

- credentials stored in an encryption system
- retrievable when needed
- NEVER passed to agents or to models
- never in plaintext anywhere outside that system

### 1.1 Why this is urgent: the git-pulse incident

Recorded in `caledon/git-pulse/.claude/agent-memory/cortex-toolbox-the-doctor/
project_git-pulse-agent-commits.md`. Four compounding defects in an autonomous
commit path:

1. The decider endpoint at `127.0.0.1:8080/v1` was dead. `fallback.py` silently
   took over, staged every file not matching one of four filename globs, and
   pushed.
2. Content-based secret detection existed nowhere in code. It existed only as an
   instruction in `config/prompt.md` addressed to the model that was offline.
   For days, nothing inspected file contents before a push.
3. `commitmsg.select_message()` discarded model-authored messages and
   substituted templates. Commits 5bc2c37, 13f7a21, f9b9920, 951c538 carry a
   `Pulse-Decider: llm` trailer and template subjects. The trailer lied.
4. A duplicate systemd unit (`caledon-git-pulse.service`) stayed enabled for a
   full week after the migration supposedly disabled it.

Governing rule that came out of it, recorded as `[[no-scripts-decide]]`: no
heuristic decision logic under any framing, including as a fallback for when the
agent is unreachable. Agent does not run, no commit happens.

Two lessons this spec inherits directly:

- A silent fallback to a weaker path is the failure mode. Not the dead endpoint.
- There was no record of what touched what. Reconstruction required
  archaeology through commit trailers weeks later.

---

## 2. Scope

### In scope

- One Python module, `py/pysecrets`, in the fleet modules repository
- OS keystore backend (Secret Service / gnome-keyring)
- Handle-based retrieval API that cannot be stringified into a leak
- CLI for set / list / status / rm
- CMTrace audit logging per fleet logging doctrine

### Explicitly out of scope

- **Sibling language modules.** No `shsecrets`, `tssecrets`, `jssecrets`, or
  PowerShell equivalent will be built until `pysecrets` is solidified and
  proven in production use. This is an operator directive, not an oversight.
  When the time comes, functionality is copied from the proven reference,
  not independently reinvented per language.
- **Push-boundary secret scanning.** A token hardcoded in a `.py` file still
  gets pushed. This module makes MANAGED secrets safe. It does nothing about
  UNMANAGED ones in source. That is a separate mechanism (caledon already has
  `gitleaks_scan_staged` and `trufflehog_scan` available and unused as a gate).
  Conflating the two produces one mechanism that half-covers both.
- **Encrypted-file backend.** Not until a consumer actually needs one.
- **Multi-machine sync.** No.
- **Credential issuance or rotation automation.** The module stores and
  retrieves. It does not mint tokens or call provider rotation APIs.

---

## 3. Verified environment facts

Measured on this host 2026-08-17 by probe scripts in
`.archives/_scratch_verify/`. These are execution results, not assumptions.

| Fact | Value |
|---|---|
| Secret Service owner | `org.freedesktop.secrets` -> gnome-keyring-daemon PID 5803 |
| Owner unit | `user@1000.service` (systemd USER service) |
| Session bus | `unix:path=/run/user/1000/bus` |
| Desktop | `ubuntu:GNOME` |
| Default collection | `login`, unlocked, 13 items |
| Python | 3.12.3 at `/usr/bin/python3` |
| secretstorage | 3.5.0 (installed) |
| jeepney | 0.8.0 (installed) |
| keyring | installed |
| cryptography | 41.0.7 (installed) |
| age / sops / secret-tool | NOT installed |
| pass | installed |

Two consequences:

1. Zero new dependencies are required.
2. Because the keystore daemon runs under `user@1000.service`, systemd `--user`
   units share the same bus. The "keystore cannot serve a headless daemon"
   objection is weaker than assumed on this host. See risk R2.

---

## 4. Family promotion

`modules/docs/capability-families.md` lists "Secrets and credential security"
as a Later Expansion family, and defines a Promotion Rule. Addressing each
criterion:

| Criterion | Status |
|---|---|
| The need is confirmed | Yes. Operator directive plus a live incident. |
| The contract is defined | This document. |
| Clear place in the language root | `py/pysecrets`, matching `pylogger` / `pydates` / `pypaths` / `pyconfig` / `pyvalidate` / `pyprocess`. |
| Improves clarity, not noise | Replaces scattered per-service plaintext env files with one addressable API. |

Structural contract from `py/INDEX.md`: each family folder contains
`INDEX.md`, implementation file(s), `examples/`, `tests/`, and `DOCTRINE.md`
when a master doctrine exists. A master doctrine will be written at
`docs/architecture/secrets-doctrine.md` and symlinked as
`pysecrets/DOCTRINE.md`, matching the pattern used by the other six families.

---

## 5. Design

### 5.1 The invariant

**No MCP tool returns a credential value, and none can be configured to.**

This is enforced structurally, not by policy: the module ships no MCP tool
surface at all (mandatory constraint, `02-OUTLINE.md` section 5), so a value
cannot cross the MCP tool-result channel into a model's context by that path.

This is narrower than the original claim. The security review's CRITICAL
finding (`../docs/CHANGELOG.md` 2026.08.17.002) proved the proposal's original
wording, "credential values never reach a model", false on this host: any
agent with code execution can run `from pysecrets import get_secret;
print(get_secret(name).reveal())` and the value lands in its own context
window. Writing and executing code is normal agent operation here, not a
compromise scenario; the review measured 8+ Python MCP server processes and 2
Claude instances running as UID 1000 at review time, every one capable of
this. A false invariant is more dangerous than no invariant, because it stops
people looking for the leak paths it does not cover, the reviewer's framing,
adopted verbatim into this disposition.

What the module actually closes: accidental leaks through MCP plumbing (no
tool can return a value because none exists to return one), and accidental
stringification leaks (an f-string, a log line, or a stray `print(sec)`
redacts instead of printing the raw value; see 5.3). What it does not close:
a process, agent, or human deliberately calling `.reveal()` and doing whatever
it wants with the result. That boundary is the Secret Service's own trust
model (any process running as this user can reach the vault), not something a
Python-side handle can enforce.

The only architecture that would create a real process-isolation boundary is
a broker daemon running as a separate UID, reachable over a Unix domain
socket, using `SO_PEERCRED` to check the calling process's UID/PID before
answering: per-binary allowlists and an audit log owned by a different UID
become possible once the boundary is a different process rather than a
Python-side convention. Named here as a future path (security review Finding
4, `../docs/CHANGELOG.md` 2026.08.17.002), not built in v1: v1 buys the
accidental-leak protections above at zero new infrastructure, and a broker is
its own R2-shaped failure mode (broker down becomes a distinct failure from
Secret Service down) that only earns its cost once this fleet runs consumers
under different UIDs or real container isolation.

### 5.2 Prior art this is modeled on

`SccmScripts/SccmToolkit/Public/Utilities/Get-RookStoredCredential.ps1` (v1.0.1,
2023, currently in use). It reads a named credential from the Windows Credential
Manager via a `CredRead` P/Invoke and returns a `PSCredential`. Properties worth
carrying forward:

- Named lookup by `TargetName`, no ambient config dependency
- Returns a handle object with the secret held as a `SecureString`, not a string
- `Write-Log` instrumentation at every step: Add-Type attempt, CredRead attempt,
  materialization, success, failure. It logs the TargetName and never the blob.
- Returns `$null` on failure rather than throwing an unstructured exception

What this spec changes: PowerShell `SecureString` can leak through `.ToString()`
on some paths. The Python handle closes that hole (5.3).

### 5.3 API

```python
from pysecrets import get_secret, VaultError, CredentialNotFound

sec = get_secret("github/pat")   # raises CredentialNotFound if it does not exist

sec.name          # "github/pat"
sec.metadata      # {"rotated": "2026-08-17"}

str(sec)          # "<Secret github/pat REDACTED>"
repr(sec)         # "<Secret github/pat REDACTED>"
f"{sec}"          # "REDACTED"

sec.reveal()      # the ONE materialization point. Audited. Re-fetches from the
                   # backend on every call: the raw value is never cached as
                   # an instance attribute (`../docs/CHANGELOG.md` 2026.08.17.002).

sec.exists        # REMOVED. There is no handle for a nonexistent credential;
                   # get_secret() always raises instead. See 5.7 and 10 Q2.
```

`__str__`, `__repr__`, and `__format__` all return a redacted marker.
`__bytes__` and `__eq__` raise instead of returning a value: `bytes(sec)` is
an obvious leak path, and `==` against a plaintext string is a value oracle.
An accidental log line, f-string, exception message, or traceback repr cannot
leak the value. `reveal()` is the single audited chokepoint, mirroring the
single `GetNetworkCredential().Password` call site in
`Update-ScheduledTaskCredentials.ps1`.

The implementation file is `credentials.py`, not `secrets.py` (10 Q2, R1).

Naming convention: `<service>/<purpose>`, mirroring CredMan `TargetName`.

### 5.4 Storage schema

Items are stored in the Secret Service default collection with searchable
attributes:

| Attribute | Purpose |
|---|---|
| `application` | Always `cortex-fleet`. Namespaces our items away from browser/app entries. |
| `name` | `github/pat` |
| `rotated` | ISO date, non-secret |

`owner` was cut from the v1 schema (`../docs/CHANGELOG.md` 2026.08.17.002):
it is identity-carrying and violates this proposal's own R4, which requires
names and attributes to describe the service and purpose, never an identity.
`scopes` was cut for the same reason.

Attributes are queryable WITHOUT decrypting the secret. That is how `list` and
`status` operate without ever touching a value.

Note: attributes are stored unencrypted in the keyring file. Nothing secret goes
in an attribute. See risk R4.

### 5.5 CLI

| Command | Behavior |
|---|---|
| `pysecrets set github/pat` | Reads value from TTY with echo disabled. Never argv, never env, so it cannot land in shell history or `/proc/<pid>/cmdline`. |
| `pysecrets list` | Names and metadata. Never values. |
| `pysecrets status github/pat` | Exists, last rotated, age. |
| `pysecrets rm github/pat` | Removes. Confirms first. |

### 5.6 Audit logging

CMTrace format to `logs/pysecrets.log`, size-rotated per fleet logging doctrine.
Wired to the canonical `pylogger` module, not hand-rolled.

Logged on every operation: credential name, calling module (captured from the
stack frame), operation, outcome, duration. Never the value, never a prefix of
the value, never its length.

Events: lookup attempted, lookup hit, lookup miss, reveal called, set, remove,
backend unreachable, collection locked, permission denied.

The calling-module capture is the specific thing the git-pulse incident lacked.

### 5.7 Failure behavior

Backend unreachable, collection locked, or credential absent raises `VaultError`.
`get_secret(name)` ALWAYS raises `CredentialNotFound` when the credential does
not exist; there is no handle for a nonexistent secret, and no `.exists`
property on `Secret` (this resolves the contradiction with the original 5.3
sketch; see `../docs/CHANGELOG.md` 2026.08.17.002 and the section 10 answers
at the bottom of this document). Existence checking without revealing a value
is what `list_secrets()` is for.

**No fallback. Ever.** Not to a file, not to an environment variable, not to an
interactive prompt in a non-interactive context. A server that cannot reach its
credential store refuses to start.

This is `[[no-scripts-decide]]` applied to credentials. The git-pulse fallback
silently taking over when the decider died is the identical failure shape.

A consumer holding an already-open connection when the backend becomes
unreachable mid-flight is a caller-lifecycle concern, not a pysecrets concern:
pysecrets raises correctly and consistently on every call once the backend is
unreachable, and does not itself manage a consuming server's shutdown
sequence. A server that wants in-flight requests holding an already-revealed
value to finish while refusing new `reveal()` calls implements that in its own
shutdown path.

---

## 6. Threat model

### What this defends against

| Threat | Mechanism |
|---|---|
| Credential value crossing the MCP tool-result channel into a model's context | No MCP tool returns a value, and none exists to return one. This does NOT cover an agent calling `pysecrets` directly from code it executes; see 5.1. |
| Accidental leak via logging or f-string | Handle redacts on `__str__` / `__repr__` / `__format__`. |
| Credential committed to git | Nothing is written to the project tree. No vault file, no key file. |
| Secret in shell history or `/proc/<pid>/cmdline` | `set` reads from TTY only, never argv or env. |
| Plaintext at rest | Keyring items are AES-encrypted; master key derived from login, held in daemon memory only. |
| Silent degradation to a weaker path | No fallback exists. Backend failure is a hard error. |
| No forensic record after an incident | Every operation logged with name, caller, outcome. |

### What this does NOT defend against

Stated plainly, because a security control that oversells itself is worse than
none.

| Threat | Reality |
|---|---|
| Secrets hardcoded in source files | Out of scope. Needs the push gate. |
| A compromised or malicious process running as this user | It can call `reveal()` itself, or talk to the Secret Service directly. The keystore trusts the user session, not individual processes. |
| A prompt-injected agent instructing a server to USE a credential improperly | The value never reaches the model, but the agent can still cause an authorized call to be made. This is an authorization problem, not a secrets-storage problem. |
| An agent exfiltrating the keyring file itself | The file is encrypted and useless without the login-derived key, but nothing here prevents the copy. |
| A reviewer, debugger, or incident responder reading and reproducing a revealed value while inspecting this module or its consumers | Demonstrated, not hypothetical: during round-1 review, a reviewer opened credential files directly and printed their values into its own report (`../docs/CHANGELOG.md` 2026.08.17.006). The module's guarantee covers its own log; it cannot cover what the humans and agents working around it choose to print, log, or paste. |
| Memory disclosure of the running process | Python cannot reliably zero a `str`. See risk R3. |
| An offline attacker with the disk AND the login password | Full compromise. Out of scope for a single-user workstation. |

---

## 7. Known risks and open questions

Reviewers: these are the parts I am least confident in. Attack these first.

**R1 - stdlib name shadowing.** Python has a stdlib `secrets` module. If the
implementation file is `pysecrets/secrets.py` and anything places `pysecrets/`
itself on `sys.path` (rather than importing from the `py/` family root), then
`import secrets` inside that scope resolves to ours, not stdlib. Python 3
absolute imports make this low probability but not zero. Proposed mitigation:
name the implementation file `credentials.py`, not `secrets.py`, breaking the
convention set by `pylogger/logger.py` deliberately. Open question: is breaking
the naming symmetry worth it, or is the risk small enough to accept?

**R2 - collection lock state.** The `login` collection is currently unlocked
because of a graphical login. Behavior is unverified for: SSH session with no
graphical login, headless boot, and a systemd `--user` unit starting before
the user logs in. A locked collection triggers an unlock PROMPT, which in a
non-interactive context may hang rather than fail. A hang is worse than an
error for a daemon.

Corrected mitigation (`../docs/CHANGELOG.md` 2026.08.17.002, Finding 3):
`org.freedesktop.Secret.Service.Unlock()` has no no-prompt flag; that
originally proposed mechanism does not exist. It returns
`(unlocked_paths, prompt_path)`. If `prompt_path` is non-null, the only safe
mitigation is to raise `CollectionLocked` immediately WITHOUT ever calling the
`Prompt` interface or waiting on its `Completed` signal, since that wait is
the hang. Verified by reading `secretstorage` 3.5.0 source directly
(`collection.py`, `item.py`, `util.py`): the convenience methods this backend
actually calls, `Item.get_secret()`, `Item.set_secret()`, and
`Collection.create_item()`, all call `ensure_not_locked()` first, which only
reads the `Locked` property and raises `LockedException` immediately. None of
them call `unlock_objects()`; only `Collection.unlock()` / `Item.unlock()` do
that, and this backend never calls either. The hang path is structurally
unreachable as long as the backend never calls `.unlock()`, not merely
avoided by a flag that does not exist.

**R3 - reveal() return lifetime.** `reveal()` returns a Python `str`. Python
strings are immutable and interned; the value cannot be reliably zeroed and may
persist in memory until garbage collection or beyond. Options: return `bytes`
in a mutable `bytearray` the caller can zero; provide a context manager that
scopes the value; or accept the limitation and document it. Note the existing
PowerShell prior art has the same limitation the moment
`GetNetworkCredential().Password` is called. Open question: is a context manager
worth the ergonomic cost, given most callers immediately hand the value to an
HTTP header?

**R4 - attribute metadata leakage.** Attributes are stored unencrypted in the
keyring file and are searchable without unlocking. A name like
`github/pat-personal-main-account` is itself information. Proposed rule: names
describe the SERVICE and PURPOSE, never the identity or the value. Needs an
explicit naming policy in the doctrine.

**R5 - other processes on the same session bus.** Any process running as this
user can request items from the Secret Service. This is inherent to the
platform and identical to the Windows Credential Manager model the prior art
already relies on. Documented, not mitigated.

**R6 - the audit log is only as good as its integrity.** `logs/pysecrets.log`
is written by the same user that can also modify it. It is a forensic aid, not
tamper-evident by default.

Decided (`../docs/CHANGELOG.md` 2026.08.17.002): apply `chattr +a`
(append-only) to the audit log file, applied when the log file is first
created rather than as a separate manual step. Huginn and security-engineer
reached opposite conclusions on this: Huginn called it fighting the
module's own size-rotation and requiring elevated capabilities to manage;
security-engineer measured that agent processes on this host run with
`CapEff 0000000000000000` and therefore cannot remove the append-only flag
without `CAP_LINUX_IMMUTABLE`, making it real protection at zero operational
cost. Adjudicated in favor of security-engineer: its position is grounded in
measured capability state on this specific host, Huginn's in general
principle. Best-effort: `chattr` failure (non-Linux host, filesystem without
the attribute) is logged and does not fail the operation.

**R7 - migration window.** Moving the GitHub PAT into the keystore means it
briefly exists in both the old plaintext file and the keystore. The old file
must be removed and the PAT rotated, since the plaintext value should be
considered compromised by virtue of having been plaintext. Open question:
rotate as part of migration, or accept the existing value?

---

## 8. Migration

`~/.config/github-mcp/env` is the only current consumer.

1. Implement and test `pysecrets` in isolation.
2. Store the GitHub PAT via `pysecrets set github/pat`.
3. Prove the round trip from a real MCP server process.
4. Remove `~/.config/github-mcp/env`.
5. Rotate the PAT (see R7).
6. Reduce or retire `launch.sh`, which currently sources the plaintext file.
7. Verify all four client registrations still function
   (`~/.claude.json`, `~/.codex/config.toml`, `~/.gemini/settings.json`,
   `~/.config/Claude/claude_desktop_config.json`). Registration drift between
   clients is a previously observed failure mode in this fleet.

Note: `~/.hermes/.env` is recorded as containing a dead PAT. Out of scope here,
flagged for whoever owns hermes.

---

## 9. Test plan

Unit, with the Secret Service mocked:

- handle redacts under `str`, `repr`, `format`, `%`-formatting, and inside a
  traceback
- `reveal()` returns the correct value and emits exactly one audit event
- missing credential raises `VaultError`, does not return `None` silently
- backend unreachable raises `VaultError`, never falls back
- locked collection raises `VaultError`, does not hang
- `list` and `status` never touch a value
- audit log contains name and caller, and does NOT contain the value (assert
  the value string is absent from the log file after a full round trip)

Integration, against the live keystore:

- set / get / status / rm round trip using a throwaway probe credential
- log rotation fires at the configured threshold
- concurrent access from two processes

Explicitly required: a test that writes a known sentinel value, exercises every
code path, then greps the entire `logs/` tree for that sentinel and fails if it
appears anywhere.

---

## 10. Reviewer questions

1. Is the no-fallback rule correct, or is there a legitimate case where a
   server should degrade rather than refuse to start?
2. R1: break naming symmetry to avoid stdlib shadowing, or accept the risk?
3. R3: is a context manager for `reveal()` worth the ergonomics cost?
4. R6: append-only audit log, or overreach?
5. R7: rotate the PAT during migration, or carry the existing value over?
6. Is anything in section 6's "does NOT defend against" list something you
   believe SHOULD be in scope?
7. What is missing entirely?

### Answers (consolidated 2026-09-03, `../docs/CHANGELOG.md` 2026.08.17.002 and .004)

1. **Affirmed as designed for v1.** No accepted disposition overturns the
   no-fallback rule. Muninn raised an alternative (per-credential lazy
   failure at call time, so a server needing ten credentials does not refuse
   to start over one unreachable one) as a recommendation, not an accepted
   disposition (2026.08.17.004, Finding 7). Recorded as a design note for
   future reconsideration if a single consumer needs many independent
   credentials; out of scope for Phase 1, which ships one credential
   (`github/pat`) behind one consumer.
2. **Decided: break the symmetry.** The implementation file is
   `credentials.py`, not `secrets.py`.
3. **Rejected.** Both security-engineer and Huginn concluded independently
   that a context manager for `reveal()` is theatre against an immutable
   Python `str` that cannot be reliably zeroed. `reveal()` returns a plain
   `str`; the R3 limitation is documented, not engineered around.
4. **Decided: append-only.** See R6 above.
5. **Decided: rotate during migration**, not carry the existing value over --
   the plaintext-exposed value is compromised by virtue of having been
   plaintext (R7's own reasoning). Migration order and its no-rollback gap
   (2026.08.17.004, Finding 4) are Phase 3 work, out of scope for this
   consolidation.
6. **Yes, two things, both now reflected in section 6:** the review/debug/
   incident-response process itself is a leak surface the module cannot
   control (2026.08.17.006, demonstrated during round-1 review itself), and
   the module can be bypassed entirely with zero audit trace by any process
   talking to the Secret Service directly instead of importing `pysecrets`
   (security review Finding 3, 2026.08.17.002); the audit log records
   `pysecrets` API access, not all credential access.
7. **Known gaps, deferred beyond Phase 1, not blocking:** emergency
   revocation, per-credential access policy, rate limiting on `reveal()` to
   detect enumeration, library integrity verification, and credential
   staleness detection (security review Finding 7); consolidation blast
   radius (today a corrupted plaintext file loses one credential, after
   migration one keyring file loses every fleet credential simultaneously,
   with no backup/DR procedure specified), concurrent-write races between two
   `pysecrets set` calls on the same name, no operator runbook or alerting
   for an unattended-unit lock event, and no cross-fleet dependency-pinning
   strategy (Muninn Finding 8); and the open question of how non-Python
   consumers obtain credentials while sibling language modules stay deferred,
   with a `pysecrets exec` pattern evaluated and endorsed in principle
   (2026.08.17.005) but not built in Phase 1.
