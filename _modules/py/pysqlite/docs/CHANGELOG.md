# Pysqlite Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.14.1976] - pysqlite: README Diagnostics states which records name the database, which name the file, and which carry no name
pysqlite: README Diagnostics states which records name the database, which name the file, and which carry no name

py/pysqlite/docs/README.md Diagnostics paragraph reconciled with sqlite.py and runtime.py. Backend-level records (connections opened and closed, failed connection setup, rollback failure that closes the backend) name the file; init_db, completed write, committed transaction, close_db and the failed query, page, write, transaction and backend-close records name the database; rejected init_db arguments log an error without a name; get_db on an unregistered name raises DatabaseConnectError without a record. Release finalization for py/pysqlite (task #3335 R1, Huginn and Muninn PASS): the family ships no native manifest (no pyproject.toml, package.json, .psd1 or plugin.json), so this slot is its version of record. The module stays a candidate: native SQLite proof is blocked on operator DM #74730, and adoption clearance and pydb archival remain open.

## [2026.11.14.1975] - pysqlite: INDEX rows follow the rework; native fixture opens its log at debug
pysqlite: INDEX rows follow the rework; native fixture opens its log at debug

docs/INDEX.md drops the bind refusal from the transaction row, describes the default-gate and registry log tests, and states the native suite has 14 functions. The native suite's databases fixture opens its log at debug because test_duplicate_columns_overflow_errors_and_logs reads back a debug record that the default file gate drops (the same class the pure-fake suite had in 2026.11.14.1972); the suite remains unrun.

## [2026.11.14.1974] - pysqlite: tests and docs follow the rework (default-gate log tests, writer lock case, 14-function native suite, masking and level documentation)
pysqlite: tests and docs follow the rework (default-gate log tests, writer lock case, 14-function native suite, masking and level documentation)

Tests: DatabaseTests keeps its debug-level setUp for the per-statement lines it reads; new DefaultGateLoggingTests and two RuntimeTests open the log at info and read back the write, commit, close, close-failure, init, registry-close and read-only-create records with the database name; test_database and fakes drop the bind, statusmessage, sqlstate and snapshot expectations (borrow events are (borrow, read_only)); the native suite gains test_writer_scope_takes_the_write_lock_before_its_first_read and a rollback-quarantine log assertion, loses the bind test, and is unrun. Docs: README and ARCHITECTURE state the info, success, error and debug record split, the BEGIN IMMEDIATE writer scope, that a caller exception inside transaction() leaves as DatabaseError with no cause (BaseException cancellations propagate unchanged, as pypostgres does), and drop the bind, statusmessage and sqlstate text; the native suite count is 14, not the 11 stated in the earlier entry and README. pysqlite-contract pure-fake suite: 40 passed.

## [2026.11.14.1973] - pysqlite: success and state-change records at default gate, writer scopes take the write lock, PostgreSQL-shaped surface removed
pysqlite: success and state-change records at default gate, writer scopes take the write lock, PostgreSQL-shaped surface removed

Raven rework of the module source. Write completed, transaction committed, backend opening, closing and closed, and registry init and close now log at info or success with the database name (pypostgres parity); per-statement started and completed records stay at debug. A read-only create refusal in init_db is logged at error, close_db logs the removed registry entry, a failed backend close is logged at error, and a rollback failure that closes the backend to new leases is logged at error naming the file. Failure records carry the database name. A writer scope now opens with BEGIN IMMEDIATE so a read-then-write scope waits for the write lock within busy_timeout instead of failing at once with SQLITE_BUSY after a concurrent commit; reader scopes keep the deferred BEGIN and their snapshot. Removed the always-failing bind (Cursor, SQLiteCursor, TransactionCursor), the always-None statusmessage, DatabaseError.sqlstate and the ignored snapshot parameter of Backend.transaction and SQLiteBackend.transaction, plus the redundant local import in sqlite.py. Tests and docs follow in the next entry.

## [2026.11.14.1972] - pysqlite: DatabaseTests opens its log at debug so the debug records it reads back are written
pysqlite: DatabaseTests opens its log at debug so the debug records it reads back are written

py/pysqlite/tests/test_database.py setUp now calls init_log(..., level="debug"). The tests read back the per-statement metric, started and transaction committed records, which database.py and transaction.py log at debug; pylogger's file gate drops debug unless CMLOG_LEVEL or level= enables it, so the two tests that assert those lines (query metrics and the scoped transaction) failed whenever the process environment carried no CMLOG_LEVEL, as in the pg_test child. The module's log levels are unchanged. The pysqlite pure-fake suite (test_database, test_foundations, test_runtime, test_statements) is 35 passed with CMLOG_LEVEL unset.

## [2026.11.10.1916] - Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Mirror failure-record logging in pysqlite and index its doctrine binding (task #3335 R0).
Apply the same logging standard fix the #2705 REWORK found in the shared mechanics: Database query, page, write and transaction failures now record the safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; duplicate-name initialization records its rejection. The file index now lists DOCTRINE.md alongside CONTRACT.md. No behavior changed; the pure-fake suite remains unrun pending pysqlite-contract activation.

## [2026.11.10.1915] - Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Fix pypostgres failure-record context from the raven REWORK (task #2705 R6).
Huginn findings 1-8: every Database query, page, write and transaction failure now records its safe statement identifier and duration_ms before the sanitized log_error diagnostic; scoped bind and statement failures record duration and statement name while still poisoning the scope; SecretConnection.connect records per-physical-connection intent, verified acquisition and failure by stored name without the DSN; IdentityHost.atomic_write records the closed-pool rejection and every DatabaseError, PoolTimeout, PoolClosed and psycopg translation with the fixed refuse_admission action; duplicate-name initialization records its rejection. This entry also covers the pending pysqlite documentation and test edits from task #3335.

## [2026.11.10.1914] - pysqlite transport, lifecycle and pure-fake suites (task #3335 R0).
pysqlite transport, lifecycle and pure-fake suites (task #3335 R0).
Complete the SQLite module source surface: sqlite3 exclusive lease adapter, process-local init/get/close registry, public facade, and the driver-free contract suites for settings, statements, Database and runtime. The SQLite error classifier uses the documented SQLite primary result codes (PERM 3, BUSY 5, LOCKED 6, READONLY 8, INTERRUPT 9, AUTH 23) behind the driver's extended code mask, so it has no dependency on optional sqlite3 module attributes. The native 11-function suite is copied and shipped unrun; native SQLite execution remains blocked on operator DM #74730 and the module stays not cleared for adoption.

## [2026.11.10.1913] - Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Create py/pysqlite as the canonical SQLite module (task #3335 R0, operator #68024).
Split out of the pydb candidate so SQLite is an independent canonical module with no PostgreSQL code or engine dispatch. This entry covers the SQLite-only foundations and transport: fixed pyerrors taxonomy and sqlite3 error-code classification, SQL-named dictionary Page, row projection, driver seam, SQLite statement and page-metadata construction with ? and :key markers and _pysqlite_limit, SQLiteSettings ingested through pyconfig under PYSQLITE_* and checked through pyvalidate, the caller-scoped TransactionCursor with explicit bind refusal, the instrumented Database layer, and the exclusive bounded sqlite3 lease adapter with read-only URI, query_only, busy and progress deadlines, and rollback-failure quarantine. Tests, documentation and the pure-fake suite follow. Native SQLite proof remains blocked on operator DM #74730, so the module stays not cleared for adoption.

