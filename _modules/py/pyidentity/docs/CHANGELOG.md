# Pyidentity Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.21.2133] - Check PostgreSQL attachment result compatibility
Check PostgreSQL attachment result compatibility

Assert that the recorded provider remains a log diagnostic only.

## [2026.11.21.2127] - Keep the provider diagnostic out of attachment results
Keep the provider diagnostic out of attachment results

Log the verified binding row provider after attachment commits.

## [2026.11.21.2126] - Preserve the Python attachment result shape
Preserve the Python attachment result shape

Keep the provider for diagnostics out of returned attachment data.

## [2026.11.21.2125] - Verify the recorded provider through PostgreSQL adoption
Verify the recorded provider through PostgreSQL adoption

Exercise a provider-free bootstrap against the resolved agent row.

## [2026.11.21.2124] - Prepare PostgreSQL adoption log verification
Prepare PostgreSQL adoption log verification

Use the test fixture to capture the bootstrap diagnostic.

## [2026.11.21.2119] - Cover the resolved provider in bootstrap logs
Cover the resolved provider in bootstrap logs

Check default-argument admission and the recorded provider diagnostic.

## [2026.11.21.2114] - Avoid an unverified provider in bootstrap refusals
Avoid an unverified provider in bootstrap refusals

Omit the client label when no identity was resolved.

## [2026.11.21.2113] - Avoid an unverified provider in bootstrap intent
Avoid an unverified provider in bootstrap intent

Omit the client label before the identity has resolved.

## [2026.11.21.2112] - Log the recorded provider after server attachment
Log the recorded provider after server attachment

Use the resolved agent provider in the successful bootstrap diagnostic.

## [2026.11.21.2111] - Read the recorded agent provider with binding resolution
Read the recorded agent provider with binding resolution

Include model_provider in the verified binding row for identity diagnostics.

## [2026.11.20.2109] - Keep refusal diagnostics tests off the desktop session bus
Keep refusal diagnostics tests off the desktop session bus

The pure refusal-report test stubs its configuration reader instead of setting the real session bus address in the test process.

## [2026.11.20.2108] - Correct the verified effect protocol description
Correct the verified effect protocol description

The protocol describes post-admission checks rather than the earlier resolution transaction.

## [2026.11.20.2107] - Fail closed on host effect exceptions
Fail closed on host effect exceptions

An effect exception rolls back its transaction, reports only the exception class and stops the admission listener.

## [2026.11.20.2106] - Test revocation before host policy
Test revocation before host policy

The disposable PostgreSQL case closes the binding after the open check and confirms that no effect runs.

## [2026.11.20.2105] - Prepare binding revocation race coverage
Prepare binding revocation race coverage

The admission integration case accepts pytest's monkeypatch fixture for the revocation boundary.

## [2026.11.20.2104] - Document post-admission effect ordering
Document post-admission effect ordering

The effect contract now follows seat and listener checks and locks the already-resolved generation.

## [2026.11.20.2103] - Test refused admission leaves no host effect
Test refused admission leaves no host effect

Disposable PostgreSQL covers missing binding, seat mismatch, listener failure, successful admission and effect rollback.

## [2026.11.20.2102] - Exercise concurrent host effects through admission
Exercise concurrent host effects through admission

Each disposable child process now confirms its listener and enters the verified effect through auto_register.

## [2026.11.20.2101] - Apply host policy after listener-confirmed admission
Apply host policy after listener-confirmed admission

The effect runs after seat and listener checks while the exact generation is locked; listener failure during the effect rolls back its transaction.

## [2026.11.20.2100] - Keep host policy out of resolution
Keep host policy out of resolution

Admission no longer passes the effect into pre-listener resolution.

## [2026.11.20.2099] - Connect admission to exact-generation locking
Connect admission to exact-generation locking

Connection admission imports the module's verified-generation lock and transaction helper.

## [2026.11.20.2098] - Lock the admitted binding generation for host effects
Lock the admitted binding generation for host effects

The module locks the already-resolved binding and reservation and checks both stored and retained generation digests before supplying recorded agent fields.

## [2026.11.20.2097] - Remove pre-admission host effect execution
Remove pre-admission host effect execution

Resolution no longer runs host policy before seat and listener checks.

## [2026.11.20.2096] - Move host effect ownership to admission
Move host effect ownership to admission

The resolver entry no longer accepts a host effect; admission will own its timing.

## [2026.11.20.2095] - Clarify caller-owned binding effect transactions
Clarify caller-owned binding effect transactions

The effect documentation distinguishes module-owned atomic writes from caller-supplied connections.

## [2026.11.20.2094] - Document verified binding effects and listener ordering
Document verified binding effects and listener ordering

The admission contract names the recorded evidence, transaction locks and effect ordering relative to the listener.

## [2026.11.20.2093] - Initialize child test audit targets
Initialize child test audit targets

Spawned disposable test processes use the same preinitialized fake-secret audit setup as the parent fixture.

## [2026.11.20.2092] - Exercise two recorded advisor hosts on PostgreSQL
Exercise two recorded advisor hosts on PostgreSQL

The disposable integration case starts two real child hosts and resolves their distinct recorded bindings concurrently through the effect contract.

## [2026.11.20.2091] - Type the connection admission host effect
Type the connection admission host effect

The optional connection effect follows the verified-binding protocol.

## [2026.11.20.2090] - Import the host effect protocol in admission
Import the host effect protocol in admission

Connection admission references the resolver's verified-binding effect type.

## [2026.11.20.2089] - Type the resolver host effect
Type the resolver host effect

Recorded-binding resolution accepts the explicit VerifiedBindingEffect protocol.

## [2026.11.20.2088] - Define the verified binding effect protocol
Define the verified binding effect protocol

The protocol describes the transaction and recorded identity evidence passed to a host effect.

## [2026.11.20.2087] - Prepare the verified binding effect type contract
Prepare the verified binding effect type contract

The resolver imports Protocol for the host effect interface.

## [2026.11.20.2086] - Test verified binding effects on PostgreSQL
Test verified binding effects on PostgreSQL

The integration case checks recorded identity evidence, refusal without a binding, effect rollback and the separate listener-failure outcome.

## [2026.11.20.2085] - Pass the verified binding effect through connection admission
Pass the verified binding effect through connection admission

Connection admission accepts an optional host effect and passes it to recorded-binding resolution on its transaction.

## [2026.11.20.2084] - Allow host effects on verified recorded bindings
Allow host effects on verified recorded bindings

The resolver can invoke a supplied host effect on the same transaction after process, parent and generation verification, with the recorded agent role and persona locked and without exposing the lease token.

## [2026.11.20.2083] - pyidentity accepts and persists the host's catalog roles at registration
pyidentity accepts and persists the host's catalog roles at registration

registration_rules.resolve_registration_role takes the host's accepted_roles: a declared role in the set is stored and persisted, a role outside it raises UnknownRegistrationRole and stores nothing, and the fixed SELF_REGISTER_ROLES set and the builder fallback are removed. A new agent that declares no role takes the role inferred from its agent_id when accepted, else the host's unassigned_role, else is refused. init_identity gains accepted_roles and unassigned_role; register_agent_identity and activate_launch_identity take an explicit accepted_roles. Reserved system agents stay pinned to system. Advisor capability seeding and generation, binding and admission checks are unchanged. tsidentity ports connection admission only and has no registration or role code, so it needs no change.

## [2026.11.16.1991] - pyidentity timing lines restored to their 73c6044 content on operator 73596 after an advisor error withdrew them in 623f8a9
pyidentity timing lines restored to their 73c6044 content on operator 73596 after an advisor error withdrew them in 623f8a9

py/pyidentity/connection.py and py/pyidentity/tests/test_listener_lifecycle.py are put back by hand to the content committed in 73c6044: the listener connect and LISTEN timing log lines, the wait against ready_timeout, and their two tests. No behavior changes. The two earlier entries stay as written.

## [2026.11.16.1990] - pyidentity timing lines of the previous entry withdrawn on operator 73578; the module is as it was at 2ce68da
pyidentity timing lines of the previous entry withdrawn on operator 73578; the module is as it was at 2ce68da

The listener timing log lines added to py/pyidentity/connection.py and their two tests in py/pyidentity/tests/test_listener_lifecycle.py are removed by hand, so both files are back to their content before the identity pool change. pyidentity carries no change from that work and stays under the identity freeze. The pypostgres identity pool change (leased connections stay open) is unaffected.

## [2026.11.16.1989] - Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed
Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed

pypostgres IdentityHost.atomic_write no longer closes the leased connection when pool_min is 0, so the pool keeps it idle until max_idle and consecutive identity writes reuse one backend instead of opening a new one per lease. pyidentity logs the revocation listener's database connect (credential fetch plus driver connect), LISTEN issue-to-confirmation, total, and the wait against ready_timeout, as names and millisecond durations only on the identity log target; no decision, limit or refusal changes. Tests: lease reuse in pypostgres test_identity, timing lines in pyidentity test_listener_lifecycle.

## [2026.11.14.1962] - tslogger consumes tsconfig and tsdates; root files become barrels over dist
tslogger consumes tsconfig and tsdates; root files become barrels over dist
ts/tslogger reads CMLOG_PATH and CMLOG_LEVEL through tsconfig getEnv (the leaf tsconfig/dist/env.js, so there is no import cycle with tsconfig's own tslogger use) and formats the CMTrace time, date and YYYYMMDD stamp through tsdates formatCmtraceTime and formatLocalDateStamp. The inline process.env reads, the pad and dateStamp helpers and the inline date-field formatting are gone, and the public _cmtraceTime is the tsdates function. CMTrace output is byte-identical to the previous implementation: 4725 comparisons of formatCMTrace, _cmtraceTime, getDatedLogPath and getDatedStartupLogPath over 75 dates (DST edges included), 9 level inputs and two option shapes, under TZ America/Los_Angeles, Pacific/Kiritimati and UTC. The one difference is that formatCmtraceTime and formatLocalDateStamp refuse an invalid Date with a TypeError, where the inline code wrote NaN fields; log() always formats a valid current date.
The root index.ts, logger.ts and cleanup.ts were stale pre-delivery copies that lacked configureLogging, declareTarget, the level gate and redaction, so tests/delivery.test.ts did not compile against them. The two stale files were archived and all three root files are now one-line barrels over dist (index.ts over dist/index.js).
Verified: tests/logger.test.ts, tests/cleanup.test.ts and tests/delivery.test.ts, compiled unchanged, pass against the compiled implementation; npm test passes 55 of 55 including the new tests/foundations.test.mjs (exact CMTrace line, dated stamp, CMLOG_PATH and CMLOG_LEVEL through a child process, and a src scan for process.env and date-field formatting). dist rebuilt; logger.js and logger.d.ts carry the change and redaction differs by one comment line. docs/ARCHITECTURE.md gains a Foundations section and drops the deferral paragraph.

## [2026.11.12.1961] - Changed
### Changed
- pyidentity/docs/README.md now records map row M16, schema ownership. pyidentity owns no schema and issues no DDL at import or call time; DDL appears only in the disposable tests. The document lists the Synapse-owned tables, migrations and NOTIFY channel the module uses, and the rule that a schema change lands as a Synapse migration together with the matching pyidentity change.
- The README now records M13 (launcher_claim.py) and M15 (leases.py) as copied, per CHANGELOG 2026.11.11.1934.
- The README now states that release and abandon close the binding on the reservation's own connection (D03). It no longer says they use a second transaction.
- Task myelindrite #3359, migration document section 8 step 2.

## [2026.11.12.1960] - Reject remaining application roots in import isolation proof
Reject remaining application roots in import isolation proof

Task #3359: include handlers, wake and dashboard in the fresh-process forbidden imports, following Mentor's independent check. The proof remains limited to initial import; the real PostgreSQL alternate-host test covers deferred lifecycle execution.

## [2026.11.12.1959] - Add fresh-process import isolation regression
Add fresh-process import isolation regression

Task #3359: test_independent_import starts Python with an explicit minimal environment and a bounded canonical process runner. Application imports are rejected before pyidentity first loads, and its public lifecycle exports must remain callable.

## [2026.11.12.1958] - Prove pyidentity imports without Synapse application code
Prove pyidentity imports without Synapse application code

Task #3359: add a fresh-interpreter regression that blocks application imports before importing pyidentity and checks the public lifecycle operations are available. This closes the initial-import gap in the existing alternate-host lifecycle proof, which installed its import guard after pyidentity had loaded.

## [2026.11.12.1957] - pyidentity: module-owned generation reads, tmux reap decision, and dead-host release (task 3359)
pyidentity: module-owned generation reads, tmux reap decision, and dead-host release (task 3359)

generation_digest_sql(alias) is the one SQL definition of a generation digest for set-based consumers. get_launch_boundary(conn, agent_id) reads when an agent's newest launch began. inspect_live_generation(agent_id, project_path, tmux_session, conn|atomic_write, lock) reads the live reservation's token inside the module and proves the generation; the token is never returned, two live rows refuse, and a failed lookup propagates. reap_tmux_dead_reservations(project, tmux_sessions|None, effects, atomic_write) releases live reservations whose tmux session is confirmed gone, by exact generation, one transaction each; None preserves all. close_binding_if_host_dead now releases the reservation itself through ReservationEffects, so BindingLifecycleEffects no longer needs release_reservation. Tests: unit suite green; pyidentity-real 17 passed on disposable PostgreSQL, including three new real-SQL cases; two stale D03 unit assertions corrected.

## [2026.11.12.1956] - pyidentity: release and abandon close the binding on the reservation's own connection (D03, myelindrite task #3359)
### pyidentity: release and abandon close the binding on the reservation's own connection (D03, myelindrite task #3359)

`release_agent_instance` and `abandon_agent_instance` (`py/pyidentity/reservations.py`) now call `close_open_binding_for_reservation(..., conn=active_conn)` inside the same transaction that closes the reservation, records the departure and marks the agent offline. Before, a call without a caller connection closed the binding in a second transaction after the first had committed. That left a window where a closed reservation still had an open binding, and a failure there could leave them inconsistent. `shutdown_generation` already used the same connection. The module docstring and the `release_agent_instance` docstring now say this.

Verification: cortex-pg suite `pyidentity-real` on real PostgreSQL passed 14/14. The run includes enrollment, binding and release, rollback of a failed host effect, revocation, and a stale generation unable to close its replacement.

## [2026.11.12.1955] - Document the public live-generation read contract
Document the public live-generation read contract

MyelinDrite #3359: add get_live_generation to the existing pyidentity operation table with required arguments, returned fields, refusal outcomes, database boundary and logging target. The read does not replace generation locks or MCP admission.

## [2026.11.12.1954] - Use the established generation audit target
Use the established generation audit target

MyelinDrite #3359: get_live_generation emits intent, completion and failures to the existing ident.generation target. Invalid input follows the same logged failure boundary; importing the module attaches no file handler.

## [2026.11.12.1953] - Verify live-generation read and fail-closed outcomes
Verify live-generation read and fail-closed outcomes

MyelinDrite #3359: real-PostgreSQL coverage checks the exported read, exact digest, lease rotation, absent and non-live rows, same-connection visibility and omission of lease_token. Additional cases refuse ambiguous rows and invalid agent IDs and propagate unavailable database errors.

## [2026.11.12.1952] - Export the live-generation read from pyidentity
Export the live-generation read from pyidentity

MyelinDrite #3359: expose get_live_generation(conn, agent_id) through the public module namespace and __all__ for consumers that must read a generation without reading lease tokens.

## [2026.11.12.1951] - Add a canonical live-generation read
Add a canonical live-generation read

MyelinDrite #3359: get_live_generation reads the unique live reservation on the caller's connection and returns reservation_id, agent_id, project_path and generation_digest without exposing lease_token. Missing or non-live generations return None; ambiguous rows and database failure refuse instead of selecting or inferring identity. The operation is a snapshot, not a lock or admission.

## [2026.11.12.1950] - Verify generation shutdown through the alternate identity host
Verify generation shutdown through the alternate identity host

MyelinDrite #3359: extend the no-Synapse-import integration proof for shutdown_generation. Missing tokens and live or inconclusive launch evidence preserve the binding; an outer rollback restores reservation and binding together; successful shutdown closes both, marks the agent offline and revokes the retained connection.

## [2026.11.12.1949] - Prove alternate-host identity lifecycle without Synapse application imports
Prove alternate-host identity lifecycle without Synapse application imports

MyelinDrite #3359: a real-PostgreSQL integration case rejects imports of Synapse application modules while a separate Effects host exercises failed-enrollment rollback, enrollment, activation, managed binding, adoption, retained admission, revocation and release. Production identity behavior is unchanged.

## [2026.11.11.1946] - pyidentity: real-PostgreSQL case for lock_receipt_generation (myelindrite task 3359 peer-check item B)
### pyidentity: real-PostgreSQL case for lock_receipt_generation (myelindrite task 3359 peer-check item B)
#### Added
- `pyidentity/tests/integration/test_identity_postgres.py` `test_receipt_generation_lock_matches_refuses_and_serializes_on_real_sql`. It covers:
  - a matching generation returns its reservation_id and the SHA-256 digest of the lease token;
  - a wrong agent, wrong project, wrong model_provider prefix or unknown token each refuses with its ReceiptGenerationRefused reason;
  - a second transaction waits on the first one's FOR UPDATE lock (held 1 s) before it locks the same row.
- The module docstring names the new coverage, and the load case's noqa reason now says the holder_error assertion reports the failure.
#### Verified
- cortex-pg `pyidentity-real` revision 02a495f8 (proposer syn-i7, approved by i4): 11 passed in 4.66 s.

## [2026.11.11.1945] - pyidentity: full-chain concurrency regression case in the real-PostgreSQL suite (myelindrite task 3359 H5)
### pyidentity: full-chain concurrency regression case in the real-PostgreSQL suite (myelindrite task 3359 H5)
#### Added
- `pyidentity/tests/integration/test_identity_postgres.py` `test_concurrent_identity_operations_through_pool_and_secret_service_never_time_out`. A barrier releases 16 threads; each one enrolls, verifies and releases its own seat. They run through a production-shape `identity_host` pool (min 1, max 5, 10 s), whose connections take their credential through the real `pysecrets` `SecretServiceBackend`. That backend runs over an in-memory collection that blocks 15 s whenever two threads share it, which models the lost D-Bus reply behind the live pool_timeout regression. The case asserts every lease completes, `requests_errors == 0`, the pool grew, every connection returns (after in-flight growth settles), the collection saw no overlap, and 16 reservations closed.
- The module docstring now names both wider hosts.
#### Verified
- cortex-pg `pyidentity-real` revision 49158990 (proposer syn-i7, approved by i4): 10 passed.

## [2026.11.11.1944] - pyidentity: lock_receipt_generation owns the provider-receipt generation lock (myelindrite task 3359 H2)
### pyidentity: lock_receipt_generation owns the provider-receipt generation lock (myelindrite task 3359 H2)
#### Added
- `pyidentity.lock_receipt_generation(conn, *, lease_token, agent_id, project_path, model_provider_prefix)` locks the one pending-unexpired or live reservation carrying the lease token FOR UPDATE on the caller's connection, checks agent, canonical project and model_provider prefix, and returns `reservation_id` and the SHA-256 `generation_digest`. It selects explicit columns, never `lease_token`.
- `pyidentity.ReceiptGenerationRefused` (a `ValueError`) carries the refusal reasons Synapse used before: `launch_token is required`, `inactive or ambiguous launch generation`, `receipt identity does not match launch generation`, `receipt provider does not match launch generation`.
- `tests/test_receipt_generation.py`: 9 cases (match, empty, ambiguous, agent, project, provider, null provider, blank token, ValueError subclass).
#### Verified
- pyidentity unit suite 317 passed; ruff clean on the changed files.

## [2026.11.11.1943] - pyidentity: resolve_trusted fails closed when its reservation lookup fails (myelindrite task 3359 rework M1)
pyidentity: resolve_trusted fails closed when its reservation lookup fails (myelindrite task 3359 rework M1)

labels.resolve_trusted now distinguishes "the lookup answered with no reservation", which falls through to resolve() as before, from "the lookup failed". A failure now raises the new ReservationLookupUnavailable (a ValueError subclass, exported from pyidentity) instead of snapping the claim to a roster name. That snap is what turned myelindrite-syn-i7-claude into myelindrite-syn and misdelivered a message during the pysecrets pool outage (task 3359 W43). Connexon's two callers sit inside its anticipated-refusal boundary, so the caller receives the refusal reason.

The refusal text names the claimed id and never the lookup's exception text; the exception class is logged to ident.labels. tests/test_labels_extraction.py replaces the test that asserted the old snap with two tests:
- a no-row answer resolves;
- a raising lookup refuses with ReservationLookupUnavailable, a ValueError whose message carries no driver text.

Checks: pyidentity unit tests 308 passed; ruff clean.

## [2026.11.11.1939] - pyidentity real-PostgreSQL revocation case asserts the exact fail-closed refusal (myelindrite task 3359 L7)
pyidentity real-PostgreSQL revocation case asserts the exact fail-closed refusal (myelindrite task 3359 L7)
- `py/pyidentity/tests/integration/test_identity_postgres.py` `test_closing_the_binding_revokes_the_retained_connection_identity` now checks the exact `verify_process_binding` refusal text that a retained connection receives once its binding is closed, and checks that no binding remains open. Previously it asserted only the ValueError class.
- Proof: cortex-pg pg_test pyidentity-real (suite 64c521fe), 9 passed.

## [2026.11.11.1938] - Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block
Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block

pyidentity/__init__.py now exports the M12 label rules from labels.py (load_roster, snap_to_roster, resolve, resolve_trusted, is_bare_provider_token, is_bare_roster_name), which were built but unreachable as pyidentity.X (Huginn V1 finding 1). MyelinDrite Synapse consumes them through data.identity_route under PYIDENTITY, supplying the roster and the canonical-id switch as host values.

pyidentity/tests/test_launcher_claim_boundary.py enforces the M13 contract in code (Muninn V2 finding 2): an AST scan fails if any pyidentity module other than launcher_claim.py and the package export imports launcher_claim, names launcher_agent_id or read_proc_environ, or reads SYNAPSE_AGENT_ID, so no admission, binding, reservation or registration path can reach the claim. A probe test proves the scan detects each reference form. launcher_claim.py's contract docstring names the test.

pypostgres/postgres.py: the first-party pylogger and pysecrets imports are separated from the third-party group (I001, handoff 1817).

## [2026.11.11.1936] - Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool
Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool

- pyidentity/tests/integration/test_identity_postgres.py: the pyidentity-real run (cortex-pg #3362, 7 of 8 passed) failed at "DID NOT RAISE SeatAlreadyLive". Diagnosis from source: reserve stores tmux_session = agent_id when none is given (pyidentity reservations.py:236, identical to Synapse data/reservations.py:236). The seat guard trusts terminal generation proof over database presence, so a live reservation whose launch pane holds no provider CLI is reclaimed as stale, not refused. The test process is no such CLI, so the guard was correct and the test premise was wrong.
  - The refusal case now fixes the generation proof to "original CLI running" in a scoped monkeypatch, asserts SeatAlreadyLive, and checks that the first seat stays live as the only reservation.
  - New test_a_seat_without_its_cli_is_reclaimed_on_real_sql proves the real-proof branch on real SQL: the stale seat is abandoned, its binding closes in the same transaction, and instance 2 is allocated live.
- pypostgres/identity.py: atomic_write imports the psycopg and psycopg_pool exception classes before its try. A missing driver now raises ImportError rather than UnboundLocalError from the except clauses.
- pypostgres/tests/test_identity.py: the composition tests stand in psycopg_pool exception classes only when the interpreter lacks the package, so the driver-free contract runs on any interpreter.

## [2026.11.11.1934] - pyidentity: M13 launcher claim, M15 lease lifecycle, binding watch, bootstrap orchestration and full real-PostgreSQL coverage (task 3359)
pyidentity: M13 launcher claim, M15 lease lifecycle, binding watch, bootstrap orchestration and full real-PostgreSQL coverage (task 3359)

Implements the plan rows for myelindrite task #3359 as written: docs/identity_module_migration_codex_desktop.md section 3 rows M13 (L57) and M15 (L59), and Appendix A, with the advisor's direction #90948.

Added:
- pyidentity/launcher_claim.py (M13): read_proc_environ and launcher_agent_id. These are a claim utility with a limited contract: never authentication, and never a replacement for recorded-binding admission. Legacy consumers keep working.
- pyidentity/leases.py (M15): ReviewerLease, establish_lease and release_lease, with the launcher transport injected by the host.
  - Kept: incomplete-response cleanup, vendor-prefix removal from the model, provider forwarding, the catalog-agent versus derived-slug request, and release provenance.
  - Host-owned: persona policy and the PowerShell transport.
- pyidentity/watch.py: watch_binding (Appendix A, _watch Move/split). It issues LISTEN before the open check, and reports READY, REVOKED or LISTENER_DIED with exit status 0 or 1.
- pyidentity/service_bootstrap.py: serve_recorded_host (Appendix A, main Move/split). It adopts the recorded host, serves, then releases only through the dead-host check.
- pyidentity/__init__.py exports these.
- tests/test_claims_leases_watch.py: 21 cases.

tests/integration/test_identity_postgres.py adds:
- adoption: the recorded host is adopted, and an unrecorded host is refused with nothing allocated;
- listener revocation: a release reaches the retained ConnectionBindingState, and verify_process_binding then refuses;
- concurrent activations of one generation serialize on its lock;
- a stale generation closes without touching its replacement reservation.

Verification:
- Unit run: 435 passed, 1 skipped.
- mypy --strict on 19 modules: no issues.

## [2026.11.11.1933] - pyidentity and pyprocess docs: step-2 batches 2-4 and read_process_environ (task 3359)
pyidentity and pyprocess docs: step-2 batches 2-4 and read_process_environ (task 3359)

Updates the module docs for the batch 2-4 work that slots 1929-1932 recorded for myelindrite task #3359. No code changed in this entry.

pyidentity/docs/README.md adds a section covering:
- the reservations, seat guard, launch tokens, reclamation, registration, registration rules, activation, labels and control operations, with their signatures and refusals;
- the C01 connection rule and the effect Protocols;
- the log targets;
- the decision not to copy M13 launcher_agent_id or M15 ReviewerLease (advisor #90933);
- the pyidentity-real integration suite.

pyprocess/docs/README.md and docs/INDEX.md document read_process_environ, including that its result can hold credentials and is never identity evidence.

## [2026.11.11.1932] - pyidentity: real-PostgreSQL integration suite for the moved identity SQL (task 3359 step 2)
pyidentity: real-PostgreSQL integration suite for the moved identity SQL (task 3359 step 2)

Adds pyidentity/tests/integration/test_identity_postgres.py for myelindrite task #3359. It runs only inside a cortex-pg disposable cluster; everywhere else it skips at module level before importing the driver stack.

Setup:
- The identity tables are created with the live Synapse column types, CHECK constraints, unique keys and partial unique indexes: agents, agent_instance_reservations, agent_process_bindings and agent_mcp_processes.
- The pypostgres identity host has a one-connection pool, so any nested second connection would time out. That proves the one-connection rule (map C01) on real SQL.

Covered:
- enrollment through handle_control (reserve, activate, persona, every host effect on one connection);
- the live reservation and agents row;
- a valid launch token;
- binding this process, an idempotent repeat bind, and generation_already_bound for another host;
- inspect_launch_process True and False;
- SeatAlreadyLive;
- release that closes the binding and marks the agent offline;
- the closed token reason;
- already_closed;
- full rollback when a host effect fails;
- reclamation of an expired pending lease.

The suite needs its cortex-pg registration, pyidentity-real, before it can run.

Verification: the unit run reports 414 passed and 1 skipped (this module). mypy --strict is clean on 15 modules.

## [2026.11.11.1931] - pyidentity and pyprocess: label rules, control verbs and the /proc environ reader (task 3359 step 2 batch 4)
pyidentity and pyprocess: label rules, control verbs and the /proc environ reader (task 3359 step 2 batch 4)

Copies more of Synapse's identity code for myelindrite task #3359, map rows M12, M13 (mechanics only) and M14. Synapse's own copies are unchanged and still run.

Added:
- pyidentity/labels.py: load_roster(globs), snap_to_roster, resolve, resolve_trusted, is_bare_provider_token, is_bare_roster_name, SEAT_SUFFIX and SEAT_SPEC. The host supplies the roster globs and the canonical-id switch; the module reads no environment.
- pyidentity/control.py: handle_control and the ControlHost protocol, covering the launcher's resolve, release, inspect, bind, enroll and provider_session verbs.
  - Each writing verb runs in one transaction, and every identity operation inside it receives that connection.
  - provider_session and the post-bind stage-executor association stay host-owned.
- pyprocess/inventory.py: read_process_environ(pid), a policy-free /proc environ reader. Its result can hold credentials and is never identity evidence.
- Exports: pyidentity (54 names), pyprocess.
- Tests: pyidentity/tests/test_labels_extraction.py (18) and test_control_extraction.py (13).

Unchanged: refusal reasons, response shapes, label results and the persona refusal.

Log deltas:
- Targets move to ident.labels and ident.control.
- Roster read and scan failures record the exception class instead of its text.
- resolve_trusted logs a failed reservation lookup instead of swallowing it.

Verification:
- pyidentity and pyprocess tests: exit 0, 414 passed, with test_session_bus excluded.
- mypy --strict on 15 modules: no issues.

## [2026.11.11.1930] - pyidentity: generation-bound enrollment and identity registration (task 3359 step 2 batch 3)
pyidentity: generation-bound enrollment and identity registration (task 3359 step 2 batch 3)

Copies Synapse's enrollment and registration identity code into pyidentity for myelindrite task #3359, map rows M10 and M11. Synapse's own copies are unchanged and still run.

Added:
- pyidentity/activation.py: activate_launch_identity and inspect_launch_activation. The generation lock, registration, pending-deadline recheck and finalization all run in one transaction, or on the caller's connection.
- pyidentity/registration.py: register_agent_identity and the RegistrationEffects protocol (ensure_project, prepare_presence, complete). The module owns id validation, display-label and role rules, the reservation/project association, sentinel protection and the agents UPSERT. The host keeps presence announcements, the awaiting-operator flag decision, the thread read cursor, session lookup and advisor capability seeding, all run on the same connection.
- pyidentity/__init__.py now exports activation, registration and the registration rules: 51 names.
- pyidentity/tests/test_registration_extraction.py: 32 cases.

Unchanged: refusal reasons, result shapes, the UPSERT SQL and its parameter order. Log targets move to ident.activation and ident.registration.

Deliberate deltas: the project row and the reservation lookup run on the registration's own connection, and running_version and diverged_count are host values passed in.

Verification:
- pyidentity and pyprocess tests: exit 0, 383 passed, with test_session_bus excluded (pre-existing fixture path).
- mypy --strict on 13 modules: no issues.

## [2026.11.11.1929] - pyidentity: reservation lifecycle, launch tokens, seat guard and reclamation (task 3359 step 2 batch 2)
pyidentity: reservation lifecycle, launch tokens, seat guard and reclamation (task 3359 step 2 batch 2)

Copies Synapse's reservation identity code into pyidentity for myelindrite task #3359, map rows M05, M06 (seat guard), M07, M08 and M09. Synapse's own copies are unchanged and still run; nothing imports the new operations yet.

Added:
- pyidentity/reservations.py: reserve_agent_instance, get_agent_instance_reservation, record_relief_intent, clear_relief_intent, finalize_agent_instance, release_agent_instance, abandon_agent_instance, record_tool_service, and the ReservationEffects protocol (ensure_project, record_departure).
- pyidentity/launch_tokens.py: lookup_launch_token, verify_launch_token.
- pyidentity/reclamation.py: reclaim_stale_reservations.
- pyidentity/seat_guard.py: SeatAlreadyLive, require_available_seat.
- pyidentity/registration_rules.py: validate_agent_id, is_generic_runtime_role_label, raven_persona, is_raven_reviewer, reviewer_canonical_label, infer_governance_role_from_agent_id, resolve_registration_role. These are batch-3 groundwork and are not exported yet.
- pyidentity/__init__.py exports the batch-2 operations.
- pyidentity/tests/test_reservations_extraction.py: 34 cases.
- py/ruff.toml: src = ["."], so module families count as first-party wherever ruff runs.

Behavior:
- Every operation runs on the caller's connection or opens exactly one atomic_write transaction (map C01).
- The seat guard, the job-resume proof and reclamation pass that same connection to the generation proof.
- SQL, state transitions, return shapes, refusal text and log text are unchanged. Log targets move to ident.reservations and ident.seat.

Deliberate deltas:
- The project row is written through effects.ensure_project on the reservation's own connection.
- Missing provenance columns are recognised by SQLSTATE 42703.
- Release and abandon close the binding on the caller's connection when one is supplied, otherwise in a second transaction.
- The seat guard takes its caller label and presence TTL from the host instead of reading the environment.

Import grouping: one blank line added between third-party and first-party imports in pyidentity/connection.py, pyidentity/tests/test_binding_extraction.py, test_generation_proof.py, test_parity.py and test_resolver.py, and in pyprocess/tests/test_process_identity.py, test_process_results.py, test_session_bus.py and test_stdio_peer.py.

Verification:
- pyidentity and pyprocess tests: exit 0, 351 passed, with test_session_bus excluded (pre-existing fixture path).
- mypy --strict on 10 modules: no issues.

## [2026.11.11.1928] - pyidentity and pyprocess: managed binding, adoption, host lifecycle and generation proof copied from Synapse (myelindrite #3359 step 2 batch 1)
pyidentity and pyprocess: managed binding, adoption, host lifecycle and generation proof copied from Synapse (myelindrite #3359 step 2 batch 1)

Copy-first extraction under the identity migration map (myelindrite docs/identity_module_migration_codex_desktop.md, M01-M04, M06). Synapse still runs its own copies; nothing on a live path calls the new operations until the step-3 selector.

pyprocess (new inventory.py, exported from __init__):
- list_tmux_panes(*, env, timeout_seconds) -> TmuxPaneInventory: states listed, server_not_running, socket_missing, unavailable, malformed. Format puts the session name last so a name containing "|" parses.
- process_tree_snapshot(*, env, timeout_seconds) -> ProcessTree: rows None when ps fails, never an empty tree.
- read_process_argv(pid) -> list[str]: /proc/<pid>/cmdline; OSError propagates.
- Policy-free; callers decide absence and liveness. Docs: README section and INDEX rows.

pyidentity (new binding.py, adoption.py, host_lifecycle.py, generation_proof.py; generation.py typed):
- bind_managed_host/parent/launch, inspect_launch_process, resolve_parent_service, bootstrap_parent_host, close_binding_if_host_dead, sweep_dead_process_bindings, BindingLifecycleEffects, inspect_launch_generation, plus lock_generation, canonical_project_path and ActivationRefused, exported from __init__.
- Every operation runs on one explicit connection (map C01): nested binding during adoption and release/presence effects during closure receive the caller's connection instead of opening a nested transaction.
- SQL, refusal codes, reason strings and log text match Synapse HEAD 043a6ae8. Log targets: ident.binding; generation proof ident.generation (was Synapse presence).
- Recorded parity notes: adoption tmux absence now requires exit 1 with "no server running on " at the start, or a missing socket; other text fails closed as managed_process_inventory_unavailable. Removed live_generation's reverse import of Synapse data.process_bindings.

Tests: pyidentity/tests/test_binding_extraction.py, test_generation_proof.py, pyprocess/tests/test_inventory.py. pyprocess+pyidentity suites 317 passed; mypy --strict clean on the six new or changed files.

## [2026.11.11.1927] - pyidentity is the one implementation of Synapse's process-binding primitives (myelindrite task 3359)
pyidentity is the one implementation of Synapse's process-binding primitives (myelindrite task 3359)

resolver.py gains _failure_detail and the failure-path log lines the Synapse copy carried. These are the error or warning record, with only the fixed refusal reason or the exception class, in close_open_binding_for_reservation, resolve_current_process and detach_current_process. Synapse now imports these functions instead of keeping its own copy, so the canonical module keeps the diagnostics its callers relied on. No SQL, refusal reason, process check or return shape changed.

tests/test_parity.py no longer loads myelindrite's synapse/src/identity.py and data/process_bindings.py from disk to compare against them, because they now import this module and the comparison would be the module against itself. Each former parity test pins the same behavior as literal expected values: canonicalize normalization, the sha256 generation digest, the resolved dict and SQL statement sequence of a Connexon admission, refusal reasons, open-binding inspection and closure notification, attach projection, and the connection refusal text.

## [2026.11.09.1888] - Task 3319 R11: pyidentity README documents generation, the stop logging and the thread boundary
Task 3319 R11: pyidentity README documents generation, the stop logging and the thread boundary

py/pyidentity/docs/README.md: ConnectionBindingState lists generation with its rule (a stale listener thread never writes shared state), reset_binding_state states that it advances generation and how the stop is logged, and auto_register step 4 states the per-attempt generation and the listener thread as the failure boundary for the host connect_fn.

## [2026.11.09.1887] - Task 3319 R11: fix the listener cleanup logging, the stale-listener race and the thread boundary in py/pyidentity (P3-1 to P3-3)
Task 3319 R11: fix the listener cleanup logging, the stale-listener race and the thread boundary in py/pyidentity (P3-1 to P3-3)

P3-1 (huginn V5 critical): _stop_listener no longer swallows close() errors with contextlib.suppress. It logs the stop intent at Verbose, a close() failure at Warning (exception class and binding_id only, never raw content), and a verified outcome after the 1.0 second join: Verbose when the thread exited, Warning when it is still alive. The original admission refusal is preserved and nothing is re-raised.
P3-2 (muninn 1): ConnectionBindingState gains generation. auto_register and reset_binding_state advance it; the listener thread carries the generation it started with and, once superseded, stops without writing revoked, last_refusal, listener_conn or listener_ready.
P3-3 (muninn 2): the listener's top-level catch is now except Exception (the thread boundary): it logs the error type at Error, stores the exception in last_refusal and marks revoked, so auto_register refuses instead of adopting a seat with a dead listener.
Tests: py/pyidentity/tests/test_listener_lifecycle.py (9 tests). README updated for generation, the stop logging and the thread boundary.
P3-4: a live psycopg close() probe was refused by Axon for every path (database execution, operator #23599); the exact refusal is recorded on the task.
Also in this slot, candidate-only staging for task 2902 (no live ts/ file changed): .candidate-2728/2902/ts/tsidentity/src/connection.ts and signal.ts rewritten to use a ListenerTask in place of a liveness flag.

## [2026.11.09.1884] - Fix P2-6: clear listener_stop and listener_ready on admission attempt in auto_register (Task #3319)
Fix P2-6: clear listener_stop and listener_ready on admission attempt in auto_register (Task #3319)

- Clear state.listener_stop and state.listener_ready at start of each auto_register admission attempt (after seat_id check) without touching revoked, ensuring retries after resolve refusals start a viable listener thread.
- Add test_auto_register_retry_after_resolve_refusal_succeeds_with_live_listener verifying resolve refusal followed by successful retry leaves listener thread alive and LISTEN awaited.

## [2026.11.09.1883] - Resolve Pass-2 Raven Review remediation ledger P2-1 through P2-4 for pyidentity (Task #3319 revision R10)
Resolve Pass-2 Raven Review remediation ledger P2-1 through P2-4 for pyidentity (Task #3319 revision R10)

- P2-1: Remove BindingRefused catch, warning log, and rethrow from resolve_current_process in resolver.py so refusals propagate cleanly to auto_register as the sole reporting boundary.
- P2-2: Preserve listener setup exceptions in state.last_refusal when connect_fn fails; auto_register detects ready-while-revoked listener, terminates listener, preserves original exception in state.last_refusal, logs refusal once, and returns None with seat_id unassigned.
- P2-3: Implement _stop_listener in connection.py to signal stop event, close connection, and join listener thread on both refusal paths (readiness timeout and window binding closure).
- P2-4: Remove redundant str() from canonicalize in connection.py to match upstream synapse/src/identity.py:230-234 identically.
- Add unit tests validating P2-2 connect_fn exception preservation, P2-3 timeout thread exit, and P2-3 closed-window thread termination and connection release; update pyidentity/docs/README.md.

## [2026.11.09.1882] - Reconcile origin citations with pre-cutover myelindrite commit 48cebd1c and update py/INDEX.md to reflect live Gates G2/G3 proof:
Reconcile origin citations with pre-cutover myelindrite commit 48cebd1c and update py/INDEX.md to reflect live Gates G2/G3 proof:
- connection.py & docs/README.md: cite pre-cutover myelindrite commit 48cebd1c (mcp/connexon/connexon/server.py:525-732) for extracted functions and state
- py/INDEX.md: record live verification across Connexon, Conduxon, and Memexon on commit 34b48b5 (binding 2198, syn #89220)

## [2026.11.09.1881] - Implement R8/R9 additive requirements A1-A3 in pyidentity:
Implement R8/R9 additive requirements A1-A3 in pyidentity:
- A1: add parent_transport keyword parameter to auto_register and forward to resolve_current_process
- A2: add reservation_id to ConnectionBindingState and public return projection
- A3: add last_refusal exception inspection to ConnectionBindingState without re-raising

## [2026.11.09.1880] - Address Huginn and Muninn review findings: remove DSN route and require host connect_fn (closing DB ownership finding); remove unused _lock_host and _canon_path; log revocation notification at success with explicit non-commit note; announce attachment at success after final query; eliminate duplicate error-and-rethrow reporting across resolver boundaries; add listener intent log and failure context with binding_id/op/action; implement live paired parity tests dynamically loading upstream identity.py and process_bindings.py; add real multi-level parent traversal and foreign-owner termination tests; complete README documentation for all 12 exported symbols, returned binding schema, and host init_log requirement; and document Connexon import-time coupling blast radius.
Address Huginn and Muninn review findings: remove DSN route and require host connect_fn (closing DB ownership finding); remove unused _lock_host and _canon_path; log revocation notification at success with explicit non-commit note; announce attachment at success after final query; eliminate duplicate error-and-rethrow reporting across resolver boundaries; add listener intent log and failure context with binding_id/op/action; implement live paired parity tests dynamically loading upstream identity.py and process_bindings.py; add real multi-level parent traversal and foreign-owner termination tests; complete README documentation for all 12 exported symbols, returned binding schema, and host init_log requirement; and document Connexon import-time coupling blast radius.

## [2026.11.09.1879] - Unify identity logging targets to ident.binding across connection, logs/README, docs and identity contract, and document service_name routing vs display semantics
Unify identity logging targets to ident.binding across connection, logs/README, docs and identity contract, and document service_name routing vs display semantics

## [2026.11.09.1875] - Complete Gate G1 pyidentity extraction: resolve pre-flight ledger P1-P7 with host-provided DB context, safe refusal logging, dotted ident.* targets, paired parity test suite, and updated identity architecture contract
Complete Gate G1 pyidentity extraction: resolve pre-flight ledger P1-P7 with host-provided DB context, safe refusal logging, dotted ident.* targets, paired parity test suite, and updated identity architecture contract

## [2026.11.09.1874] - Extract Connexon identity establishment into pyidentity: remove conn.py, enforce caller-provided host DB connections, normalize canonicalize, and implement dotted ident.* logging targets
Extract Connexon identity establishment into pyidentity: remove conn.py, enforce caller-provided host DB connections, normalize canonicalize, and implement dotted ident.* logging targets

## [2026.11.09.1873] - Archive legacy pyidentity and rebuild from Connexon reference
### Archive legacy pyidentity and rebuild from Connexon reference

- Archived legacy subprocess pyidentity directory to .archive per preservation standards (ref task #3319).
- Rebuilt py/pyidentity with errors.py, conn.py, resolver.py, and connection.py matching Connexon in-process identity establishment.

