# Jsvalidate Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.15.1986] - jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites
jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites

registerModuleAlias now writes the registration completed (reused=false) success record after Object.defineProperty(Module, registry) succeeds, so a rejected registry write is never preceded by a completion record. The rollback suite now forces that write to fail, asserts the native resolver is restored, that a registration failed record names the root and cause, that no completed (reused=false) record exists for that root, and that a retry installs. The jspaths bootstrap, bootstrap-logging and rollback suites, the jsconfig config suite and the jsvalidate checks suite open their read-back log in a fresh mkdtemp directory instead of a shared /tmp file. The jslogger suite deletes CMLOG_PATH before requiring the logger so its default-fallback assertion passes when the host exports that override, as the Axon runner does. README test notes updated.

## [2026.11.15.1985] - js tests: bootstrap-logging and jsvalidate checks open their log target at debug
js tests: bootstrap-logging and jsvalidate checks open their log target at debug

The bootstrap-logging suite and the jsvalidate checks suite read back verbose records (alias resolution completed, positive integer validation accepted), which the jslogger level gate drops at the default info threshold. Both suites now open their target with initLog(path, false, "default", { level: "debug" }), the same way the tsconfig and tsprocess suites do, so they assert the records they read. No runtime source changed: the alias bootstrap diagnostics already carry root, bridge, request, error type, error code and error message, and the same-root idempotency check keeps hook-ownership semantics, documented in the jspaths README.

## [2026.11.03.1714] - 2026-11-03
Task #3167: distinguish integer TypeError failures from tagged schema diagnostics in the architecture narrative.

## [2026.11.03.1709] - 2026-11-03
Task #3167: align js/jsvalidate/docs/INDEX.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1708] - 2026-11-03
Task #3167: align js/jsvalidate/docs/ARCHITECTURE.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1707] - 2026-11-03
Task #3167: align js/jsvalidate/docs/README.md with the additive schema projector while preserving integer semantics and consumer-owned activation.

## [2026.11.03.1706] - 2026-11-03
Task #3167: link the new message schema API from jsvalidate's maintained README.

## [2026.11.03.1705] - 2026-11-03
Task #3167: document the exact CommonJS schema/projection contract, tagged diagnostics, strict optional/type/enum behavior, prototype safety, payload privacy, ordinary-JSON envelope and caller-owned domain handling.

## [2026.11.03.1704] - 2026-11-03
Task #3167: add declared schema/enum projection tests covering Local Commit shapes, optional/required strict typing, unchanged frozen arrays, ordinary malformed JSON, prototype hazards, schema errors, domain-boundary exclusions and actual value-free caller-attributed logs.

## [2026.11.03.1703] - 2026-11-03
Task #3167: update public-entry regression for the additive schema export while retaining every integer assertion test.

## [2026.11.03.1702] - 2026-11-03
Task #3167: expose validateMessageSchema alongside the unchanged requirePositiveInteger export after its implementation load check.

## [2026.11.03.1701] - 2026-11-03
Task #3167: include value-free unknown-discriminator length in rejection context instead of an identical blind announcement.

## [2026.11.03.1700] - 2026-11-03
Task #3167: implement shallow CommonJS declared message validation/projection, own type/field checks, strict string/boolean/string-array and optional semantics, enum diagnostics and safe property projection. Direct canonical logging omits message values.

## [2026.11.02.1553] - 2026-11-02
Task #3120: establish first-party canonical ownership and limited initial validation scope for js/jsvalidate.

## [2026.11.02.1551] - 2026-11-02
Task #3120: add the jsvalidate family navigation index for source, boundary tests and canonical docs.

## [2026.11.02.1549] - 2026-11-02
Task #3120: document jsvalidate's assertion/coercion boundary, Python-reference relationship, direct canonical logging and consumer-owned runtime adoption.

## [2026.11.02.1547] - 2026-11-02
Task #3120: document jsvalidate's strict noncoercing assertion, optional labels, canonical logging, jsconfig composition and the consumer activation boundary.

## [2026.11.02.1545] - 2026-11-02
Task #3120: add jsvalidate tests for positive safe-integer boundaries, type/coercion rejection, named errors, jsconfig composition, and value-free caller-attributed canonical logs.

## [2026.11.02.1543] - 2026-11-02
Task #3120: publish the CommonJS js/jsvalidate/index.js entry for requirePositiveInteger without a nested Witness or TypeScript dependency.

## [2026.11.02.1541] - 2026-11-02
Task #3120: add canonical jsvalidate/checks.js. requirePositiveInteger returns only native safe integers greater than zero, rejects all other values with TypeError and never coerces strings.

## [2026.11.02.1540] - 2026-11-02
Task #3120: add canonical jsconfig/config.js with trimmed environment reads, required values and finite integer coercion. Value-free canonical logging preserves configuration confidentiality.

