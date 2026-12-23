# Jsconfig Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.15.1986] - jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites
jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites

registerModuleAlias now writes the registration completed (reused=false) success record after Object.defineProperty(Module, registry) succeeds, so a rejected registry write is never preceded by a completion record. The rollback suite now forces that write to fail, asserts the native resolver is restored, that a registration failed record names the root and cause, that no completed (reused=false) record exists for that root, and that a retry installs. The jspaths bootstrap, bootstrap-logging and rollback suites, the jsconfig config suite and the jsvalidate checks suite open their read-back log in a fresh mkdtemp directory instead of a shared /tmp file. The jslogger suite deletes CMLOG_PATH before requiring the logger so its default-fallback assertion passes when the host exports that override, as the Axon runner does. README test notes updated.

## [2026.11.09.1878] - docs: correct pysecrets API, handle, audit and exec claims against source
docs: correct pysecrets API, handle, audit and exec claims against source

README and ARCHITECTURE now match credentials.py, naming.py, audit.py, errors.py and cli.py: set_secret and remove_secret return None, list_secrets() returns backend name/metadata mappings with no pattern argument, names require one to three hyphenated lowercase tokens per side with a 64-character cap and reject underscores, Secret repr/str return <Secret <name> REDACTED> with f-string REDACTED and equality raising, VaultError inherits Exception, audit() takes text fields and cannot structurally exclude a value, the chattr +a trail is audited rather than enforced immutable, and exec releases parent references without erasing child environment memory. Proposal README, 00-FLOW and 03-ROADMAP are marked implemented and historical while retaining the design record.

## [2026.11.03.1614] - 2026-11-03
Task #3145 correction under #60127: archive expanded config API documentation and restore the original four-export README to HEAD.

## [2026.11.03.1613] - 2026-11-03
Task #3145 correction under #60127: preserve the expanded config index in the archive and restore its original canonical file inventory.

## [2026.11.03.1612] - 2026-11-03
Task #3145 correction under #60127: preserve the expanded architecture text in the archive and restore the canonical four-operation architecture document to HEAD.

## [2026.11.03.1611] - 2026-11-03
Task #3145 correction under #60127: archive the port-related ownership edit and restore canonical ownership to HEAD; nested retirement remains recorded separately in this append-only history.

## [2026.11.03.1609] - 2026-11-03
Task #3145 correction under #60127: archive the changed config test and retain only reference cleanup. Restore the exact four-export assertion; replace the old-copy comparison with known integer-result fixtures so canonical behavior is tested independently.

## [2026.11.03.1603] - 2026-11-03
Task #3145 correction under #60127: archive the new jsconfig package manifest and restore the original manifest-free family. Verification uses axon_run_script under task R3.

## [2026.11.03.1602] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved expanded config/runtime test suite together with the reversed capability port.

## [2026.11.03.1601] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved new canonical runtime.js; no consumer need was established and runtime APIs are not delivered.

## [2026.11.03.1600] - 2026-11-03
Task #3145 correction under #60127: archive the unapproved expanded entry and restore canonical jsconfig/index.js to its original four-export config surface.

## [2026.11.03.1599] - 2026-11-03
Task #3145 correction under operator #60127: preserve the unapproved config port in .archive/.archive_2026-11-03_061244_295.zip and restore canonical config.js's original four-export implementation. Earlier port entries are audit history, not the delivered API.

## [2026.11.03.1597] - 2026-11-03
Task #3145: correct canonical config ownership after nested-source reconciliation and archival.

## [2026.11.03.1589] - 2026-11-03
Task #3145: index the reconciled config runtime source, retained-behavior tests and npm test entry.

## [2026.11.03.1588] - 2026-11-03
Task #3145: align config architecture with the canonical runtime module, retained JavaScript/Python contract differences, direct logger/path dependencies and nested-free regression proof.

## [2026.11.03.1587] - 2026-11-03
Task #3145: document the reconciled JavaScript config and runtime APIs, exact retained defaults/aliases, shallow merge and Python differences, canonical dependencies, test targets and consumer activation boundary.

## [2026.11.03.1582] - 2026-11-03
Task #3145: provide a dependency-free npm test entry for canonical jsconfig's contract and reconciliation suites.

## [2026.11.03.1579] - 2026-11-03
Task #3145: assert observed canonical logger caller attribution for object method calls and the runtime's empty-username fallback outcome.

## [2026.11.03.1578] - 2026-11-03
Task #3145: exercise runtime user fallback with an empty OS username without breaking the shared logger's own OS lookup.

## [2026.11.03.1577] - 2026-11-03
Task #3145: add canonical config reconciliation tests for every retained alias, typed/default coercion, JSON redaction, environment wrappers, shallow merging, prototype safety, runtime precedence/context/user fallback, workspace sanitation and persisted value-free diagnostics.

## [2026.11.03.1576] - 2026-11-03
Task #3145: replace nested integer parity calls with explicit known input/output fixtures, retaining invalid-input and stricter canonical-default regressions independently of archived code.

## [2026.11.03.1575] - 2026-11-03
Task #3145: remove the canonical config test suite's nested-tree import and verify canonical entry identities and runtime exports directly.

## [2026.11.03.1574] - 2026-11-03
Task #3145: publish reconciled configuration and runtime exports through the canonical jsconfig CommonJS entry after both implementation modules load successfully.

## [2026.11.03.1573] - 2026-11-03
Task #3145: preserve nested JavaScript runtime mode aliases, context fields and temporary-workspace path discovery in canonical jsconfig/runtime.js. Use canonical jspaths and value-free jslogger calls, log user-lookup fallback, and avoid inherited-object mode aliases.

## [2026.11.03.1572] - 2026-11-03
Task #3145: reconcile nested JavaScript config coercion, environment aliases and shallow merge operations into canonical jsconfig with value-free logging. Preserve canonical finite-integer default checks and avoid prototype setters while merging. Runtime and regression reconciliation follows before archival.

## [2026.11.02.1552] - 2026-11-02
Task #3120: establish first-party canonical ownership and consumption boundaries for js/jsconfig.

## [2026.11.02.1550] - 2026-11-02
Task #3120: add the jsconfig family navigation index for source, contract tests and canonical docs.

## [2026.11.02.1548] - 2026-11-02
Task #3120: document jsconfig acquisition/coercion ownership, reference-parity limits, synchronous error propagation and host-owned logging/activation.

## [2026.11.02.1546] - 2026-11-02
Task #3120: document the exact jsconfig initial API, retained Number coercion/default edge cases, alias consumption, value-free logging and consumer-owned activation.

## [2026.11.02.1544] - 2026-11-02
Task #3120: add config contract tests for CommonJS exports, blank/default and required environment handling, coercion parity with the unchanged nested implementation, invalid numeric defaults, and value-free caller-attributed canonical logs.

## [2026.11.02.1542] - 2026-11-02
Task #3120: publish the CommonJS js/jsconfig/index.js entry for readEnv, requireEnv, getEnvInteger and coerceInteger. Consumers resolve it through their existing _modules/js alias.

## [2026.11.02.1540] - 2026-11-02
Task #3120: add canonical jsconfig/config.js with trimmed environment reads, required values and finite integer coercion. Value-free canonical logging preserves configuration confidentiality.

