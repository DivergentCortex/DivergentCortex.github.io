# Tssecrets Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.16.2035] - ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033
ts/tssecrets and ts/tspostgres package-lock.json packages root version set to 2026.11.16-2033

Completes the lockfile half of the version finalization for modules task 3471: the packages "" version in both package-lock.json files now matches the package.json version 2026.11.16-2033 (canonical slot 2026.11.16.2033).

## [2026.11.16.2034] - ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033
ts/tssecrets and ts/tspostgres manifests set to the finalized slot 2026.11.16.2033

Version finalization for modules task 3471 after both raven PASS verdicts: package.json version 2026.11.16-2033 (npm form) and canonicalVersion 2026.11.16.2033, and package-lock.json root version fields, for both families. This entry acknowledges those manifest edits; the version is the slot 2026.11.16.2033 recorded for the README change.

## [2026.11.16.2011] - ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite
### ts/tssecrets and ts/tspostgres: documentation, package metadata, and a disposable-server database test suite

Adds README, CONTRACT, OWNERSHIP, ARCHITECTURE and INDEX for both families, and gives both manifests their initial version (2026.11.16-2008) and a files list so a packed tarball carries dist, src and the docs. Replaces tspostgres tests/real-database.test.mjs, which opened connections to a fleet database credential, with tests/disposable-database.test.mjs and its helper: the suite starts a throwaway PostgreSQL server (own data directory, trust auth on loopback, free port), stores the credential tspostgres/selftest in the real Secret Service for the run, removes it after, and proves by stored name: rows keyed by column name, commit and rollback with the caller's own error rethrown, nested joining and an inner failure rolling everything back, a duplicate key and a division by zero surfacing as sanitized DatabaseErrors with their SQLSTATE, the statement timeout, the lease timeout with the held transaction still committing, identity host errors, LISTEN/NOTIFY delivered only after commit, a server-terminated pooled connection discarded and replaced, the default connection, and bounded closeHosts. No fleet database is touched.

## [2026.11.16.2002] - ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front
### ts/tspostgres: connection types, sanitizing transaction runner, pool opens nothing up front

Adds the connection shapes (Connection, AtomicWrite, ConnectFn, ListenerClient, structurally identical to the tsidentity host contract) and the transaction runner: BEGIN and COMMIT on one leased connection, rollback on failure with the caller's original error rethrown, a failed ROLLBACK logged by class and closing the connection without replacing that error, and driver failures on the connection reduced to a DatabaseError with SQLSTATE only. The pool no longer opens poolMin connections up front: it creates on lease and poolMin is the floor the idle reaper keeps, so a host can be created synchronously and never stalls on an unreachable database. The tssecrets test for the audit log is corrected to use value sentinels.

## [2026.11.16.1997] - ts/tssecrets: index entry, CredentialNotFound fix, and the test suite
### ts/tssecrets: index entry, CredentialNotFound fix, and the test suite

Adds the package index (getSecret, setSecret, listSecrets, removeSecret, setBackend, the error classes, validateName and NAME_PATTERN, SecretServiceBackend) and corrects getSecret to throw the exported CredentialNotFound. Adds tests: naming policy, the Diffie-Hellman session against a server-side peer with tamper refusal, Secret redaction on every stringification path, rotation re-fetch, an audit log that never carries a value, the tracked dist contract, and live tests against the real Secret Service (read an existing credential by name without printing it, a throwaway set/reveal/rotate/remove round trip, an unreachable bus failing fast as BackendUnavailable).

## [2026.11.16.1995] - ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold
### ts/tssecrets: scaffold of the TypeScript secrets family (port of py/pysecrets), and ts/tspostgres package scaffold

ts/tssecrets starts as the native Node counterpart of py/pysecrets. It reads and writes the same Secret Service store (default collection, items with application=cortex-fleet and name=<service/purpose>) over D-Bus through dbus-next at message level, with the dh-ietf1024-sha256-aes128-cbc-pkcs7 transfer session, so a value never crosses the bus unencrypted and there is no weaker fallback. Adds errors, naming (pysecrets name policy), audit (tslogger target "tssecrets", name and exception class only), the backend contract, the Secret handle (redacted toString, toJSON and inspect, no value property, reveal() re-fetches every call), and get/set/list/remove orchestration. The session bus address is rebuilt through tsprocess sessionBusEnvironment and process.env is never written. ts/tspostgres gets its package manifest and tsconfig; implementation follows. Created under the modules task for the TypeScript secrets and Postgres families (supersedes retired 3354, serves Axon 3346).

