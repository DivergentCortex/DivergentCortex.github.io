# Tspostgres Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.16.2064] - Docs
### Docs
- ts/tspostgres ARCHITECTURE: states that classifyError reads a five-character code as a SQLSTATE only when it carries a digit, so Node system codes such as EPIPE classify as connection failures.

## [2026.11.16.2036] - Fixed
### Fixed
- ts/tspostgres: a Node system error code of five capital letters (EPIPE, EBUSY, EINTR) is no longer read as a SQLSTATE. A write on a dropped socket now classifies as DatabaseConnectError instead of a generic DatabaseError carrying "EPIPE" as its sqlstate. A server SQLSTATE always carries a digit.

### Changed
- ts/tspostgres: PGAPPNAME is read through tsconfig getEnv instead of process.env.

## [2026.11.16.2035] - ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033
ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033

Completes the lockfile half of the version finalization for modules task 3471: the packages "" version in both package-lock.json files now matches the package.json version 2026.11.16-2033 (canonical slot 2026.11.16.2033).

## [2026.11.16.2034] - ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033
ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033

Version finalization for modules task 3471 after both raven PASS verdicts: package.json version 2026.11.16-2033 (npm form) and canonicalVersion 2026.11.16.2033, and package-lock.json root version fields, for both families. This entry acknowledges those manifest edits; the version is the slot 2026.11.16.2033 recorded for the README change.

## [2026.11.16.2033] - ts/tspostgres README: documents the five-letter native code classification limit and finalizes the tssecrets and tspostgres manifests
ts/tspostgres README: documents the five-letter native code classification limit and finalizes the tssecrets and tspostgres manifests

The Errors section of ts/tspostgres/README.md states that sqlstateOf accepts any five-character [0-9A-Z] driver code, so EPIPE, EBUSY and EINTR surface as DatabaseError (INTERNAL) with that string as sqlstate rather than DatabaseConnectError; longer native codes (ECONNREFUSED, ETIMEDOUT) classify as DatabaseConnectError. Documentation stage of modules task 3471: ts/tssecrets and ts/tspostgres package.json (version and canonicalVersion) and package-lock.json move to this slot after both raven PASS verdicts.

## [2026.11.16.2027] - Changed
### Changed
- ts/tspostgres: the IdentityHost transaction-failure log line no longer claims an admission refusal. It now ends with action=rolled_back_and_raised_identity_host_error, which is true for every identity transaction (admission, closure, sweeps). Found in the peer check of the family.

## [2026.11.16.2013] - Docs: ts/INDEX.md lists tssecrets and tspostgres; shared secrets and database contracts gain a TypeScript implementation section
### Docs: ts/INDEX.md lists tssecrets and tspostgres; shared secrets and database contracts gain a TypeScript implementation section

ts/INDEX.md adds the Secrets And PostgreSQL Families section, the two CONTRACT links, and drops secrets and database from the documented-only list. docs/architecture/secrets-contract.md names ts/tssecrets as the one sibling-language implementation and states its guarantees and the differences from pysecrets (async API, no equality-oracle closure, strings not zeroed, no CLI or exec, host-opened audit target). docs/architecture/database-contract.md gains the matching tspostgres section (name-only credential, bounded pools, sanitized errors with SQLSTATE only, query layer not ported). The tspostgres README describes the disposable-server test suite.

## [2026.11.16.2011] - ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite
### ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite

Adds README, CONTRACT, OWNERSHIP, ARCHITECTURE and INDEX for both families, and gives both manifests their initial version (2026.11.16-2008) and a files list so a packed tarball carries dist, src and the docs. Replaces tspostgres tests/real-database.test.mjs, which opened connections to a fleet database credential, with tests/disposable-database.test.mjs and its helper: the suite starts a throwaway PostgreSQL server (own data directory, trust auth on loopback, free port), stores the credential tspostgres/selftest in the real Secret Service for the run, removes it after, and proves by stored name: rows keyed by column name, commit and rollback with the caller's own error rethrown, nested joining and an inner failure rolling everything back, a duplicate key and a division by zero surfacing as sanitized DatabaseErrors with their SQLSTATE, the statement timeout, the lease timeout with the held transaction still committing, identity host errors, LISTEN/NOTIFY delivered only after commit, a server-terminated pooled connection discarded and replaced, the default connection, and bounded closeHosts. No fleet database is touched.

## [2026.11.16.2008] - ts/tspostgres: lease-timeout real-database test uses a 2.5 second lease timeout
### ts/tspostgres: lease-timeout real-database test uses a 2.5 second lease timeout

The real-database lease test warmed its single connection under a 0.3 second lease timeout, which opening a connection (credential reveal plus connect) exceeds, so the warm-up itself failed. The test now sets 2.5 seconds, warms the connection, holds it, and asserts the second lease fails between 2 and 5 seconds later while the held transaction still commits. default-connection functions in runtime.ts are async.

## [2026.11.16.2006] - ts/tspostgres: default-connection functions reject instead of throwing synchronously; real-database lease test warms its connection
### ts/tspostgres: default-connection functions reject instead of throwing synchronously; real-database lease test warms its connection

getConn, atomicWrite and connect on the default connection are now async, so a call made before initConnection returns a rejected DatabaseConfigurationError like every other failure instead of throwing past a caller's catch. The pooled-lease timeout test warms its single connection first, because opening one reveals the credential and takes longer than the short lease timeout the test sets. Package manifests and lock files for tssecrets and tspostgres and the .gitignore dist exceptions for both families are covered here.

## [2026.11.16.2005] - ts/tspostgres: real-database tests (stored name, transactions, timeouts, LISTEN) and a host-contract check
### ts/tspostgres: real-database tests (stored name, transactions, timeouts, LISTEN) and a host-contract check

Adds tests/real-database.test.mjs, which opens real PostgreSQL connections by stored credential name through the real Secret Service with a read-only role: rows keyed by column name, nested atomicWrite joining the outer transaction and connection, a failing statement surfacing as a sanitized DatabaseError with its SQLSTATE while the connection stays usable, the caller's own error rethrown unchanged after rollback, the server-side statement timeout surfacing as StatementTimeout, a lease past the pool limit failing after the lease timeout, an identity-host LISTEN connection receiving a notification, the default connection through initConnection, and closeHosts bounded. Replaces a vacuous host-surface assertion in dist-contract.test.mjs with a check of the functions a host carries.

## [2026.11.16.2004] - ts/tspostgres: connection hosts, default-connection registry, package index and tests
### ts/tspostgres: connection hosts, default-connection registry, package index and tests

Adds ConnectionHost and IdentityHost (a ports of pypostgres connection.py and identity.py) over one shared pooled-host core: pooled transactional connections by stored name, atomicWrite with nested joining through AsyncLocalStorage, currentConnection, an unpooled LISTEN connect/connectFn, bounded close. IdentityHost maps any database fault inside atomicWrite to IdentityHostError with the SQLSTATE only. Adds the process registry (getConnectionHost, getIdentityHost, initConnection, defaultConnectionHost, getConn, atomicWrite, connect, closeHosts) and the package index. Tests: the pool (lazy creation, reuse, max and lease timeout, waiter hand-off, discard, errored idle and leased connections, idle reaping, bounded close), DSN forms and error classification, settings bounds and TSPOSTGRES_* ingestion, name-only failure paths with a sentinel proving no error or log line carries a credential value or host, and the tracked dist contract.

## [2026.11.16.2002] - ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front
### ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front

Adds the connection shapes (Connection, AtomicWrite, ConnectFn, ListenerClient, structurally identical to the tsidentity host contract) and the transaction runner: BEGIN and COMMIT on one leased connection, rollback on failure with the caller's original error rethrown, a failed ROLLBACK logged by class and closing the connection without replacing that error, and driver failures on the connection reduced to a DatabaseError with SQLSTATE only. The pool no longer opens poolMin connections up front: it creates on lease and poolMin is the floor the idle reaper keeps, so a host can be created synchronously and never stalls on an unreachable database. The tssecrets test for the audit log is corrected to use value sentinels.

## [2026.11.16.2001] - ts/tspostgres: errors, settings, DSN resolution, name-only connection and bounded pool
### ts/tspostgres: errors, settings, DSN resolution, name-only connection and bounded pool

Starts the TypeScript PostgreSQL connection family (port of the pypostgres connection, pool, timeout and error-redaction contract). Adds the DatabaseError hierarchy with fixed public messages and SQLSTATE only (driver text never leaves), settings with TSPOSTGRES_* ingestion through tsconfig and bounds checks, the tspostgres log target, DSN parsing for both libpq forms that lives only inside the connecting call, connectSecretClient (credential revealed through tssecrets by name, every failure sanitized to DatabaseConnectError with class and SQLSTATE or native code logged), and a bounded pool (min, max, lease timeout, idle reap, discard of errored connections, bounded close) since psycopg_pool has no Node twin. pg-connection-string becomes a direct dependency of ts/tspostgres.

## [2026.11.16.1995] - ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold
### ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold

ts/tssecrets starts as the native Node counterpart of py/pysecrets. It reads and writes the same Secret Service store (default collection, items with application=cortex-fleet and name=<service/purpose>) over D-Bus through dbus-next at message level, with the dh-ietf1024-sha256-aes128-cbc-pkcs7 transfer session, so a value never crosses the bus unencrypted and there is no weaker fallback. Adds errors, naming (pysecrets name policy), audit (tslogger target "tssecrets", name and exception class only), the backend contract, the Secret handle (redacted toString, toJSON and inspect, no value property, reveal() re-fetches every call), and get/set/list/remove orchestration. The session bus address is rebuilt through tsprocess sessionBusEnvironment and process.env is never written. ts/tspostgres gets its package manifest and tsconfig; implementation follows. Created under the modules task for the TypeScript secrets and Postgres families (supersedes retired 3354, serves Axon 3346).

