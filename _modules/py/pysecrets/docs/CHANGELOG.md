# Pysecrets Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.17.2235] - Harden pysecrets backend construction against OSError and concurrent environment changes
Harden pysecrets backend construction against OSError and concurrent environment changes

SecretServiceBackend translates OSError from secretstorage dbus_init into BackendUnavailable alongside SecretStorageException, and serializes the temporary DBUS_SESSION_BUS_ADDRESS window and dbus_init with a construction lock so concurrent first use cannot observe or restore a sibling's derived bus address. Tests cover PermissionError translation and two-thread construction serialization.

## [2026.12.17.2233] - Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres
Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres

pysecrets SecretServiceBackend derives unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus when DBUS_SESSION_BUS_ADDRESS is unset, applying it only while secretstorage initializes and restoring the environment afterward. pypostgres resolves the stored credential before opening any pool or connection so pysecrets VaultError failures such as BackendUnavailable propagate unchanged instead of being reported as DatabaseConnectError; other setup failures stay sanitized. Tests cover the fallback, environment restoration, and credential failures across query, connection and identity hosts.

## [2026.11.16.2080] - pysecrets: each write-lock refusal ends with its own action
pysecrets: each write-lock refusal ends with its own action

The write-lock refusal no longer appends one fixed sentence about the runtime directory. A 30 second wait expiry now names the other running pysecrets process (it may be stuck in a hung keyring call) and says to stop it and retry; a missing or unusable runtime directory says to run from a login session, where logind creates /run/user/<uid>, or create the directory owned by this user; a lock file owned by another user says to remove it as its owner or an administrator. Tests assert the expiry text and the missing-directory text and that neither carries the other's advice.

## [2026.11.16.2079] - pysecrets: README states the write lock, its bounded wait and the duplicate-name refusal
pysecrets: README states the write lock, its bounded wait and the duplicate-name refusal

README set_secret and remove_secret now say they run under the shared write lock, wait at most 30 seconds and raise BackendUnavailable when the wait expires or the lock cannot be taken. The BackendUnavailable and CollectionLocked lines name the lock wait as the one bounded wait pysecrets has, and CredentialNotReplaceable also covers a name with more than one entry.

## [2026.11.16.2078] - pysecrets: tests for the bounded lock wait, fixed lock path, duplicate-name refusal and partial-rotation advice
pysecrets: tests for the bounded lock wait, fixed lock path, duplicate-name refusal and partial-rotation advice

New test_write_lock_limits.py (fake backends, lock redirected into tmp_path): a rotation refuses a name that already has two entries (single and multi-role form) with the store unchanged; a writer waiting on a held lock gives up with BackendUnavailable naming the wait and writes nothing; the lock path is /run/user/<uid>/pysecrets-<uid>.lock; a partial rotation message tells the caller to re-run the provisioning step and a partial create message does not. failing_fakes.py gains DuplicateListingFake. CONTRACT.md Generation now states the fixed path with no /tmp fallback, the 30 second bounded wait as the one wait pysecrets has, and the duplicate-name refusal.

## [2026.11.16.2077] - pysecrets: bounded write-lock wait, one fixed lock path, duplicate-name refusal on rotation
pysecrets: bounded write-lock wait, one fixed lock path, duplicate-name refusal on rotation

The write lock now polls without blocking and gives up after 30 seconds with BackendUnavailable naming the lock path and the wait, so a writer stuck in a hung keyring call no longer hangs every other writer silently. The lock path is always /run/user/<uid>/pysecrets-<uid>.lock, decided at no point from the environment or from an import-time directory check, and the /tmp fallback with its predictable shared name is removed: when the user's runtime directory is absent the writer refuses with BackendUnavailable. A rotation through generate_secret or generate_postgres_dsn also refuses with CredentialNotReplaceable, before any write, when a target name already has more than one entry in the keyring (reported by the entry count, audit outcome not_replaceable). GenerationIncomplete after a partial rotation now also says the rotated credentials hold new passwords that the provisioning step must apply again.

## [2026.11.16.2074] - pysecrets: CONTRACT.md and README state what a rotation keeps and refuses
pysecrets: CONTRACT.md and README state what a rotation keeps and refuses

CONTRACT.md Generation now says pysecrets deletes nothing on a write and lists exactly which attributes a rotation writes (application, name, and rotated when set), that it drops no attribute it can see, and that a stored item holding any other attribute makes the rotation raise CredentialNotReplaceable (exit code 4) before any write, with the operator removing the entry via pysecrets rm first. README lists CredentialNotReplaceable.

## [2026.11.16.2073] - pysecrets: take the delete-duplicates step out of the keyring write; refuse a rotation that would leave two items
pysecrets: take the delete-duplicates step out of the keyring write; refuse a rotation that would leave two items

SecretServiceBackend.set is back to exactly its earlier behaviour: it deletes nothing. The one-item cleanup added in the previous build is removed. In its place the backend gains a read-only attributes(name) (searches and reads attributes as list() does, never the secret), exposed to generation through credentials.stored_attributes. A rotation through generate_secret or generate_postgres_dsn now compares the stored item's attributes with what its write would carry (the name plus the attributes list() shows) and, when they differ so that a second item would remain beside the new one, raises CredentialNotReplaceable naming the credential and telling the operator to remove the old entry with `pysecrets rm` first; nothing is written or removed and a multi-role call refuses before any write (CLI exit code 4). New audit outcome not_replaceable (warning). Tests: backend tests that set deletes nothing and attributes reads without touching the secret, and generation tests on a fake whose list() shows only name and rotated.

## [2026.11.16.2071] - pysecrets: CONTRACT.md Generation text for the shared lock, one-item replacement and partial-set recovery
pysecrets: CONTRACT.md Generation text for the shared lock, one-item replacement and partial-set recovery

CONTRACT.md Generation section now states that every pysecrets writer takes the write lock, the fixed per-user lock path and its refusal cases, that a write leaves exactly one item per name and what rotation carries across, and how to complete a partial multi-role set (run the same call with only the failed and not-attempted roles, with overwrite only after a rotation). The write_lock audit event is listed, and the exec paragraph is back under the CLI section. generation.py module docstring updated to match.

## [2026.11.16.2070] - pysecrets: a write leaves exactly one item per name; tests and contract for the shared write lock
pysecrets: a write leaves exactly one item per name; tests and contract for the shared write lock

SecretServiceBackend.set now removes every other item stored under the same application and name after create_item(replace=True), because the Secret Service replaces only an item whose attributes all match and a differently attributed item would survive beside the new one. Rotation through generate_secret and generate_postgres_dsn passes back the attributes the keyring lists for the entry it replaces. New tests: test_write_lock.py (set_secret cannot land between a generator's check and write, remove_secret waits for the lock, another process is excluded, the lock path ignores XDG_RUNTIME_DIR and TMPDIR, an unusable or foreign-owned lock file is a BackendUnavailable with exit code 2, partial create and partial rotation completed by a second call with only the unwritten roles, rotation keeps listed metadata, generation names no private credentials function), failing_fakes.py shared by it and test_generation.py, and three backend tests that model replace=True by exact attribute match. CONTRACT.md Generation section states the lock scope, the lock path, one-item replacement, and how to complete a partial set; the exec paragraph returns under the CLI section.

## [2026.11.16.2069] - pysecrets: one write lock for every writer, fixed per-user lock path, safer partial-failure advice (peer-check fixes, task 3481)
pysecrets: one write lock for every writer, fixed per-user lock path, safer partial-failure advice (peer-check fixes, task 3481)

set_secret and remove_secret now hold the same flock the generators hold (lock.py keyring_write_lock, replacing exclusive_generation_lock), so a generator can no longer check a name absent and then silently replace a value another pysecrets writer stored in between; set_secret writes through the new package-internal store_secret_unlocked, audited as before. The lock file path is /run/user/<uid>/pysecrets-<uid>.lock (or /tmp when that directory is absent) and no longer follows XDG_RUNTIME_DIR; an unusable or foreign-owned lock file raises BackendUnavailable (exit code 2) with an audit line instead of a traceback. GenerationIncomplete now tells the caller to run the same call again with only the failed and not-attempted roles, never to regenerate the stored ones, and carries retry_roles. Generation builds its handles from store_secret_unlocked and no longer reaches into credentials._get_backend.

## [2026.11.16.2066] - pysecrets: generate verb, tests, README and CONTRACT.md Generation section
pysecrets: generate verb, tests, README and CONTRACT.md Generation section

Adds `pysecrets generate secret <name> [--length N] [--encoding urlsafe|hex] [--rotate]` and `pysecrets generate dsn --prefix P --roles R... --host H --port N --database D [--user-prefix U] [--rotate]`. The verbs print only `Stored <name>.`; without --rotate an existing name exits 4, an invalid generation request exits 5, a backend failure (including GenerationIncomplete) exits 2. tests/test_generation.py proves, against the in-memory FakeBackend only, both encodings, refusal on an existing name, rotate, all-or-none on a pre-write refusal, URL-encoding of reserved password characters, the mid-call failure report with nothing removed, two racing generators with exactly one winner, and that no generated value reaches stdout, stderr, audit calls or log files. CONTRACT.md states that generate_postgres_dsn changes no PostgreSQL role, what a mid-call keyring failure leaves behind, and the residual that set_secret does not take the generation lock.

## [2026.11.16.2065] - pysecrets: generate_secret, generate_postgres_dsn and the generate verb (foundations)
pysecrets: generate_secret, generate_postgres_dsn and the generate verb (foundations)

Adds generation.py (generate_secret and generate_postgres_dsn, which store a CSPRNG value or a URL-encoded postgresql:// DSN per role directly through set_secret and return redacting Secret handles, never the value), dsn.py (pure DSN assembly), lock.py (a cross-process flock held across the existence check and the writes so two generators cannot race into a silent overwrite), three VaultError classes (CredentialExists, InvalidGenerationRequest, GenerationIncomplete), an audit "generate" event with the "exists" outcome at warning level, a LOCK_PATH anchor in paths.py, the package exports, and __main__.py so `python3 -m pysecrets <verb>` runs. The CLI verb, tests and contract text follow in later entries.

## [2026.11.11.1942] - pysecrets: permanent regression test for simultaneous get_secret lookups (myelindrite task 3359)
pysecrets: permanent regression test for simultaneous get_secret lookups (myelindrite task 3359)

tests/test_backend_secretservice.py gains test_simultaneous_get_secret_lookups_all_hit_within_bound. It reproduces the live failure shape on the in-memory secretstorage fake, never the operator's keyring. A barrier releases 16 threads at once; each calls credentials.get_secret() on one process-wide SecretServiceBackend.

The test requires:
- all 16 lookups return the stored name;
- no two threads are ever inside the connection at once;
- the burst finishes within 5 seconds, well inside the pool's 10-second wait.
It is lookup-only and never reveals a value.

A throwaway inverse probe (test_t3359_unlocked_probe.py, created and archived in this change) ran the same burst with the backend lock replaced by a no-op and observed overlap, so the new test fails without the slot-1941 lock.

The test module's import block is also reordered for ruff I001 (third-party secretstorage before first-party pypaths).

Results: backend, retrieval and failure-mode tests 23 passed, 1 skipped; ruff check clean on backends/secretservice.py and the test file.

## [2026.11.11.1941] - pysecrets: SecretServiceBackend serializes its shared D-Bus connection (myelindrite task 3359)
pysecrets: SecretServiceBackend serializes its shared D-Bus connection (myelindrite task 3359)

pysecrets keeps one SecretServiceBackend per process, with one blocking secretstorage D-Bus connection, and no call into it was serialized. psycopg_pool creates connections in background worker threads. When two workers looked up the same stored DSN at once, both threads read the same socket, each consumed the other's reply, and both waited forever.

Live evidence:
- pysecrets_20261111.log: thread 963682 has two lookup_attempt caller=postgres:connect records at 10:36:35.349 and .350, with no lookup_hit and no error after either.
- srv.connexon logs: the new-code Connexon processes logged 209 "Identity transaction lease rejected; reason=pool_timeout" between 10:00 and 10:35.
- Downstream: every failed reservation lookup made send_message recipient ids fall back to the roster snap (myelindrite-syn-i7-claude -> myelindrite-syn, 10:26:39.956).

Every D-Bus call in backends/secretservice.py now runs under one threading.Lock: available, the Locked read, item search, get_secret, create_item, list and delete. No call path takes the lock twice. Credential handling, the never-unlock R2 rule and the error mapping are unchanged.

New test test_concurrent_calls_never_share_the_connection_at_once runs 8 threads (4 get, 4 list) against a collection that records overlapping entry. Result: no overlap and no hung thread; the backend, retrieval and failure-mode tests give 22 passed, 1 skipped; ruff check clean. The new test was not run against the pre-fix code.

Activation: each process takes this up only when it restarts. A Connexon whose pool workers are already hung stays degraded until it restarts.

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.10.30.1434] - 2026-10-30
### Changed
- Task #2979, Doctor findings #78476 and #78477, with primary evidence #78478 and my own reads of archive.py:19-111, logger.py:173-182 and cleanup.py:43. Four docs changed:
  - py/pysecrets/docs/INDEX.md:17 now says the audit fields accept text, so callers supply names and non-value context only, and the signature does not prevent a value (CONTRACT.md, Audit Guarantee). The "value-incapable signatures" overclaim is gone.
  - ts/tsidentity/docs/TOOLS.md gets a legacy status header, and resolveCaller's description is labeled current (legacy) behavior. Its required behavior is the contract's recorded-binding protocol, and its migration is task #2902. Identity policy routes to project-synapse-identity.
  - ts/tsidentity/docs/ARCHITECTURE.md:26 gets the same legacy label, replacing "the contract owns discovery order".
  - py/pylogger/docs/ARCHITECTURE.md:29 replaces the stale `.archives/_archive.zip` claim with the observed daily-ZIP implementation (`.archive/.log_archive_<day>.zip`, ZIP_DEFLATED, verified-source removal). It labels that implementation an open gap against logging-standards' loose `.archives/YYYYMMDD/` contract, not an approved layout. No module code changed.

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1328] - 2026-10-30
Task #2979 R2: pysecrets technical documentation is CONTRACT.md, preserving exact security limits and all credential files/values.

## [2026.10.30.1327] - 2026-10-30
Task #2979 R2: repair pysecrets documentation link to secrets-contract.md; credential data remains untouched.

## [2026.10.25.512] - 2026-10-25
refactor(1944): Order hardening regression imports without changing test behavior.

## [2026.10.25.510] - 2026-10-25
test(1944 B-C): Verify canonical hardening deadline, success/nonzero/timeout behavior and one-attempt lifecycle using mocks only.

## [2026.10.25.495] - 2026-10-25
test(1944 F): Extend backend-initialization regressions to require both pre-access intent and the retained error record.

## [2026.10.25.487] - 2026-10-25
test(1944 F): Verify value-free intent precedes backend construction/access on all five credential operations, for success and failure.

## [2026.10.25.485] - 2026-10-25
fix(1944 F): Record credential removal intent before backend access.

## [2026.10.25.484] - 2026-10-25
fix(1944 F): Record credential enumeration intent before backend construction.

## [2026.10.25.483] - 2026-10-25
fix(1944 F): Record storage intent without the value before backend access.

## [2026.10.25.481] - 2026-10-25
fix(1944 F): Record lookup intent before backend construction and enumeration.

## [2026.10.25.480] - 2026-10-25
fix(1944 F): Record value-free reveal intent before the backend read.

## [2026.10.25.458] - 2026-10-25
fix(1944 B): Run best-effort chattr through pyprocess with the existing two-second deadline and explicit nonzero-exit handling; retain warning-only failures and add intent/success records.

## [2026.10.25.457] - 2026-10-25
fix(1944 B-C): Consume named pypaths audit anchors and canonical process execution instead of inline package-root discovery and subprocess imports.

## [2026.10.25.456] - 2026-10-25
fix(1944 B): Preserve the canonical child's exit code in CLI audit and return values.

## [2026.10.25.455] - 2026-10-25
fix(1944 B): Execute child commands through run_inherited, with a value-free pre-launch audit record.

## [2026.10.25.454] - 2026-10-25
fix(1944 B): Wire the credential CLI to the canonical inherited-stdio API.

## [2026.10.25.453] - 2026-10-25
fix(1944 C): Define pysecrets audit anchors once through canonical pypaths, retaining the existing log destination.

## [2026.10.25.418] - 2026-10-25
docs(2708): Correct pysecrets ownership consumption to the whole-repository link.

## [2026.10.25.391] - 2026-10-25
test(1944): Remove the unused removal-test fake-backend binding without changing setup or cleanup.

## [2026.10.25.390] - 2026-10-25
test(1944): Keep fake-backend installation side effects while removing the unused list-test binding.

## [2026.10.25.389] - 2026-10-25
test(1944): Consume the equality-test expression explicitly while preserving its required TypeError behavior.

## [2026.10.25.388] - 2026-10-25
test(1944): Mark percent-format redaction as an intentional compatibility regression rather than modernizing away the behavior under test.

## [2026.10.25.387] - 2026-10-25
test(1944): Normalize CLI test import ordering while retaining the explicit live-keyring gate.

## [2026.10.25.386] - 2026-10-25
test(1944): Normalize audit regression import ordering after the canonical bootstrap change.

## [2026.10.25.385] - 2026-10-25
test(1944): Assert reserved identity attributes at the create_item boundary rather than the fake item's defaults.

## [2026.10.25.384] - 2026-10-25
refactor(1944): Normalize backend import and public-export ordering after typing the item lookup.

## [2026.10.25.383] - 2026-10-25
test(1944): Correct the fake-backend module note after removing all test bootstrap path mutations.

## [2026.10.25.382] - 2026-10-25
refactor(1944): Make the CLI's existing nonzero-child-exit behavior explicit with check=False.

## [2026.10.25.381] - 2026-10-25
refactor(1944): Sort the secrets exception export declaration without altering the hierarchy.

## [2026.10.25.380] - 2026-10-25
refactor(1944): Sort Secret slot declarations while preserving the no-dictionary redaction boundary.

## [2026.10.25.379] - 2026-10-25
refactor(1944): Sort the credentials module export list, retaining all names.

## [2026.10.25.378] - 2026-10-25
refactor(1944): Sort the secrets package public export declaration without changing its API.

## [2026.10.25.368] - 2026-10-25
refactor(1944): Complete the backend item lookup return annotation without changing its optional-result behavior.

## [2026.10.25.367] - 2026-10-25
refactor(1944): Import Secret Service Item for the backend lookup return contract.

## [2026.10.25.366] - 2026-10-25
fix(1944): Keep Secret Service item attribute reads inside list's failure-translation boundary so disconnects remain auditable VaultErrors.

## [2026.10.25.365] - 2026-10-25
fix(1944): Prevent credential metadata from overriding the Secret Service application and validated name attributes.

## [2026.10.25.364] - 2026-10-25
test(1944): Add fake-only regressions for reserved Secret Service identity metadata and attribute-read error translation.

## [2026.10.25.363] - 2026-10-25
test(1944): Type every parameter in the audit-initialization failure regression.

## [2026.10.25.362] - 2026-10-25
test(1944): Add the callable type for parameterized audit-boundary regressions.

## [2026.10.25.361] - 2026-10-25
refactor(1944): Complete Secret special-method return annotations while preserving all rejection behavior.

## [2026.10.25.360] - 2026-10-25
refactor(1944): Import Never for Secret operations that deliberately reject materialization, comparison and serialization.

## [2026.10.25.347] - 2026-10-25
fix(1944): Require the complete credential name to match policy, rejecting a trailing newline that regex dollar anchoring previously accepted.

## [2026.10.25.346] - 2026-10-25
fix(1944): Audit backend-construction failures in remove_secret without performing any live credential operation.

## [2026.10.25.345] - 2026-10-25
fix(1944): Audit backend-construction failures in list_secrets.

## [2026.10.25.344] - 2026-10-25
fix(1944): Audit backend-construction failures in set_secret instead of raising before its operation boundary.

## [2026.10.25.343] - 2026-10-25
fix(1944): Include backend construction in get_secret's audited failure boundary.

## [2026.10.25.342] - 2026-10-25
test(1944): Add fake-only regressions for newline credential-name rejection and audit records when backend initialization fails before an operation begins.

## [2026.10.25.337] - 2026-10-25
test(1944): Replace mocked Secret Service test root crawling with canonical module bootstrap.

## [2026.10.25.336] - 2026-10-25
test(1944): Replace audit leakage test path injection with the canonical bootstrap and direct package imports.

## [2026.10.25.331] - 2026-10-25
test(1944): Prove the default live-roundtrip gate skips before set_secret can access the keyring.

## [2026.10.25.330] - 2026-10-25
fix(1944): Skip the real-keyring CLI roundtrip before any vault access unless the operator explicitly enables PYSECRETS_LIVE_TESTS; default automated tests no longer create or remove a keyring credential.

## [2026.10.25.329] - 2026-10-25
test(1944): Replace CLI test root/test-directory path injection with pypaths and load the canonical config reader for the live-test safety gate.

## [2026.10.25.328] - 2026-10-25
test(1944): Remove failure-mode test sys.path crawling and use canonical module bootstrap and package imports.

## [2026.10.25.327] - 2026-10-25
test(1944): Load retrieval tests through pypaths, removing parent-counted root/test-directory injection.

## [2026.10.25.326] - 2026-10-25
test(1944): Replace redaction test path mutation with add_module_path(); retain the runner-provided test import directory.

## [2026.10.25.325] - 2026-10-25
test(1944): Replace secrets naming test root crawling with the canonical bootstrap and remove unused import exemptions.

## [2026.09.26.012] - 2026-09-26
### docs(pysecrets): Author standard module documentation suite and loading contract

What changed:
- Created docs/README.md with complete API reference and prominent two-step loading contract.
- Created docs/ARCHITECTURE.md documenting security invariants, component layout, and caller audit model.
- Created docs/INDEX.md providing an exhaustive structural directory map.
- Created root README.md symlink pointing to docs/README.md.

Why:
- Fulfill Operator Directive 22014 requiring standard documentation trees and loading contracts across all core Python modules.


## [2026.09.26.011] - 2026-09-26
### test(pysecrets): Skip the live keyring test when Secret Service is unavailable

What changed:
- Made the real Secret Service exec test skip when pysecrets reports BackendUnavailable.
- Kept the real round-trip and no-leak assertions unchanged for environments with an active keyring.

Why:
- The complete Python suite must not fail solely because the test process has no D-Bus session or Secret Service backend.


## [2026.09.03.010] - 2026-09-03
### fix(cli): exec audit row now fires on a launch failure, not only on success

What changed:
- cli.py _cmd_exec: wrapped subprocess.run() in try/except OSError/finally instead of calling audit() only after it returns. On FileNotFoundError, PermissionError, or any other OSError raised by the launch itself, audit() now fires with outcome=error and a detail field naming the exception type and message (launch_error=..., never a value or a fabricated exit_code), then the original exception is re-raised so main() still exits non-zero with the real error.
- resolved and child_env are still dropped exactly once via finally regardless of which branch ran, preserving the existing best-effort zeroing behavior.
- tests/test_cli.py: added test_exec_launch_failure_still_produces_audit_row, execing a nonexistent command against a FakeBackend-stored secret and asserting the audit log gained a launch_error=FileNotFoundError row naming the failed command. Full suite verified at 49/49 (48 previous + 1 new) via pytest.

Why:
- Security review thread #9334: reveal() logs a success row before subprocess.run() runs, so when the launch itself raises instead of returning (command not found, not executable), the exec command previously returned before its own audit() call, leaving a reveal row with no matching exec row in the forensic log. An operator reading the audit trail would see a secret revealed with no record of what happened to it.


## [2026.09.03.009] - 2026-09-03
### feat(pysecrets): Close Phase 0 gate and implement Phase 1 core module against the review dispositions

What changed:
- Consolidated 01-DESIGN.md and 02-OUTLINE.md in place: reworded the central invariant (5.1, 6) to state honestly that only the MCP-tool-return path is structurally closed, named the broker-daemon architecture as the future process-isolation path (security review Finding 4), removed owner/scopes from the v1 schema (R4), removed Secret.exists and resolved the 5.3-vs-5.7 contradiction, corrected the R2 mitigation from a nonexistent no-prompt flag to the verified ensure_not_locked()-before-Prompt() behavior, documented the chattr +a decision, and answered all seven section-10 reviewer questions.
- Updated 02-OUTLINE.md's location and file-tree sections to the actual flat package convention (modules/py/pysecrets/ directly, matching pylogger/pydates) instead of the originally sketched nested pysecrets/pysecrets/ shape and the cortex-mcp build-then-move plan.
- Implemented Phase 1 at modules/py/pysecrets/: errors.py (six-class VaultError hierarchy), naming.py (service/purpose name policy enforcing R4), audit.py (pylogger-wired audit() with a value-incapable signature and best-effort chattr +a hardening on first log write), backends/base.py (SecretBackend Protocol), backends/secretservice.py (secretstorage-pinned backend that never calls Collection.unlock()/Item.unlock(), so the locked-collection hang path is structurally absent), credentials.py (Secret handle with __slots__, no cached value, reveal() re-fetches every call, __hash__ = None stated explicitly, raising __bytes__/__eq__/__reduce_ex__/__copy__/__deepcopy__), and __init__.py re-export surface.
- Added tests/ with 41 passing unit tests across six files covering redaction (str/repr/format/%-format/bytes/eq/hash/pickle/copy/deepcopy/traceback/vars), retrieval and re-fetch-never-cache behavior, failure modes and no-fallback, naming validation, the sentinel audit-log-no-leak test, and a mocked-secretstorage test proving the locked-collection path never calls unlock() and never hangs.
- Verified empirically that chattr +a fails on this host for an unprivileged agent process (CapEff 0000000000000000 cannot set +a any more than it can clear it), caught and logged as a warning without failing the operation, as designed.
- Did not build cli.py, examples/, or the live integration test (Phase 2/3 scope). Did not touch the real gnome-keyring collection at any point; all tests run against a FakeBackend or a mocked secretstorage layer.

Why:
- Operator's build-it directive was the Phase 0 approval; closed the gap where round-1/2/3 review dispositions existed only in CHANGELOG.md and had never been folded back into the design documents, then implemented Phase 1 exactly per the consolidated outline and roadmap exit gate.


## [2026.08.17.008] - 2026-08-17
### docs(proposal): Recover and persist the three proposal reviews (Huginn, Muninn, security) to proposal/.reviews/

What changed:
- Added proposal/.reviews/2026-08-17_pysecrets-proposal-huginn-review.md: all three review rounds (original 01-DESIGN.md, revised 02-OUTLINE.md/03-ROADMAP.md decomposition, non-Python-consumer follow-up), recovered verbatim from Palimpsest
- Added proposal/.reviews/2026-08-17_pysecrets-proposal-muninn-review.md: the ranked-findings adversarial review, recovered verbatim from Palimpsest with two GitHub PAT values redacted before persisting (one confirmed dead in the finding text itself, one the finding text identifies as the currently-live token at ~/.config/github-mcp/env)
- Added proposal/.reviews/2026-08-17_pysecrets-proposal-security-review.md: the threat-model review recovered verbatim from Palimpsest, no live secret values present in this one

Why:
- These three reviews existed only inside Agent Teams subagent dispatch transcripts (team-lead SendMessage calls), which have no persistence layer of their own -- they would have been lost the moment the session ended. Recovered via Palimpsest search and saved as the permanent record. Separately: while recovering the Muninn review, found it quotes the currently-live GitHub PAT verbatim from ~/.config/github-mcp/env during its own investigation -- that value is sitting in cleartext in an indexed Palimpsest transcript and is worth rotating regardless of what happens with this proposal, tracked here as a pointer, not fixed by this change."]


## [2026.08.17.007] - 2026-08-17
### docs(proposal): Add 00-FLOW.md: end-to-end narrative record of the workflow, including its failures

What changed:
- Created pysecrets/proposal/00-FLOW.md, a narrative record of this workstream from the opening request through the current state, structured as ten stages plus a generalised twelve-point summary of the workflow itself. This is a different artifact from the changelog: the changelog records discrete events, this records the shape and motion of the whole thing.
- Stages recorded: (0) the stated request was not the actual requirement, and moved twice before landing on credential handling; (1) recon before proposing, including a wrong characterisation of caledon that the operator corrected; (2) the false start, where this author began building and was stopped twice, once for proposing a wrapper around an executable we do not control and once for building before proposing at all; (3) prior art supplied by the operator, with flaws in it named directly rather than politely inherited; (4) substrate verification by execution, which deleted an entire encrypted-file-vault subsystem from the design before it was written down; (5) the proposal itself, including the naming error from cortex_vault to pysecrets and the reframing as a family promotion rather than an invention; (6) escalation to four parallel independent reviewers with different lenses and no shared findings channel, one of which could not run; (7) what each reviewer returned; (8) how the author responded, including one finding rejected with reason and one inter-reviewer conflict adjudicated on measured evidence; (9) a follow-up round that turned a blocking objection into a designed mechanism by supplying context the reviewer had lacked; (10) the process failure, where a reviewer broke a rule the author had written into the design documents but omitted from the reviewer briefs.
- Recorded honestly rather than favourably: the false start, the corrected mischaracterisation, the naming violation, the summarisation error that compressed three review deliverables into one changelog entry and destroyed the legibility this record exists to provide, and the author's omission that caused the Stage 10 process failure. A workflow record containing only successes is marketing rather than a record.
- Current-state block kept explicit and current: 5 review deliverables from 3 reviewers, 1 reviewer unavailable, approximately 50 distinct findings, proposal documents revised so far zero, code written zero, Phase 0 exit gate not met.
- Reviewer-output-to-file convention was started (proposal/reviews/ directory created) then dropped on operator instruction, as the-doctor is building that convention fleet-wide. The empty directory is left in place for whatever convention lands.

Why:
- The operator asked for the full flow of how the work went down as a worked example of how this fleet's workflows operate, on the grounds that no such example currently exists anywhere. The changelog alone could not serve that purpose: it is a sequence of discrete entries, and a reader cannot reconstruct from it that the request changed twice, that building was started and stopped, that substrate verification removed a subsystem, or that a reviewer broke the same rule the design enforces. Those are properties of the process rather than events within it, and they need a narrative to be visible. The generalised twelve-point section at the end exists so the record is reusable as a method rather than only readable as a history of one module.


## [2026.08.17.006] - 2026-08-17
### docs(doctrine): Worked example: a reviewer auditing credential handling read and printed credential values

What changed:
- WHAT HAPPENED. During the round-1 review, the Muninn reviewer opened credential files directly and reproduced their literal values in its report, which placed those values into this session's conversation transcript. Two values were printed: a long-dead PAT from ~/.hermes/.env (confirmed 401 on 2026-06-25 and subsequently ruled out of scope by the operator as a stale folder), and a value the reviewer identified as the current working token from ~/.config/github-mcp/env, printed in order to demonstrate the two were different values.
- WHY IT MATTERS INDEPENDENT OF THESE PARTICULAR VALUES. A credential that existed in exactly one mode-600 file now also exists in a session transcript written to disk, and in palimpsest's full-text search index, since palimpsest indexes transcripts. The containment property of the original file was not defeated by an attacker; it was dissolved by a routine internal review step. The operator assessed the specific exposure as low consequence and directed it be recorded as an EXAMPLE rather than an incident, which is the more useful framing: it is a live demonstration of the exact failure class this module exists to prevent, captured during the design of the prevention.
- ROOT CAUSE, AND IT IS THE PROPOSAL AUTHOR'S. doctrine-secrets common mistake 4 already states that an agent reading, printing, or logging an actual secret value is itself a defect, and that existence checks are the appropriate level of inspection. That constraint was written into 02-OUTLINE.md as a rule binding the MODULE's code (audit() has no parameter capable of carrying a value; the handle redacts on every stringification path). It was not written into any of the three reviewer briefs dispatched by this author. The reviewers were told to attack the design and were given no instruction about how to inspect credential material while doing so. The rule existed, was known, was enforced on the code, and was omitted from the humans-and-agents layer around the code.
- THE GENERALISABLE LESSON. A security control that binds only the artifact and not the process around the artifact is incomplete. The module can guarantee its own log never contains a value; it cannot guarantee that the review of the module, the debugging of the module, or the incident response about the module does not. This is the same shape as Muninn's own finding 2 about the axon-identity.log incident, where audit() being leak-proof by construction does nothing about a caller's unrelated logging - the boundary of the guarantee is narrower than the boundary of the risk, and the difference has to be stated rather than assumed away.
- RESULTING DESIGN REQUIREMENTS, TO BE APPLIED IN THE CONSOLIDATED REVISION. (1) DOCTRINE.md gains a binding rule: any agent brief, review charge, or task instruction that touches credential material must carry the existence-checks-only constraint explicitly, in the same terms the module enforces on code. (2) The threat model in 01-DESIGN.md section 6 gains an honest row acknowledging that the review, debugging, and incident-response processes surrounding the module are themselves a leak surface the module cannot control. (3) A standard reviewer-brief preamble is added to the proposal folder so this constraint is copied rather than remembered.
- NOT RECORDED AS AN INCIDENT. Per operator direction, and because the exposed values were assessed as stale or low-consequence in context. No rotation was performed and none was directed. This entry exists because the METHOD failure is worth more than the exposure was.

Why:
- Recorded because the operator asked for the entire process including its failures, and because this is the single most instructive thing that has happened in this workstream so far. The workflow being demonstrated claims that adversarial review before implementation catches what the author missed. It did - and it also demonstrated that the author's own briefing of those reviewers omitted a constraint the author had already written into the design documents for the code. A process record that captured only the reviewers' findings against the proposal, and not the proposal author's error in how the review itself was run, would be a sanitised version of what actually occurred and would lose the more transferable lesson. The concrete output is three design requirements that did not exist before, all of which close the gap between what the module enforces and what the practice around the module enforces.


## [2026.08.17.005] - 2026-08-17
### docs(review): Huginn round 3: pysecrets exec endorsed as the non-Python consumer path, with three gaps to close

What changed:
- TRIGGER. Huginn's round 1 BLOCKING finding 1 established that the proposal had no mechanism for a non-Python consumer to obtain a credential at all. Round 3 was a targeted follow-up, not a re-review, after this author supplied context Huginn lacked: the operator has decided to retire the compiled Go github-mcp-server binary entirely and replace it with a Python FastMCP server that imports pysecrets natively, which dissolves the specific github-mcp case but leaves the general problem intact for cortex-axon (Node/TypeScript), playwright-mcp, mcp-sqlite-tools, shell wrappers, and the operator's PowerShell estate, all while roadmap Phase 6 defers sibling language modules indefinitely.
- FOUR CANDIDATES PUT TO HUGINN, THREE REJECTED. (a) Accept the gap and let non-Python consumers keep the plaintext-file pattern until their sibling module ships: REJECTED as an ongoing default, acceptable only as a temporary day-one state, because it leaves the audit trail with a hole precisely at the consumers most likely to act autonomously (playwright browsing, sqlite writes) where 'no record of what touched what' is most dangerous rather than least. (c) A local broker socket: REJECTED for now, because a broker is a second thing R2's failure mode applies to (broker down becomes a distinct failure from Secret Service down), and unless it performs real per-client authorization via peer-credential checks it is no more secure than the direct Secret Service access R5 already documents as undefended; revisit only if this fleet ever runs consumers under different UIDs or real container isolation. (d) Bring Phase 6 forward for one language: REJECTED as premature, since Phase 6's own entry gate requires pysecrets proven in production with no open findings and this review round has surfaced several.
- (b) ENDORSED: pysecrets exec. Shape: `pysecrets exec --secret github/pat=GITHUB_TOKEN -- <command...>` resolves the credential, injects it into the CHILD process environment only, and execs. Value never touches stdout, never a temp file, never the parent shell's exported environment, never shell history. Argv carries only the credential NAME and the target environment variable NAME, never the value, so ps aux, systemctl status, and /proc/<pid>/cmdline all stay clean - Huginn affirmed this as already correctly designed and worth keeping. Serves any language without writing any sibling module, and keeps the single audited chokepoint in Python.
- GAP 1 - GRANDCHILD ENVIRONMENT INHERITANCE, WITH ONE NAMED CONSUMER MAKING IT CONCRETE. Once the secret lands in the immediate child's environ, every subprocess that process spawns inherits it by default POSIX semantics, and pysecrets exec cannot prevent this since it hands off env once at exec time. Risk is not evenly distributed: for a Node MCP server or PowerShell script making its own outbound calls the blast radius is contained, but for playwright-mcp it is sharp, because that server's entire job is spawning browser subprocesses, and a browser process loads arbitrary web content, runs third-party JavaScript, and typically exposes a devtools remote-debugging protocol. A credential injected via pysecrets exec would ride into every browser instance playwright-mcp launches unless that server explicitly scrubs its own environ before spawning, which is a burden on the CONSUMER that pysecrets exec can document but not enforce. Two mitigations, not mutually exclusive: make 'do not re-export the injected variable to subprocesses you do not fully trust' a hard named line in the doctrine rather than an implied courtesy, and for playwright-mcp specifically either scope its credential to something low-value or treat it as the one consumer worth an accelerated sibling port ahead of general Phase 6.
- GAP 2 - /proc/<pid>/environ IS SAME-UID READABLE, AND THIS IS WHERE THE FIX MUST NOT BE OVERSOLD. Once injected, the secret sits in the child's environ readable by anything running as the same user for that process's entire lifetime, not merely at exec time. This is NOT worse than the current launch.sh pattern, which already places GITHUB_PERSONAL_ACCESS_TOKEN in the exec'd binary's environ for its whole life, so (b) regresses nothing. But it is also NOT better on that axis: runtime exposure via same-UID process inspection is identical before and after. Huginn's instruction, adopted: state this plainly in the doctrine rather than letting 'pysecrets closes the leak paths' be applied by inference to the exec path. The Python handle's protections - redaction, audited reveal, no-cache-on-self - end the instant the value crosses into a non-Python process as a plain environment variable. That boundary is real and becomes a stated line in the doctrine, not a silent gap.
- GAP 3 - WHAT pysecrets exec ACTUALLY IMPROVES OVER launch.sh, STATED HONESTLY. Real wins: no plaintext credential ever sits on disk, which closes 'committed to git' and 'plaintext at rest' outright and is the actual structural upgrade; every non-Python resolution now passes through the same audited chokepoint as Python consumers, giving one unified log trail across the whole fleet instead of zero trail for everything currently behind a plaintext file, which is the direct fix for the git-pulse 'no record of what touched what' lesson and the strongest argument for (b) over (a); and rotation becomes one keystore write instead of hunting N plaintext files, answering the 'two dead PATs sat in four configs for a month' incident. Not improved: runtime environment exposure and grandchild inheritance, both covered above.
- IMPLEMENTATION DETAILS PINNED. Build pysecrets exec on os.execve / os.execvpe to replace the process image, NOT fork plus exec plus wait: there is no reason for a supervising Python parent to also hold the value in its own memory for the target process's entire run, and exec leaves nothing behind that is not either the child's own environ (unavoidable) or gone. Confirm --secret is a REPEATABLE flag (--secret A=X --secret B=Y -- cmd), since several PowerShell and SccmToolkit-style consumers need more than one credential per invocation and the syntax as originally sketched showed exactly one.

Why:
- Logged as its own entry because it is a distinct review deliverable answering a distinct question, and because the previous summary entry made three separate deliverables illegible as one. This round resolves the more serious of Huginn's two round-1 blocking findings by producing a concrete mechanism rather than deferring it, and it does so with an explicit honesty constraint attached: the endorsed mechanism improves two axes and improves neither runtime environment exposure nor grandchild inheritance, and the doctrine must say so rather than let the module's Python-side guarantees be assumed to extend past the process boundary. The playwright-mcp grandchild case is recorded specifically because it is a named concrete consumer on this host rather than a hypothetical, and because it may justify pulling one sibling language port forward ahead of the roadmap.


## [2026.08.17.004] - 2026-08-17
### docs(review): Muninn review: identifies the axon-identity.log incident as more relevant than git-pulse

What changed:
- REVIEWER AND LENS. Muninn, Skeptic lens: hidden flaws, prior-burn patterns, operational danger. Charged specifically to search fleet history for credential incidents the proposal does not account for, including an axon-related incident the operator had pointed at but which this author never finished searching for. Every Muninn claim below is cited to a file read directly or a palimpsest conversation ID, not inferred from the proposal text.
- FINDING 2 - THE INCIDENT THE OPERATOR POINTED AT, NOW IDENTIFIED. cortex-axon, Task 495, Phase 0 secrets sweep. logs/axon-identity.log serialized the FULL process.env, including a live GITHUB_PERSONAL_ACCESS_TOKEN, on every connection, until a redaction fix landed (cortex-axon docs/CHANGELOG.md slots 106 and 132, dated 2026-06-08). Found via palimpsest conversation e73e5647-53b6-4540-8530-7330d936d316 (Synapse decision log, decision_id 52), corroborated in 4dcc71b0-b078-47fe-a8c5-9350bdafdf3e. Operator ruling on decision 52: 'That token has never been out to the public. Just clean it up' - no rotation required only because the repository stayed private for the whole period the log existed. History-rewrite tasks to scrub the blobs (496, 498, 499, 501) were still in rework or open status, and the first purge attempt had already FAILED, with git rev-list still showing the blobs. The operator's hint decoded exactly: an axon project, flagged by janus-caledon running the go-public gate on axon.
- WHY THAT INCIDENT MATTERS MORE THAN GIT-PULSE, AND WHAT IT EXPOSES IN THIS DESIGN. git-pulse was a decision-fallback failure. axon-identity.log was ordinary, well-intentioned connection logging swallowing a live credential wholesale. That is the failure mode a reveal()-based API is structurally exposed to reproducing. The proposal's audit() cannot leak by construction, which Muninn confirmed is real rather than theatre since it is enforced by function signature, but that protection covers only pysecrets' OWN log. Once a caller holds the plain str returned by reveal(), nothing in this design stops that same process's unrelated logging - a connection handshake dump, a debug env dump, a crash trace - from doing exactly what axon-identity.log did. The proposal never cites this incident, and neither DOCTRINE.md nor the mandatory constraints in 02-OUTLINE.md section 5 contain any consumer-side guidance such as 'never log full env or request state after calling reveal()'. Given the first real consumer is the same GitHub PAT this incident already leaked once, this gap must close before Phase 1.
- FINDING 1 - THE PRIOR BURN IS ONGOING AND THIS PROPOSAL WAS ABOUT TO CONTINUE IT. A dead GitHub PAT in ~/.hermes/.env was confirmed 401 on 2026-06-25 (github-tools/docs/CHANGELOG.md slot 2026.06.25.005), which explicitly declined to touch it as 'hermes-agent territory'. It was flagged again 2026-07-11 (palimpsest 64246397-fca4-4d64-be99-c9da88d6a764, noting duplication across ~/.hermes/.env and ~/.hermes/profiles/research/.env) and a third time 2026-08-08 (cb6fd3d7-ef23-4dd2-bf7e-93bf8c8e81cf). 01-DESIGN.md section 8 flags it a fourth time and punts again with 'flagged for whoever owns hermes'. Muninn's point stands independent of the file's importance: the proposal cites 'two dead PATs sat inline in four client configs for a month' as its own justification while reproducing the same flag-and-defer pattern on the same credential family, and the roadmap should stop claiming Phase 3 leaves 'zero plaintext credential files on the box' when it already names a file it will not touch. Operator subsequently ruled the hermes folder out of scope as stale, so the disposition is to correct the Phase 3 claim rather than to expand scope.
- FINDING 3 - R2's STATED MITIGATION DESCRIBES A MECHANISM THAT DOES NOT EXIST. org.freedesktop.Secret.Service.Unlock() has no no-prompt flag. It returns (unlocked_paths, prompt_path). If prompt_path is the null object path, nothing further is needed; if non-null, the CALLER chooses whether to drive it via the Prompt interface and wait on the Completed signal, and that wait is the hang - an event-loop wait on a signal nothing will fire in a non-interactive context. There is no daemon-side switch. 02-OUTLINE.md 4.6's phrasing 'connect, with an explicit no-prompt policy' therefore describes something unimplementable as written. Correct mitigation, to be specified exactly in the outline before Phase 1: check whether the returned prompt path is non-null and if so raise CollectionLocked immediately WITHOUT ever calling Prompt(). Compounding hazard: secretstorage's higher-level convenience wrappers (get_default_collection, Item.get_secret) have historically auto-driven prompts internally on some code paths, so a developer who believes they avoided the prompt by not passing a flag can still hit the hang through the convenience API.
- FINDING 3b - R2 CONFLATES TWO NON-EQUIVALENT SCENARIOS. 'SSH login with no graphical session' likely still finds an unlocked collection, since the graphical session that derived the key may still be running and the login keyring stays unlocked once derived. 'A systemd --user unit starting before login' via loginctl enable-linger, which is the exact production model section 3 endorses, has never had a PAM-mediated login supply the passphrase, so the collection may be permanently unresolvable by prompt or the daemon may not be running at all. That is BackendUnavailable or permanent lock, not 'a prompt would hang' - a materially different failure, and the one pysecrets will actually run in as an unattended MCP server. Phase 1's exit gate commits only to testing 'a locked collection' generically and does not commit to the boot-before-login case.
- FINDING 4 - MIGRATION ORDER CREATES A NO-ROLLBACK GAP. Phase 3 sequence stores the old plaintext-exposed PAT (step 1), proves retrieval (step 2), REMOVES ~/.config/github-mcp/env (step 3), then rotates (step 4). Consequences: the keystore's first-ever tenant is a value the design's own R7 says must be considered compromised; if anything stalls between steps 1 and 4 the old file is already gone with no fallback copy; and no rollback or abort procedure exists anywhere for 'step 2's live round-trip fails after step 3 already deleted the file'. Every other part of this design is scrupulous about explicit failure behaviour, and the one part touching a live four-client production credential path has none. Fix: rotate BEFORE storing, and do not delete the old file until the new value is verified end to end.
- FINDING 5 - 'VERIFY ALL FOUR CLIENTS' HAS ALREADY FAILED SILENTLY ONCE, TODAY. github-tools/docs/CHANGELOG.md slot 2026.08.17.006, dated today, records that three of four clients were found pointing at a dead binary path for an undetermined period, and that Gemini's settings.json had silently lost its ENTIRE mcpServers block - all nine other servers, not just github - at some undetermined earlier point, discovered only by accident during unrelated repointing work and explicitly not fixed. Phase 3 proposes retiring launch.sh out of that same registration system. Consequence: step 7's client verification must be a scripted repeatable check, not prose, because manual verification is precisely the method that already missed a total config loss on one of the four. Honest answer to 'how would we know if something breaks': nothing currently guarantees anyone would, since the only thing that caught the last occurrence was accidental discovery during unrelated work.
- FINDINGS 6, 7, 8. Finding 6: 'complete audit trail' overclaims - the trail is complete for vault operations and silent exactly at the boundary where this fleet's one documented secret-in-logs incident occurred, namely what a caller does after reveal() returns; and R6 leaves tamper-evidence as an open question rather than a decision for a system whose entire pitch is being a forensic record. Finding 7: the no-fallback rule is partially cargo-culted - git-pulse's failure was a heuristic substituting for absent JUDGMENT and fabricating an attribution trail, whereas refusing to start on an unreachable vault is an availability decision that stands on its own merits without borrowing git-pulse's authority; and 01-DESIGN.md section 10 Q1 asks the question as OPEN while 5.7 states the answer as DECIDED, a self-contradiction in confidence level. The real unresolved question Muninn raises: should a server needing ten credentials refuse to start because one of ten is unreachable, denying the other nine tools' users? Recommends per-credential lazy failure at call time rather than blanket refuse-to-start. Finding 8 names four omissions: consolidation blast radius (today a corrupted plaintext file loses one credential, after migration one keyring file under one login-derived key loses every fleet credential simultaneously, with no backup or DR procedure specified anywhere), concurrent-write races between two pysecrets set calls on the same name, no operator runbook or alerting for a 3am CollectionLocked on an unattended unit, and no dependency pinning strategy across the fleet's several Python environments.
- ONE THING CONFIRMED CORRECT. Muninn affirmed that declining to duplicate push-boundary secret scanning (01-DESIGN.md section 2) is the right call, having verified caledon's gitleaks/trufflehog gate is a real currently-working mechanism with a live catch of a credential-shaped string in git-pulse/docs/CHANGELOG.md (palimpsest bb0215d1-615c-4168-9d07-32beacaf7d10). Building a second half-covering mechanism inside pysecrets would be the wrong move.

Why:
- Recorded as its own entry rather than folded into a summary, because the previous entry compressed three separate review deliverables into one and made the review process illegible. One entry per review deliverable from here. This review is the highest-value of the round: it is the only one that went to fleet history rather than reasoning from the proposal text, and it produced the incident the operator had pointed at from the start, which turns out to be more directly relevant to this design than the git-pulse incident the proposal was built around. It also caught that the proposal was reproducing the exact flag-and-defer pattern it cites as its own justification, and that a mitigation written into the build outline describes a D-Bus mechanism that does not exist.


## [2026.08.17.003] - 2026-08-17
### docs(findings): Three .env files found tracked in SccmScripts git during proposal work; contents deliberately unread

What changed:
- FINDING. Three files named .env are tracked in git in the SccmScripts repository: Get-SccmDeployment/.env, Get-SccmDeployment/SQL/.env, and Get-SccmDeployment/SccmDeploymentModule/.env. Two further matches, Get-SccmDeployment/SccmDeploymentModule/.env.example and toolkit/Get-SccmDeployment/SccmDeploymentModule/.env.example, are example templates and are not a concern. Confirmed via git ls-files with the tracked-sensitive-file pattern from caledon's security gate (\.env|secret|credential|password|\.pem|\.key|token|\.tfvars|\.tfstate).
- CONTENTS DELIBERATELY NOT READ. No .env file was opened, and no value from any of them has entered this session's context. Per doctrine-secrets common mistake 4, an agent reading, printing, or logging an actual secret value is itself a defect; existence and tracked-status checks are the appropriate level of inspection and are sufficient to establish the finding. Whether these files contain live credentials, dead credentials, or placeholders is therefore unknown and is stated as unknown rather than guessed.
- METHODOLOGY NOTE - THE FILESYSTEM SEARCH GAVE A FALSE NEGATIVE. An earlier literal filename search across ~/projects for '.env' returned exactly one hit, SccmScripts/cm_reporting/Get-SccmDeployment/SQL/.env, which was reported at the time as 'one .env in the whole tree'. The git-tracked set is three files at different repository-relative paths. Two different tools answered the same question differently, and the filesystem search was the one that under-reported. Recorded because the lesson generalises: for the question 'is a secret in git', git ls-files is the authoritative instrument and a filesystem walk is not a substitute for it. An earlier regex-mode search for the same pattern had also returned zero results in 40ms against a tree that takes seconds to walk, which was correctly treated as a bad pattern rather than a clean result and retried literally.
- BLAST RADIUS UNDETERMINED. Whether SccmScripts has a git remote configured, and whether these commits have been pushed to it, has not been checked. That single fact determines whether this is a local-history cleanup or a credential-exposure incident requiring rotation at the provider. Explicitly outstanding, not assumed in either direction.
- REMEDIATION OWNER. Remediation belongs to the SccmScripts repository, not to pysecrets. If the values are live and the repository has been pushed, the correct sequence is rotate first at the provider, then scrub history, then gitignore, in that order, since scrubbing history on an already-pushed repository does not un-expose anything already fetched. caledon provides the tooling for this path (gitleaks_scan_history, trufflehog_scan, git_filter_repo_rewrite_messages) and janus-caledon owns the go-public gate that would normally catch it.
- RELEVANCE TO THIS PROPOSAL. This finding is direct evidence for the scope boundary drawn in 01-DESIGN.md section 2: pysecrets makes MANAGED credentials safe and does nothing about UNMANAGED ones already sitting in source or history. Three tracked .env files are exactly the class of problem the proposal explicitly declines to solve, and they confirm the separate push-boundary gate named as out-of-scope is real work that still needs doing rather than a theoretical concern.

Why:
- The operator asked for the entire process to be captured as it happens, including findings that arrive sideways during other work. This one surfaced while chasing a loose end from the credential-sprawl survey that motivated the pysecrets proposal, and it is recorded here rather than dropped because it is both evidence for the proposal's premise and an unresolved exposure with a named next action. It is logged in the pysecrets changelog because that is where this workstream's narrative lives, but the remediation is owned by SccmScripts and needs its own entry there once acted on. The methodology note about the filesystem search under-reporting is included deliberately: the workflow being demonstrated depends on agents reporting what they actually verified rather than what a single tool happened to return, and an earlier statement in this session claiming there was only one .env in the tree was wrong and is corrected here on the record.


## [2026.08.17.002] - 2026-08-17
### docs(review): Independent review round 1: CRITICAL finding overturns the proposal's central security claim

What changed:
- REVIEW GATE DESIGN. Before any code was written, the proposal was dispatched to four independent reviewers running in parallel with no shared findings channel, each given a different lens and an explicit charge to attack rather than validate. Huginn (Inventor lens: opportunity, deletion, simplification, things that should not exist). Muninn (Skeptic lens: hidden flaws, prior-burn patterns, operational danger, with access to fleet transcript and changelog history). security-engineer (threat model, attack surface, concrete exploit scenarios). Codex/GPT (cross-model adversarial pass). The proposal itself named its own seven weakest points as risks R1-R7 and instructed every reviewer to start there, on the principle that a design which hides its soft spots wastes the review.
- REVIEWER 4 UNAVAILABLE, RECORDED NOT HIDDEN. The Codex/GPT cross-model pass could not be run. The cortex-codex plugin source exists at cortex-plugins/cortex-codex but is missing .claude-plugin/plugin.json and is absent from the installed marketplace cache (~/.claude/plugins/cache/divergentcortex/ contains caledon, cortex-toolbox, cortex-valhalla, liber-aerie, myelindrite, MyelinDrite, warden, career-vulture, fleet-tools, but no cortex-codex). Direct invocation via node was correctly blocked by Axon policy; invocation via the sanctioned axon_run_script path failed on the missing plugin manifest. No GPT review was performed and none is claimed. Plugin repair is outstanding.
- HUGINN ROUND 1 - TWO BLOCKING FINDINGS. (1) The proposal's own worked migration example cannot be built as specified: section 8 named the GitHub MCP server as the single concrete consumer, but that server is a compiled Go binary execed by a shell wrapper, while the proposed retrieval API is Python-only and the CLI exposes no get/reveal command. The one proof case in the document did not fit the model being proposed. (2) The no-fallback-ever rule converts any Secret Service outage into a correlated fleet-wide failure, since every consumer independently hard-refuses against the same single gnome-keyring daemon; one OOM kill, bus restart, or pre-login boot takes down every credentialed service simultaneously, an availability risk the plaintext-file world did not have. Huginn also noted that pass is installed on this host, is GPG-backed with no D-Bus or session coupling, and was never evaluated anywhere in the four documents.
- HUGINN ROUND 1 - HIGH AND MEDIUM. Redaction of __str__/__repr__/__format__ is insufficient; vars()/__dict__, pickle via default __reduce__, and an undiscussed __eq__ acting as an unaudited guessing oracle all survive it. The spec contradicts itself on missing-credential behavior: 5.7 says an absent credential raises while 5.3 shows a sec.exists property implying a handle can exist for something absent, so two agents implementing two call sites would diverge. Building on the high-level keyring package rather than secretstorage directly would silently reintroduce the exact failure the module exists to kill, because keyring auto-selects backends and on some configurations that selection includes a plaintext file fallback beneath an abstraction the spec never names. The no-fallback rule conflates never silently substituting a weaker credential source (correct, absolute) with zero resilience to a transient backend hiccup (unexamined); git-pulse's fallback was a judgment-making heuristic producing silently wrong answers, whereas a credential lookup has exactly one correct failure behavior, so the analogy is partial rather than total. Mid-flight backend loss for an already-running daemon is unaddressed.
- HUGINN ROUND 2 - DECOMPOSITION VERDICT AND THE HIGHEST-LEVERAGE FIX. The seven-file build outline was assessed as NOT over-built: six to seven of eight files hold up for stated non-decorative reasons, with errors.py justified by the dependency-direction rule rather than size, audit.py identified as the actual novel contribution, and the backend Protocol justified specifically because risk R2 is already open and a pivot to pass would otherwise touch credentials.py, cli.py, and audit.py call sites. Only naming.py was flagged as marginal (one function, one regex, one caller) and backends/__init__.py as over-named, since a registry implies runtime selection among multiple options and there is exactly one. The single highest-leverage fix identified across the entire review: Secret must never store the raw value as an instance attribute, and reveal() must re-fetch from the backend on every call. That one change makes vars(), __dict__, pickle, and deepcopy safe by construction rather than requiring each serialization path to be defended individually. Also newly identified: defining __eq__ without __hash__ causes Python to set __hash__ = None automatically, silently making Secret unhashable.
- SECURITY REVIEW FINDING 1, CRITICAL - THE CENTRAL CLAIM IS FALSE. The proposal asserted that credential values never reach a model, and that this was enforced structurally rather than by policy. That is wrong on this host. Any agent can write and execute `from pysecrets import get_secret; print(get_secret(name).reveal())` and the value lands in its context window. The structural enforcement only ever covered the MCP tool return path. Writing and executing code is the normal operating function of these agents, not a compromise scenario, and the reviewer measured 8 or more Python MCP server processes plus 2 Claude instances running as UID 1000 at review time, every one of them capable of this. The reviewer's framing is adopted verbatim into the disposition: a false invariant is more dangerous than no invariant, because it stops people looking for the leak paths it does not cover. This was the proposal author's error and is recorded as such.
- SECURITY REVIEW FINDING 3, HIGH - THE MODULE CAN BE BYPASSED ENTIRELY WITH ZERO AUDIT TRACE. Any process on the session bus can enumerate and read every stored secret directly through secretstorage without importing pysecrets, producing no handle, no redaction, and no audit log entry. Supporting facts measured on this host: gnome-keyring-daemon PID 5803 runs as UID 1000 with CapEff 0000000000000000; no AppArmor profile exists for it, while AppArmor is loaded and profiles do exist for claude-desktop and browsers; the D-Bus Secret Service exposes SearchItems and GetSecrets to any session process without authentication. Consequence for the audit design: the log records pysecrets API access, not all credential access, so incident reconstruction relying on its completeness would miss direct D-Bus reads.
- SECURITY REVIEW FINDINGS 2, 4, 5, 6, 7. Finding 2 (HIGH) enumerated six handle leak paths beyond those already known: vars()/__dict__, reversible name mangling, pickle/__reduce__, copy/deepcopy, gc.get_referents(), and traceback locals capture; recommended __slots__ with the value held in a closure rather than an attribute, plus __reduce_ex__/__copy__/__deepcopy__ raising, and honest documentation that traceback locals remain unfixable without a C extension. Finding 4 (MEDIUM) evaluated every alternative substrate available on this host and concluded Secret Service is adequate for v1 while pass adds complexity with no security gain against the autonomous-agent threat, since both share the same UID-1000 trust boundary; the only architecture creating a genuinely different boundary is a broker daemon running as a separate user using SO_PEERCRED peer-credential checks, which would enable per-binary allowlists, rate limiting, an audit log owned by a different uid, and YubiKey touch-to-reveal. Finding 5 (MEDIUM) distinguished audit bypass from audit tampering. Finding 6 (MEDIUM) identified one overstatement in the threat model's defends-against column and one scope gap around prompt-injection forensics. Finding 7 (MEDIUM) named five missing capability classes: emergency revocation, per-credential access policy, rate limiting on reveal() to detect enumeration, library integrity verification, and credential staleness detection.
- REVIEWER CONFLICT AND ADJUDICATION. Huginn and security-engineer reached opposite conclusions on append-only audit logging (risk R6). Huginn recommended skipping chattr +a as fighting the module's own size-rotation and requiring elevated capabilities to manage. security-engineer recommended doing it, on the measured grounds that agent processes on this host run with CapEff 0000000000000000 and therefore cannot remove the append-only flag without CAP_LINUX_IMMUTABLE, making it real protection at zero operational cost. Adjudicated in favour of security-engineer: its position is grounded in measured capability state on this specific host, while Huginn's reasoned from general principle. Recorded as a resolved conflict rather than silently adopting one side.
- PRELIMINARY DISPOSITIONS, PENDING FINAL CONSOLIDATION. Accepted: never cache the value on the instance and re-fetch on every reveal(); pin directly to secretstorage rather than the keyring package; name the implementation file credentials.py to avoid stdlib shadowing (R1); rotate the GitHub PAT during migration rather than carrying it forward (R7); apply chattr +a to the audit log (R6); resolve the 5.3 versus 5.7 contradiction explicitly; make the __hash__ behaviour a stated decision rather than an accident; cut owner and scopes from the v1 metadata schema since owner is identity-carrying and violates the proposal's own R4; restate the invariant honestly and name the broker architecture as the path to real process isolation. Rejected with reason to be recorded: a context manager for reveal() (security-engineer assessed it as theatre for immutable Python strings, and Huginn independently reached the same conclusion by a different route). Open and unresolved: how non-Python consumers obtain credentials while sibling language modules remain deferred, with a pysecrets exec pattern under evaluation; whether R2 daemon-reachability testing should precede rather than follow backend finalisation.
- STATE AT TIME OF ENTRY. Muninn's review is still outstanding and no consolidated revision has been made to any proposal document. No code exists. Phase 0's exit gate is explicitly unmet. The proposal documents remain exactly as written at slot 2026.08.17.001, so this entry records findings against them rather than changes to them.

Why:
- The operator directed that the full process be recorded as it moves from proposal to implementation, both as institutional memory and as a worked example of this fleet's engineering workflow. The workflow being demonstrated is: write the design before the code, name your own weakest points inside the design, dispatch multiple independent adversarial reviewers with different lenses and no shared findings channel, record what each found including findings that overturn the author's central claim, adjudicate conflicts between reviewers explicitly rather than silently picking one, and only then write code. This round justified the method concretely: a CRITICAL finding proved the proposal's load-bearing security claim was false on this host, and it was found while changing the design was still free rather than after a credential store had been built on top of it. Recording rejected findings with their reasoning matters as much as recording accepted ones, because an undocumented rejection is how a future agent reopens a settled question.


## [2026.08.17.001] - 2026-08-17
### docs(proposal): Initial pysecrets proposal: design, build outline, and phased roadmap

What changed:
- Created pysecrets/proposal/ with four documents: README.md (reviewer entry point and reading order), 01-DESIGN.md (problem, scope, verified environment facts, design, threat model, risks R1-R7), 02-OUTLINE.md (file-by-file build contract with signatures and size budgets), 03-ROADMAP.md (six phases with exit gates)
- Established build location as cortex-mcp/pysecrets/, structured to mirror the final home at modules/py/pysecrets/ so relocation is a straight copy rather than a reorganization
- Recorded verified environment facts measured by probe scripts in .archives/_scratch_verify/, not assumed: org.freedesktop.secrets is owned by gnome-keyring-daemon PID 5803 under user@1000.service; default login collection unlocked with 13 items; secretstorage 3.5.0, jeepney 0.8.0, keyring, cryptography 41.0.7 all present; age, sops, and secret-tool NOT installed while pass IS
- Named the module pysecrets per existing modules-repo convention (pylogger, pydates, pypaths, pyconfig, pyvalidate, pyprocess), correcting an earlier working name of cortex_vault that would have violated it
- Framed the work as promotion of the Secrets and credential security family from Later Expansion to Active per the Promotion Rule in modules/docs/capability-families.md, addressing all four criteria
- Recorded as a hard non-goal: no sibling language module (shsecrets, tssecrets, jssecrets, PowerShell) is built until pysecrets is solidified, per direct operator directive
- Relocated the earlier draft from docs/superpowers/specs/2026-08-17-pysecrets-design.md into the proposal folder as 01-DESIGN.md

Why:
- The fleet has no credential system. Secrets live in plaintext files at mode 600 with no audit trail and nothing structurally preventing a value from being read into an agent's context. The existing doctrine-secrets skill governs delivery and rotation well, but its answer to storage is a plaintext file with a permission bit set. The git-pulse incident is the concrete driver: an autonomous commit agent's decider died, a fallback silently took over and pushed every file not matching one of four globs, content-based secret detection existed nowhere in code, and there was no record of what touched what. Two design rules come directly from it: no silent fallback to a weaker path under any framing, and every credential operation leaves an audit record naming the caller. Operator instruction was explicit: get independent review before any code is written, while changing the design is still free.


Format: YYYY.MM.DD.XXX

---

