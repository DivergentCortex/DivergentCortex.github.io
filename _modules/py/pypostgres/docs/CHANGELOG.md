# Pypostgres Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.17.2233] - Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres
Derive the session bus for pysecrets and keep credential backend errors distinct in pypostgres

pysecrets SecretServiceBackend derives unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus when DBUS_SESSION_BUS_ADDRESS is unset, applying it only while secretstorage initializes and restoring the environment afterward. pypostgres resolves the stored credential before opening any pool or connection so pysecrets VaultError failures such as BackendUnavailable propagate unchanged instead of being reported as DatabaseConnectError; other setup failures stay sanitized. Tests cover the fallback, environment restoration, and credential failures across query, connection and identity hosts.

## [2026.11.21.2139] - Document transaction caller failure propagation
Document transaction caller failure propagation

Describe unchanged caller exceptions and sanitized database failures after rollback.

## [2026.11.21.2138] - Align identity fixture with current provider projection
Align identity fixture with current provider projection

Include the agent provider column required by the current identity resolver.

## [2026.11.21.2137] - Prove transaction refusal rollback on PostgreSQL
Prove transaction refusal rollback on PostgreSQL

Check the caller exception identity and driver failure sanitization through the real backend.

## [2026.11.21.2136] - Check caller transaction failure identity
Check caller transaction failure identity

Assert rollback and the original caller exception object for ordinary failures and cancellation.

## [2026.11.21.2135] - Preserve caller transaction exceptions after rollback
Preserve caller transaction exceptions after rollback

Re-raise the caller exception only when the backend returns that same failure after rollback; backend errors remain sanitized.

## [2026.11.21.2134] - Track transaction caller failures
Track transaction caller failures

Prepare the transaction boundary to distinguish caller failures from backend failures.

## [2026.11.16.2076] - pypostgres: README states the unchanged environment path as the same checks and errors
pypostgres: README states the unchanged environment path as the same checks and errors

The README sentence about init_db without settings now says the PYPOSTGRES_* variables are read once with the same checks and the same errors as before, because the bounds checks moved into a shared function while the checks, errors and log text stayed the same. The 2026.11.16.2072 changelog entry's wording "exactly" is superseded by this one.

## [2026.11.16.2075] - pypostgres: integration fixture opens the pypostgres log target at debug level
pypostgres: integration fixture opens the pypostgres log target at debug level

The integration test that checks the query log line carries the name and a parameter count never saw that record: pypostgres declares its own "pypostgres" log target and logs the query record at debug level, while the fixture opened only the default target at the default level. The fixture now opens target_name="pypostgres" with level="debug". The assertion keeps its purpose (the log line carries the name and a parameter count and no secret or parameter value). Test-side change only; no runtime code touched. pypostgres-real: 20 of 20 pass.

## [2026.11.16.2072] - pypostgres: README documents the init_db settings argument
pypostgres: README documents the init_db settings argument

docs/README.md Lifecycle section states init_db(..., settings=None): a PostgresSettings applies to that instance's pool size, statement timeout, row cap, page limit and idle limit only, is checked against the Configuration bounds, and without it the PYPOSTGRES_* variables are read once as before.

## [2026.11.16.2068] - pypostgres: init_db accepts a per-instance settings argument
pypostgres: init_db accepts a per-instance settings argument

init_db(secret_name, *, read_only=True, name="default", settings=None) takes an optional PostgresSettings that applies to that instance's pool size, statement timeout, row cap, page limit and idle limit only, so one process can hold a read instance on the defaults and a write instance with a minutes-long statement timeout. A supplied settings object is checked by the new settings.validate_settings against the same bounds load_settings enforces (the bounds moved into one shared _check_bounds, behaviour of load_settings unchanged) and an invalid one raises DatabaseConfigurationError before any pool opens. settings=None reads the PYPOSTGRES_* environment exactly as before. Duplicate initialization stays an error. runtime.py, settings.py and the tests only; no identity code.

## [2026.11.16.2067] - pypostgres: acceptance status states the clearance recorded at slot 2026.11.10.1917
pypostgres: acceptance status states the clearance recorded at slot 2026.11.10.1917

py/pypostgres docs/README.md and OWNERSHIP.md still called the family a candidate with independent review pending and service adoption not cleared. Both ravens passed it on task 2705 R6 and py/INDEX.md recorded the clearance at slot 2026.11.10.1917; no open clearance condition exists in the changelog or the index. The README acceptance status and the OWNERSHIP closing line now say it is cleared for service adoption, and the same stale sentence in docs/architecture/portable-module-layout.md is corrected. No code changed.

## [2026.11.16.1992] - pypostgres ARCHITECTURE: identity pool leases return open; query-pool close at pool_min=0 scoped to the query pool; release finalization for the identity pool lease change
pypostgres ARCHITECTURE: identity pool leases return open; query-pool close at pool_min=0 scoped to the query pool; release finalization for the identity pool lease change

py/pypostgres/docs/ARCHITECTURE.md states that atomic_write returns each identity lease to the pool open at any pool_min, so the pool keeps the connection idle until max_idle and consecutive atomic_write calls reuse one backend, and that the pool_min=0 close-before-return rule applies to the query pool (postgres.py lines 271-275). Verified against py/pypostgres/identity.py atomic_write (no close in the lease body) and postgres.py.
Release finalization (task #3458 R2, Huginn and Muninn PASS on 73c6044): changed components are py/pypostgres (identity.py, tests, docs) and py/pyidentity (connection.py timing lines, restored in 2026.11.16.1991, tests). py/pypostgres and py/pyidentity carry no version manifest (no pyproject.toml, package.json or .psd1 under either), and this repository has no repo version, so no manifest takes this slot. Timing lines in py/pyidentity/connection.py are temporary by operator 73588 and are not documented in the pyidentity README; pyidentity docs are unchanged under the identity freeze. Runtime state: PROVEN CORRECT in source (467 passed, 1 skipped at 73c6044; 465 passed, 1 skipped after the withdrawal); PROVEN RUNNING and the Part 3 report are not evidenced on the task ledger.

## [2026.11.16.1989] - Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed
Identity pool keeps leased connections open; revocation listener connect and LISTEN are timed

pypostgres IdentityHost.atomic_write no longer closes the leased connection when pool_min is 0, so the pool keeps it idle until max_idle and consecutive identity writes reuse one backend instead of opening a new one per lease. pyidentity logs the revocation listener's database connect (credential fetch plus driver connect), LISTEN issue-to-confirmation, total, and the wait against ready_timeout, as names and millisecond durations only on the identity log target; no decision, limit or refusal changes. Tests: lease reuse in pypostgres test_identity, timing lines in pyidentity test_listener_lifecycle.

## [2026.11.12.1949] - Prove alternate-host identity lifecycle without Synapse application imports
Prove alternate-host identity lifecycle without Synapse application imports

MyelinDrite #3359: a real-PostgreSQL integration case rejects imports of Synapse application modules while a separate Effects host exercises failed-enrollment rollback, enrollment, activation, managed binding, adoption, retained admission, revocation and release. Production identity behavior is unchanged.

## [2026.11.11.1948] - pypostgres: rename tests/test_connection.py to tests/test_connection_host.py (myelindrite task 3359, advisor 96219)
pypostgres: rename tests/test_connection.py to tests/test_connection_host.py (myelindrite task 3359, advisor 96219)

The connection_host test file added in slot 1947 had the same basename as pyidentity/tests/test_connection.py. Neither tests directory is a package, so one pytest run collecting both failed with "import file mismatch". The file is renamed and its content is unchanged. Combined run of pypostgres, pyidentity and pysecrets unit tests: 444 passed, 1 skipped, 32 subtests passed.

## [2026.11.11.1947] - Add pypostgres connection_host, a general raw-connection supply for a service's own data layer
Add pypostgres connection_host, a general raw-connection supply for a service's own data layer

Task #3359 H3/H6, step 1. Operator #69326 directed method (c): Synapse's local connector, data/conn.py, moves into the modules. Until now pypostgres had only the identity host's dedicated raw-connection pool, which is reserved for pyidentity admission, and a statement API that requires a named statement per call. That left no canonical way to supply raw connections to a service's own SQL.

- New pypostgres/connection.py, holding ConnectionHost and connection_host(secret_name, *, settings=None). It is exported from pypostgres/__init__.py.
- One pool of SecretConnection connections per host. Each connection runs with autocommit off, dict rows, and a statement_timeout taken from the supplied PostgresSettings. The pool keeps the stored service/purpose name and never a revealed DSN, and it never shares the identity host's pool.
- connection() leases a transactional connection. psycopg_pool returns the connection through the connection's own context, so a clean exit commits and an exception rolls back. A caller's explicit commit still works. This is data.conn.get_conn's behavior.
- atomic_write() leases the same way and records the connection in a ContextVar. Nested connection() and atomic_write() calls in the same context then join that transaction, and the outermost block alone commits. This is data.conn.atomic_write together with _shared_transaction. current_connection() exposes the open transaction.
- connect_fn() yields a direct autocommit connection for LISTEN, never pooled. close() closes the pool.
- Only the lease is translated. PoolTimeout, PoolClosed and a driver error during the lease raise DatabaseConnectError and are logged with the reason. An exception raised inside the caller's block, including a driver error, propagates unchanged after the rollback.
- Callers that must keep identity_host's pool or timeout untouched pass explicit settings, because the PYPOSTGRES_* environment values are process-wide.

New tests in pypostgres/tests/test_connection.py use a fake pool and need no driver: commit and rollback, an untranslated consumer error, each lease-failure refusal with the body not run, a closed host, separate leases for separate blocks, joined composition, rollback after a joined block, and thread isolation. 18 passed together with test_identity.py, and ruff is clean.

## [2026.11.11.1940] - pypostgres: SecretConnection keeps the stored DSN's server options (task 3359)
pypostgres: SecretConnection keeps the stored DSN's server options (task 3359)

psycopg lets a connect keyword replace the same DSN parameter outright (psycopg/conninfo.py make_conninfo: tmp.update(kwargs)), so the pool's options='-c statement_timeout=N' keyword dropped any options the stored DSN carried, such as a scratch-schema search_path. SecretConnection.connect now joins the stored options and the requested options when both exist; a DSN without options, or a call without an options keyword, is unchanged. The revealed DSN is parsed in a local inside the existing sanitized try block and is never logged. New tests/test_secret_connection.py covers the merge, the DSN-without-options case and the no-keyword case (3 passed, ruff clean). Live services pick this up only on their next restart.

## [2026.11.11.1938] - Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block
Task 3359 Pass 1 remediation: export pyidentity.labels, enforce the launcher-claim boundary in code, order the pypostgres import block

pyidentity/__init__.py now exports the M12 label rules from labels.py (load_roster, snap_to_roster, resolve, resolve_trusted, is_bare_provider_token, is_bare_roster_name), which were built but unreachable as pyidentity.X (Huginn V1 finding 1). MyelinDrite Synapse consumes them through data.identity_route under PYIDENTITY, supplying the roster and the canonical-id switch as host values.

pyidentity/tests/test_launcher_claim_boundary.py enforces the M13 contract in code (Muninn V2 finding 2): an AST scan fails if any pyidentity module other than launcher_claim.py and the package export imports launcher_claim, names launcher_agent_id or read_proc_environ, or reads SYNAPSE_AGENT_ID, so no admission, binding, reservation or registration path can reach the claim. A probe test proves the scan detects each reference form. launcher_claim.py's contract docstring names the test.

pypostgres/postgres.py: the first-party pylogger and pysecrets imports are separated from the third-party group (I001, handoff 1817).

## [2026.11.11.1937] - pypostgres strict driver typing for the identity host (task 3359 W23)
pypostgres strict driver typing for the identity host (task 3359 W23)
- `SecretConnection` is generic over psycopg's `Row`. Its `connect` override keeps psycopg's exact signature, so `mypy --strict` with the real driver and pool types reports no issues, with no ignore and no cast.
- `secret_name` is read from the connection parameters. A missing name or a caller-supplied conninfo DSN is refused with `ValueError`. The error log records only whether each one was supplied.
- `backend.Cursor` exposes `description`, `rowcount` and `statusmessage` as read-only properties, matching `PostgresCursor`.
- The identity host's listener connects as `SecretConnection[dict[str, Any]]`.
- The pypostgres-real integration test asserts the refusal and checks that no secret is resolved for a refused call.

## [2026.11.11.1936] - Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool
Task 3359: real-PostgreSQL seat-guard premise corrected; pypostgres driver imports precede the lease try; driver-free tests independent of psycopg-pool

- pyidentity/tests/integration/test_identity_postgres.py: the pyidentity-real run (cortex-pg #3362, 7 of 8 passed) failed at "DID NOT RAISE SeatAlreadyLive". Diagnosis from source: reserve stores tmux_session = agent_id when none is given (pyidentity reservations.py:236, identical to Synapse data/reservations.py:236). The seat guard trusts terminal generation proof over database presence, so a live reservation whose launch pane holds no provider CLI is reclaimed as stale, not refused. The test process is no such CLI, so the guard was correct and the test premise was wrong.
  - The refusal case now fixes the generation proof to "original CLI running" in a scoped monkeypatch, asserts SeatAlreadyLive, and checks that the first seat stays live as the only reservation.
  - New test_a_seat_without_its_cli_is_reclaimed_on_real_sql proves the real-proof branch on real SQL: the stale seat is abandoned, its binding closes in the same transaction, and instance 2 is allocated live.
- pypostgres/identity.py: atomic_write imports the psycopg and psycopg_pool exception classes before its try. A missing driver now raises ImportError rather than UnboundLocalError from the except clauses.
- pypostgres/tests/test_identity.py: the composition tests stand in psycopg_pool exception classes only when the interpreter lacks the package, so the driver-free contract runs on any interpreter.

## [2026.11.11.1935] - Task 3359: transaction composition moves into pypostgres; settings reads accept the caller's connection (i7 W21, findings 1 and 5, in progress)
Task 3359: transaction composition moves into pypostgres; settings reads accept the caller's connection (i7 W21, findings 1 and 5, in progress)

- modules py/pypostgres/identity.py: IdentityHost composes transactions. An atomic_write opened while the same host already has one open in the calling context joins it instead of leasing another connection; the outermost block alone commits or rolls back, and an exception from a joined block reaches it unchanged. New current_connection() returns the open transaction's connection in the calling context, or None. Each host keeps its own ContextVar, so contexts and hosts never share a transaction.
- pypostgres tests: tests/test_identity.py gains 6 driver-free composition cases over a fake pool (join, late-failure rollback, inner exception, sequential leases, thread isolation, two hosts). tests/integration/test_postgres.py gains test_r6_nested_atomic_write_composes_one_transaction, which runs on the one-connection pypostgres-real pool, so a nested call that leased instead of joining would fail.
- pypostgres docs/README.md and docs/ARCHITECTURE.md describe the composition contract and current_connection().
- synapse data/identity_route.py: _OneTransactionHost and its use of data.conn._shared_transaction are removed. The PYIDENTITY host is the plain pypostgres identity_host. New identity_transaction() opens the canonical identity transaction for Synapse operations that combine identity and their own writes.
- synapse data/settings.py: settings_control_plane_available, get_setting_definition, resolve_setting and try_resolve_setting take an optional conn. try_resolve_setting runs the read on that connection inside a savepoint, keeping its never-fail default rule.

## [2026.11.10.1916] - Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Apply the same logging standard fix the #2705 REWORK found in the shared mechanics: Database query, page, write and transaction failures now record the safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; duplicate-name initialization records its rejection. The file index now lists DOCTRINE.md alongside CONTRACT.md. No behavior changed; the pure-fake suite remains unrun pending pysqlite-contract activation.

## [2026.11.10.1915] - Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Huginn findings 1-8: every Database query, page, write and transaction failure now records its safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; SecretConnection.connect records per-physical-connection intent, verified acquisition and failure by stored name without the DSN; IdentityHost.atomic_write records the closed-pool rejection and every DatabaseError, PoolTimeout, PoolClosed and psycopg translation with the fixed refuse_admission action; duplicate-name initialization records its rejection. This entry also covers the pending pysqlite documentation and test edits from task #3335.

## [2026.11.10.1913] - Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Split out of the pydb candidate so SQLite is an independent canonical module with no PostgreSQL code or engine dispatch. This entry covers the SQLite-only foundations and transport: fixed pyerrors taxonomy and sqlite3 error-code classification, SQL-named dictionary Page, row projection, driver seam, SQLite statement and page-metadata construction with ? and :key markers and _pysqlite_limit, SQLiteSettings ingested through pyconfig under PYSQLITE_* and checked through pyvalidate, the caller-scoped TransactionCursor with explicit bind refusal, the instrumented Database layer, and the exclusive bounded sqlite3 lease adapter with read-only URI, query_only, busy and progress deadlines, and rollback-failure quarantine. Tests, documentation and the pure-fake suite follow. Native SQLite proof remains blocked on operator DM #74730, so the module stays not cleared for adoption.

## [2026.11.10.1911] - Fix pypostgres peer-check findings before review (task #2705 R6).
Fix pypostgres peer-check findings before review (task #2705 R6).
Add IdentityHostError, a DatabaseError and RuntimeError, and have IdentityHost.atomic_write convert pool, driver and database failures to it so pyidentity's admission boundary catches them, records last_refusal, stops the listener and returns None instead of escaping with a live LISTEN connection. Correct the documented settings variables from PYPOSGRES_* to the implemented PYPOSTGRES_*, and repair family documentation navigation so the README footer links resolve from both the family root and the docs directory. The real-PostgreSQL suite gains a fail-closed admission regression.

## [2026.11.10.1910] - Document the pypostgres API, architecture and identity host wiring (task #2705 R6).
Document the pypostgres API, architecture and identity host wiring (task #2705 R6).
Add the family README with lifecycle, query contract, identity host wiring, PYPOSGRES_* settings and verification paths; the architecture record of the pool, transaction, dictionary-row and LISTEN boundaries; and the file index. Also correct the real-suite credential-failure test to use the patch context manager after the first pg_test run exposed it.

## [2026.11.10.1909] - pypostgres tests and lifecycle exports (task #2705 R6).
pypostgres tests and lifecycle exports (task #2705 R6).
Add the driver-free contract suites for the PostgreSQL query layer, statements, settings, registry and identity-host argument contract; the disposable real-PostgreSQL suite carries the proven PostgreSQL behaviour forward and adds identity-host proof: atomic_write commit, rollback and dictionary rows, autocommit LISTEN delivery, a pyidentity admission round trip through the pypostgres interfaces with revocation refusing the next verify, and sanitized connect_fn credential failure. Export the public facade and lifecycle registry, and add the requirements list.

## [2026.11.10.1908] - Create py/pypostgres as the canonical PostgreSQL module (task #2705 R6, operator #68024).
Create py/pypostgres as the canonical PostgreSQL module (task #2705 R6, operator #68024).
Split out of the pydb candidate so PostgreSQL and SQLite are independent canonical modules. This entry covers the PostgreSQL-only foundations and transport: fixed pyerrors taxonomy and SQLSTATE classification without SQLite branches, SQL-named dictionary Page, row projection, driver seam, PostgreSQL-only statement and page-metadata construction with _pypostgres_limit, PostgresSettings ingested through pyconfig under PYPOSTGRES_* and checked through pyvalidate, the caller-scoped TransactionCursor, the instrumented Database query/page/write/transaction layer, the psycopg pool with name-only pysecrets connection creation, and the pyidentity host interfaces IdentityHost.atomic_write and IdentityHost.connect_fn. Tests, documentation, real-PostgreSQL proof and the pg_test suite registration follow under the same task.
