# Pydb Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1423] - 2026-10-30
Task #2979: pydb README follows its renamed technical-contract binding without changing adoption, credential, database or runner limits.

## [2026.10.30.1330] - 2026-10-30
Task #2979 R2: pydb exposes CONTRACT.md without changing its partial/unapproved service-adoption status.

## [2026.10.30.1329] - 2026-10-30
Task #2979 R2: repair pydb documentation link to database-contract.md.

## [2026.10.26.1121] - 2026-10-26
pydb R4: index the scoped cursor's binding and driver-status responsibilities.

## [2026.10.26.1120] - 2026-10-26
pydb R4: align architecture with zero-minimum lease renewal, scoped read-only binding/status, and SQLSTATE-preserving errors.

## [2026.10.26.1119] - 2026-10-26
pydb R4: document zero-minimum physical lease release and bounded renewal for both engines.

## [2026.10.26.1118] - 2026-10-26
pydb R4: document native binding, command status, SQLSTATE, SQLite capability limits, secrecy and lease lifetime.

## [2026.10.26.1117] - 2026-10-26
pydb R4: document reader-compatible scoped snapshot transactions and failed-bind rollback behavior.

## [2026.10.26.1116] - 2026-10-26
pydb R4: update acceptance documentation with PostgreSQL/contract verification and the remaining SQLite runner dependency, preserving the adoption hold.

## [2026.10.26.1115] - 2026-10-26
pydb R4: explain why the swallowed-binding-error regression requires nested exception contexts.

## [2026.10.26.1114] - 2026-10-26
pydb R4: remove unused fixture unpacking in the native SQLite zero-minimum test.

## [2026.10.26.1113] - 2026-10-26
pydb R4: align SQLite fake-test import grouping with Ruff.

## [2026.10.26.1112] - 2026-10-26
pydb R4: align aliased error-classification imports with Ruff.

## [2026.10.26.1110] - 2026-10-26
pydb R4: align disposable SQLite suite imports with Ruff.

## [2026.10.26.1109] - 2026-10-26
pydb R4: align disposable PostgreSQL suite imports with Ruff.

## [2026.10.26.1108] - 2026-10-26
pydb R4: document the intentional broad adaptation-error sanitization boundary for Ruff.

## [2026.10.26.1107] - 2026-10-26
pydb R4: group SQLite parameter and dialect imports under the adapter's existing import ordering.

## [2026.10.26.1106] - 2026-10-26
pydb R4: align PostgreSQL imports with the existing Ruff import-order contract.

## [2026.10.26.1105] - 2026-10-26
pydb R4: type SQLite description metadata as its native tuple shape for the shared cursor protocol.

## [2026.10.26.1104] - 2026-10-26
pydb R4: close zero-minimum PostgreSQL leases even when transaction configuration raises before entering the transaction.

## [2026.10.26.1103] - 2026-10-26
pydb R4: write native SQLite regressions for read-only snapshot and write refusal, explicit unsupported binding/status, and physical lease closure after success and rollback. Native execution remains held for the authorized runner decision.

## [2026.10.26.1102] - 2026-10-26
pydb R4: extend disposable PostgreSQL suite with native mogrify equivalence and secrecy, pinned read-only snapshots, physical zero-minimum lease closure, statusmessage, and SQLSTATE/error taxonomy regressions.

## [2026.10.26.1101] - 2026-10-26
pydb R4: add pure contract regressions for single-lease read-only binding, safe status and SQLSTATE, failed bind rollback, and SQLite zero-minimum return/renewal using only fake driver objects.

## [2026.10.26.1100] - 2026-10-26
pydb R4: close and remove every returned SQLite connection when pool_min is zero, on success and rollback.

## [2026.10.26.1099] - 2026-10-26
pydb R4: create replacement SQLite leases under the pool condition when no idle connection remains.

## [2026.10.26.1098] - 2026-10-26
pydb R4: wake SQLite lease acquisition when physical connection capacity becomes available.

## [2026.10.26.1097] - 2026-10-26
pydb R4: centralize SQLite physical connection creation for initialization and zero-minimum lease renewal, with sanitized errors.

## [2026.10.26.1096] - 2026-10-26
pydb R4: retain SQLite URI for future zero-minimum leases and validate initial connectivity without keeping an idle connection.

## [2026.10.26.1095] - 2026-10-26
pydb R4: lease SQLite cursors through the common binding/status adapter without exposing driver connections.

## [2026.10.26.1094] - 2026-10-26
pydb R4: add the SQLite cursor seam; absent native binding fails explicitly and statusmessage is None rather than invented metadata.

## [2026.10.26.1093] - 2026-10-26
pydb R4: wire the common parameter type for the SQLite cursor adapter.

## [2026.10.26.1092] - 2026-10-26
pydb R4: extend pure cursor fixtures with recorded binding calls and driver status metadata.

## [2026.10.26.1091] - 2026-10-26
pydb R4: provide scoped bind() and statusmessage on TransactionCursor, with sanitized failures, no bound-SQL logging, and expired-lease enforcement.

## [2026.10.26.1090] - 2026-10-26
pydb R4: allow reader and writer instances to lease a single read-only snapshot transaction; writer scopes remain forbidden to reader instances.

## [2026.10.26.1089] - 2026-10-26
pydb R4: add an explicit read_only keyword to caller-scoped transactions, preserving writer default compatibility.

## [2026.10.26.1088] - 2026-10-26
pydb R4: route PostgreSQL cancellation through SQLSTATE-preserving error classification rather than a code-dropping timeout branch.

## [2026.10.26.1087] - 2026-10-26
pydb R4: retain SQLSTATE on otherwise unclassified driver failures without copying raw exception messages.

## [2026.10.26.1086] - 2026-10-26
pydb R4: retain PostgreSQL SQLSTATE through domain classification for permissions, timeout, connection and statement errors.

## [2026.10.26.1085] - 2026-10-26
pydb R4: carry SQLSTATE separately on canonical CortexError-derived database failures, preserving fixed public messages.

## [2026.10.26.1084] - 2026-10-26
pydb R4: close each PostgreSQL physical connection before pool return when configured pool_min is zero, including error exits.

## [2026.10.26.1083] - 2026-10-26
pydb R4: expose PostgreSQL mogrify binding without execution or SQL logging and the native cursor statusmessage.

## [2026.10.26.1082] - 2026-10-26
pydb R4: extend the internal cursor contract with driver binding and status metadata.

## [2026.10.26.1081] - 2026-10-26
#2705 R3: export TransactionCursor for consumer type annotations without importing a database driver.

## [2026.10.26.1080] - 2026-10-26
#2705 R3: index the scoped transaction implementation.

## [2026.10.26.1079] - 2026-10-26
#2705 R3: describe scoped-cursor ownership and shared safe-error boundary in architecture.

## [2026.10.26.1078] - 2026-10-26
#2705 R3: document caller-scoped writer API, bounded dictionary fetches, expiration, caught-error rollback, engine lock differences and application-owned uncertain-commit reconciliation.

## [2026.10.26.1077] - 2026-10-26
#2705 R3: add SQLite native transaction commit, DDL rollback, reader refusal and cross-connection writer-lock release tests for the approved SQLite pathway. SQLite does not support PostgreSQL row locks.

## [2026.10.26.1076] - 2026-10-26
#2705 R3: extend registered PostgreSQL native suite for caller-scoped DDL/event commit, rollback of DDL and writes on error, reader refusal and cross-connection SKIP LOCKED proof before and after transaction exit. Execution held for #2779.

## [2026.10.26.1075] - 2026-10-26
#2705 R3: extend the registered contract suite for one-lease commit, dictionary cursor consumption, lifetime refusal, read-only and closed gates, rollback/cancellation, swallowed statement errors, overflow, duplicate keys and safe logging.

## [2026.10.26.1074] - 2026-10-26
#2705 R3: format scoped-cursor imports to satisfy the repository lint contract.

## [2026.10.26.1073] - 2026-10-26
#2705 R3: remove the SQLite mask constant orphaned by shared classification.

## [2026.10.26.1072] - 2026-10-26
#2705 R3: unify SQLite scoped and implicit transaction error mapping.

## [2026.10.26.1071] - 2026-10-26
#2705 R3: consume shared SQLite statement error classification.

## [2026.10.26.1070] - 2026-10-26
#2705 R3: use one PostgreSQL statement error mapping for implicit and caller-scoped transactions.

## [2026.10.26.1069] - 2026-10-26
#2705 R3: route PostgreSQL driver classification through the shared error taxonomy.

## [2026.10.26.1068] - 2026-10-26
#2705 R3: expose writer-only Database.transaction(name), committing after a healthy scope and invalidating the cursor before backend cleanup; failures roll back through the existing engine seam.

## [2026.10.26.1067] - 2026-10-26
#2705 R3: consume the scoped transaction cursor from Database.

## [2026.10.26.1066] - 2026-10-26
#2705 R3: prepare Database context-managed transaction imports.

## [2026.10.26.1065] - 2026-10-26
#2705 R3: share safe driver statement classification for scoped cursors and both engine adapters.

## [2026.10.26.1064] - 2026-10-26
#2705 R3: sanitize statement exceptions immediately while preserving cancellation and poisoning caught failures.

## [2026.10.26.1063] - 2026-10-26
#2705 R3: wire transaction cursor to shared safe error classification.

## [2026.10.26.1062] - 2026-10-26
#2705 R3: prepare shared SQLite error classification in the database error module.

## [2026.10.26.1061] - 2026-10-26
#2705 R3: add scoped, bounded dictionary transaction cursor with named statement metrics, failure poisoning, and lease invalidation. Source read back; Database wiring and runner verification pending.

## [2026.10.26.1054] - 2026-10-26
#2705 anti-slop: remove repeated API, timing example and proof narration from architecture; retain only component ownership and engine/snapshot rationale.

## [2026.10.26.1053] - 2026-10-26
#2705 anti-slop: trim README to the required consumption contract, configuration, diagnostic boundaries and authorized test pathways; remove repeated status and implementation narration.

## [2026.10.26.1052] - 2026-10-26
#2705 sweep: remove the redundant rows_statement alias; page rows still execute the original source in the metadata snapshot.

## [2026.10.26.1051] - 2026-10-26
#2705 sweep: regress that registry close failures are recorded once by Database.close and leave the instance available for cleanup retry.

## [2026.10.26.1050] - 2026-10-26
#2705 sweep: remove duplicate write-start noise; no query or failure logging is replaced by a wrapper.

## [2026.10.26.1049] - 2026-10-26
#2705 sweep: remove duplicate page-start noise while keeping contextual intent, success metrics and safe error recording.

## [2026.10.26.1048] - 2026-10-26
#2705 sweep: remove the blind query announcement; retain the statement-name/parameter-count intent record and outcome diagnostics.

## [2026.10.26.1046] - 2026-10-26
#2705 sweep: test frozen Page mutation without a type-ignore escape.

## [2026.10.26.1045] - 2026-10-26
#2705 sweep: test frozen settings mutation through its setter without suppressing type errors.

## [2026.10.26.1033] - 2026-10-26
#2705 anti-slop: remove unused domain base import after simplifying initialization error flow.

## [2026.10.26.1032] - 2026-10-26
#2705 anti-slop: let domain initialization errors propagate naturally instead of catching only to rethrow.

## [2026.10.26.1031] - 2026-10-26
#2705 anti-slop: remove registry import made unused by eliminating duplicate close-error handling.

## [2026.10.26.1030] - 2026-10-26
#2705 anti-slop: remove duplicate registry close error recording; Database.close already records the failure through pylogger.log_error before raising.

## [2026.10.26.1026] - 2026-10-26
#2705 anti-slop: remove tests for retired bounded_rows, retain page-metadata contracts and replace invalid-input type suppressions with explicit casts.

## [2026.10.26.1025] - 2026-10-26
#2705 anti-slop: remove unused bounded_rows SQL path and inline its now-single-caller limit binding into page_metadata. Preserve validated integer binds, source-CTE reuse and SQL-computed completeness.

## [2026.10.26.1024] - 2026-10-26
#2705: fault-inject rollback failure on a real SQLite connection and require preservation of the original exception plus permanent refusal of contaminated leases.

## [2026.10.26.1023] - 2026-10-26
#2705: guarantee SQLite lease release even if cursor or progress-handler cleanup fails.

## [2026.10.26.1022] - 2026-10-26
#2705: fail closed after a SQLite rollback failure instead of returning potentially contaminated transaction state to another borrower.

## [2026.10.26.1020] - 2026-10-26
#2705: close the SQLite missing-file fixture connection before adapter lifecycle checks.

## [2026.10.26.1019] - 2026-10-26
#2705: explicitly close SQLite's external fixture lock connection; its transaction context alone does not close a connection.

## [2026.10.26.1018] - 2026-10-26
#2705: distinguish instrumented public operations from internal Backend/Cursor transaction-test seam; do not endorse bypassing query logging.

## [2026.10.26.1016] - 2026-10-26
#2705: index adapter, lifecycle, dependency and authorized integration-suite artifacts with explicit candidate proof boundary.

## [2026.10.26.1015] - 2026-10-26
#2705: synchronize architecture with actual pool, direct secrets, SQLite lease/shutdown, original-source snapshot reads, safe errors and outstanding runner acceptance.

## [2026.10.26.1014] - 2026-10-26
#2705: document actual synchronous API, direct secret-name resolution, driver boundaries, configuration, SQL snapshot contract and explicit pending authorized acceptance. No production-readiness claim.

## [2026.10.26.1013] - 2026-10-26
#2705: type both engine implementations through Backend before registry construction.

## [2026.10.26.1012] - 2026-10-26
#2705: keep lifecycle transport typing explicit against the shared Backend contract.

## [2026.10.26.1011] - 2026-10-26
#2705: bound SQLite lock waits by both configured busy timeout and statement deadline, rather than allowing a busy wait to exceed the statement limit.

## [2026.10.26.1010] - 2026-10-26
#2705: export synchronous database facade and named lifecycle without importing either optional driver during package import. Candidate acceptance still pending real-engine runners.

## [2026.10.26.1009] - 2026-10-26
#2705: normalize SQLite integration imports for final static preflight.

## [2026.10.26.1008] - 2026-10-26
#2705: add SQLite WAL concurrent-commit proof between actual page statements and real named registry read-only lifecycle coverage.

## [2026.10.26.1007] - 2026-10-26
#2705: regress PostgreSQL page snapshot across concurrent commit between actual metadata and row statements; cover real public registry lifecycle.

## [2026.10.26.1006] - 2026-10-26
#2705: keep leak-canary patch and expected safe exception in one explicit test scope.

## [2026.10.26.1005] - 2026-10-26
#2705: align integration dependency groups with the Python project import classification.

## [2026.10.26.1004] - 2026-10-26
#2705: express real pool-exhaustion test with one context boundary.

## [2026.10.26.1003] - 2026-10-26
#2705: page contract regression distinguishes SQL-metadata limit binding from unchanged row-source parameters.

## [2026.10.26.1002] - 2026-10-26
#2705: regression now requires original source/parameter transport without appended row-cap bind.

## [2026.10.26.1001] - 2026-10-26
#2705: cap page row fetch at the SQL-reported page limit while retaining count-integrity assertion and honest completeness fields.

## [2026.10.26.1000] - 2026-10-26
#2705: page row transport uses original source under the same explicit snapshot as SQL metadata, preserving column identity.

## [2026.10.26.999] - 2026-10-26
#2705: fetch overflow probe from original source cursor so duplicate SQL column names cannot be silently rewritten by a subquery.

## [2026.10.26.998] - 2026-10-26
#2705: prepare query transport for accepted original-source row-name preservation (thread52324).

## [2026.10.26.997] - 2026-10-26
#2705: classify all SQLite connection-setup failures through safe pylogger metadata before resource cleanup.

## [2026.10.26.996] - 2026-10-26
#2705: separate PostgreSQL driver dependencies from canonical-family imports.

## [2026.10.26.995] - 2026-10-26
#2705: document intentional broad exception boundary protecting connection credentials from third-party pool diagnostics.

## [2026.10.26.994] - 2026-10-26
#2705: add driver-free lifecycle regressions for initialization, singleton naming, config errors, failure cleanup and close.

## [2026.10.26.993] - 2026-10-26
#2705: add entry-point-owned named database lifecycle with validated config, lazy driver loading, duplicate-init refusal, get and idempotent close. Candidate pending lifecycle and adapter verification.

## [2026.10.26.992] - 2026-10-26
#2705: make SQLite busy-timeout regression hold a real exclusive fixture lock, then release before progress-deadline check.

## [2026.10.26.991] - 2026-10-26
#2705: add disposable SQLite integration coverage for binding, unchanged keys, SQL metadata, transport write denial, rollback, pool limits, busy timeout/deadline, missing files, close and diagnostic canaries. Execution awaits authorized SQLite pathway.

## [2026.10.26.990] - 2026-10-26
#2705: use require_env for each reviewed runner coordinate; no raw environment or credential reads.

## [2026.10.26.989] - 2026-10-26
#2705: restore canonical logging, path and test-secret imports in integration fixture.

## [2026.10.26.988] - 2026-10-26
#2705: correct integration fixture to canonical require_env API; align imports for pending fixture edit.

## [2026.10.26.987] - 2026-10-26
#2705: add real PostgreSQL integration suite for reviewed pydb-postgres runner: actual pool, secrets transport, roles, binding, metadata, transactions, deadlines, exhaustion and leak canaries. Execution pending.

## [2026.10.26.986] - 2026-10-26
#2705: create integration suite directory for sanctioned database runners.

## [2026.10.26.985] - 2026-10-26
#2705: declare PostgreSQL pool and secret-storage runtime dependencies; SQLite remains standard-library only.

## [2026.10.26.984] - 2026-10-26
#2705: normalize SQLite imports for preflight.

## [2026.10.26.983] - 2026-10-26
#2705: classify pool initialization failure safely before cleanup.

## [2026.10.26.982] - 2026-10-26
#2705: record safe classified PostgreSQL connection failure metadata without values.

## [2026.10.26.981] - 2026-10-26
#2705: normalize PostgreSQL domain imports before adapter preflight.

## [2026.10.26.980] - 2026-10-26
#2705: add SQLite Backend with exclusive bounded leases, mode=ro plus query_only, pyconfig-backed busy timeout, progress deadline, transactional snapshot reads, rollback and shutdown. No real-driver proof claimed.

## [2026.10.26.979] - 2026-10-26
#2705: add PostgreSQL Backend using psycopg 3 pool and direct pysecrets resolution in connection creation. Pool workers receive only safe connection failures; parameters use prepared execution and read transactions configure snapshot isolation. Source not yet driver-verified.

## [2026.10.26.873] - 2026-10-26
#2705: Link the partial Python database family to its single shared doctrine.

## [2026.10.26.871] - 2026-10-26
#2705: Establish database-family ownership, canonical dependency responsibilities and the current no-adoption boundary.

## [2026.10.26.870] - 2026-10-26
#2705: Index partial database source and distinguish executed tests from the blocked pure-query fixture.

## [2026.10.26.868] - 2026-10-26
#2705: Record source layering, accepted SQL-only completeness, trust boundaries and the remaining independent execution/activation gaps.

## [2026.10.26.867] - 2026-10-26
#2705: Document partial database implementation and distinguish executed foundation/string tests from the denied fake-query and real-driver claims.

## [2026.10.26.860] - 2026-10-26
#2705: Include contradictory completeness in the explicitly blocked pure-fake regression matrix.

## [2026.10.26.859] - 2026-10-26
#2705: Reject contradictory SQL completeness metadata instead of transporting an internally inconsistent page.

## [2026.10.26.858] - 2026-10-26
#2705: Keep cleanup/original-error assertions in explicit compound contexts, preserving behavior.

## [2026.10.26.857] - 2026-10-26
#2705: Format the query-seam regression imports without changing its blocked execution payload.

## [2026.10.26.852] - 2026-10-26
#2705: Test the driver-free query seam for SQL keys, metadata transport, caps, read-only refusal, rollback/release, safe diagnostics and cleanup.

## [2026.10.26.851] - 2026-10-26
#2705: Add pure cursor/transaction fixtures that record calls and cleanup without loading any database driver.

## [2026.10.26.850] - 2026-10-26
#2705: Annotate context entry with the concrete receiving database type.

## [2026.10.26.849] - 2026-10-26
#2705: Preserve canonical domain failures on backend close, matching every other database operation.

## [2026.10.26.848] - 2026-10-26
#2705: Keep database-domain imports explicit and lint-clean.

## [2026.10.26.847] - 2026-10-26
#2705: Use Self for the database context-manager contract.

## [2026.10.26.845] - 2026-10-26
#2705: Build instrumented bounded query/page/write operations over the driver-free transaction seam, preserving SQL metadata and safe failures.

## [2026.10.26.837] - 2026-10-26
#2705: Preserve SQL field names and reject duplicate/malformed cursor rows before dictionary data loss.

## [2026.10.26.836] - 2026-10-26
#2705: Define the explicit driver transaction/cursor seam for the two required backends and pure fakes.

## [2026.10.26.828] - 2026-10-26
#2705: Verify both dialects preserve parameter values/names, reuse source once and bind normalized limits without executing SQL.

## [2026.10.26.827] - 2026-10-26
#2705: Reuse the source CTE for metadata, bind validated integer limits and remove duplicated source SQL/parameters.

## [2026.10.26.826] - 2026-10-26
#2705: Build parameter-bound read wrappers and SQL-derived completeness metadata under the accepted CTE contract.

## [2026.10.26.809] - 2026-10-26
#2705: Keep the cross-pool bound regression in one explicit test context.

## [2026.10.26.808] - 2026-10-26
#2705: Test driver-free settings ingestion/bounds, safe diagnostics, canonical domain errors and SQL-named Page values.

## [2026.10.26.803] - 2026-10-26
#2705: Establish permanent database foundation regression tests without a database dependency.

## [2026.10.26.802] - 2026-10-26
#2705: Publish only the database foundation exports; connection backends remain unimplemented and inactive.

## [2026.10.26.801] - 2026-10-26
#2705: Ingest database limits through pyconfig and validate counts, finite timeouts and driver bounds through pyvalidate.

## [2026.10.26.800] - 2026-10-26
#2705: Add the SQL-named Page result without calculating or renaming query metadata.

## [2026.10.26.799] - 2026-10-26
#2705: Define database domain errors on canonical pyerrors codes rather than a second public taxonomy.

