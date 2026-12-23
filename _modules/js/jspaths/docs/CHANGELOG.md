# Jspaths Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.14.2229] - jspaths loads project_paths.cjs in an ES module project
jspaths loads project_paths.cjs in an ES module project

loadProjectPaths requires <root>/project_paths.js, or <root>/project_paths.cjs when the root has no project_paths.js. In a project whose package.json sets "type": "module" a .js file is an ES module, and require on Node 18 refuses it with ERR_REQUIRE_ESM, so such a project could not open a jslogger log by name; it now names its path script project_paths.cjs. project_paths.js wins when a root carries both. COMMONJS_PROJECT_PATHS_FILE is exported beside PROJECT_PATHS_FILE, the not-found message names both, and tests/load-project-paths.test.js covers the .cjs script and the precedence. The jspaths and jslogger READMEs and the paths and logger contracts name the .cjs case.

## [2026.12.13.2190] - jspaths shared-case suite checks that no registry is read unless the caller passes one
jspaths shared-case suite checks that no registry is read unless the caller passes one

## [2026.12.13.2187] - tspaths and jspaths read no project registry unless the caller passes one
tspaths and jspaths read no project registry unless the caller passes one

As pypaths does: roots come from filesystem indicators and MYELINDRITE_ROOT is not read; resolveProjectRoot and getProjectRoot honor options.registry when given.

## [2026.12.13.2185] - Paths pages state that joining restarts at a later absolute part
Paths pages state that joining restarts at a later absolute part

The shell, TypeScript and JavaScript API pages describe join behavior as pypaths has it and name it as no containment check.

## [2026.12.13.2183] - joinPath and join_path restart at a later absolute part, as pypaths.join_path does
joinPath and join_path restart at a later absolute part, as pypaths.join_path does

joinPath in tspaths and jspaths and join_path in shpaths now equal pypaths.join_path: a later absolute part replaces what came before it, so none of them is a containment check. shpaths normalization keeps exactly two leading slashes, as os.path.normpath does, and resolve_path never adds a second separator after "/". The shared path cases, join_absolute included, run in ts, js and sh. tsconfig resolveConfigPath drops leading separators after "~" so the result stays under the home directory.

## [2026.12.13.2182] - Paths: JavaScript API page, index and contract describe the current functions
Paths: JavaScript API page, index and contract describe the current functions

The jspaths API page lists the functions that match pypaths, the separate `load-project-paths` entry and `npm test`; `js/INDEX.md` and `paths-contract.md` say the same, with shell parity still open.

## [2026.12.13.2181] - jspaths: tests cover the shared path cases and run through npm
jspaths: tests cover the shared path cases and run through npm

`npm test` in `js/jspaths` runs from the modules root and passes 18 cases, the shared pypaths cases included. The packaged consumer fixture copies `jsdates`, which `jslogger` loads.

## [2026.12.13.2179] - JavaScript paths family matches pypaths and tspaths
JavaScript paths family matches pypaths and tspaths

jspaths gains realPath (join then resolve links, non-strict), containedRealPath, realPathIfPresent, projectRelativePath, leafName, normalizeRelativeName, joinPathList, getProjectRoot and resolveProjectRoot (registry first, then indicators), and loadProjectPaths in its own entry js/jspaths/load-project-paths.js. Surrounding whitespace in a path is kept, a blank getScriptRoot argument is refused and getScriptRoot follows symlinks. fileExists and directoryExists answer false for blank and non-string values. The exports that only renamed a Node call (isAbsolutePath, posixRelative, pathSeparator, basenamePath, posixBasename, posixDirname) are removed; realPath is no longer fs.realpathSync. Local Commit calls node:path for those.

## [2026.12.13.2173] - docs(jslogger): name-only initLog attempted and withdrawn, no code change
docs(jslogger): name-only initLog attempted and withdrawn, no code change

A jspaths project-root resolver and a name form of jslogger initLog were written and then removed: Axon's script analysis refuses any script whose imports reach a computed require, which a project_paths loader needs. logger.js, jspaths/index.js and CONTRACT.md are back to their prior content; the two new files are in .archive/.

## [2026.11.15.1988] - jspaths tests: fixture helper and packaged suite log to per-run temp directories
jspaths tests: fixture helper and packaged suite log to per-run temp directories

consumer-fixture.js and packaged-bootstrap.test.js no longer write to fixed /tmp log files, so every jspaths suite and the fixture helper open their log target in a fresh mkdtemp directory and simultaneous runs never share a log file. The README states this. The jspaths README already documents that a logger fault after the registry write leaves the hook installed and a retry returns reused=true; the rollback-on-logging-failure wording in slot 2026.11.03.1644 is superseded by slot 2026.11.15.1986.

## [2026.11.15.1987] - jspaths README: registration rollback scope and logger-fault behavior stated; entry 2026.11.03.1644 superseded; release finalization for the CommonJS alias bootstrap (task #3154 R1)
jspaths README: registration rollback scope and logger-fault behavior stated; entry 2026.11.03.1644 superseded; release finalization for the CommonJS alias bootstrap (task #3154 R1)

js/jspaths/README.md replaces "Failed installation restores the prior resolver" with the exact behavior in js/jspaths/bootstrap.js: a failed registry write restores the prior resolver, logs a registration failed record and writes no completed (reused=false) record; the completed record is written after the registry write, so a logger fault there leaves the hook installed, propagates the logger error and a retry returns reused=true; a logger fault during resolution fails that require and is logged as a resolution failure. Verified against bootstrap.js lines 14, 50, 57-67 and tests/rollback-bootstrap.test.js.
Supersession: entry 2026.11.03.1644 described a test proving rollback when completion logging fails. That behavior was replaced when the completion record moved after the registry write (2026.11.15.1986); the rollback suite now forces the registry write to fail.
Release finalization (task #3154 R1, Huginn and Muninn PASS): changed component is js/jspaths (bootstrap.js, README, tests). js/jspaths/package.json carries only "type": "commonjs" and no version field, so no manifest takes this slot; no other js family manifest changed. jsconfig, jsvalidate and jslogger changed tests only and keep their existing manifests. Runtime state: PROVEN CORRECT in source by review; the VS Code extension host is not verified and activation is owned by the Local Commit consumer.

## [2026.11.15.1986] - jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites
jspaths bootstrap: log registration completion only after the registry write; per-run log directories in js test suites

registerModuleAlias now writes the registration completed (reused=false) success record after Object.defineProperty(Module, registry) succeeds, so a rejected registry write is never preceded by a completion record. The rollback suite now forces that write to fail, asserts the native resolver is restored, that a registration failed record names the root and cause, that no completed (reused=false) record exists for that root, and that a retry installs. The jspaths bootstrap, bootstrap-logging and rollback suites, the jsconfig config suite and the jsvalidate checks suite open their read-back log in a fresh mkdtemp directory instead of a shared /tmp file. The jslogger suite deletes CMLOG_PATH before requiring the logger so its default-fallback assertion passes when the host exports that override, as the Axon runner does. README test notes updated.

## [2026.11.15.1985] - js tests: bootstrap-logging and jsvalidate checks open their log target at debug
js tests: bootstrap-logging and jsvalidate checks open their log target at debug

The bootstrap-logging suite and the jsvalidate checks suite read back verbose records (alias resolution completed, positive integer validation accepted), which the jslogger level gate drops at the default info threshold. Both suites now open their target with initLog(path, false, "default", { level: "debug" }), the same way the tsconfig and tsprocess suites do, so they assert the records they read. No runtime source changed: the alias bootstrap diagnostics already carry root, bridge, request, error type, error code and error message, and the same-root idempotency check keeps hook-ownership semantics, documented in the jspaths README.

## [2026.11.04.1746] - 2026-11-04
Task #3123 R2: document native path exports, argument/return contracts, lexical versus filesystem behavior, unchanged errors, canonical alias consumption and consumer activation boundary.

## [2026.11.04.1745] - 2026-11-04
Task #3123 R2: add native-equivalence regressions for lexical absolute/POSIX relative paths, native separator, real files and symlinks, Buffer/URL realpaths, and unmodified filesystem/type errors. Retain temporary fixtures for Axon archival.

## [2026.11.04.1744] - 2026-11-04
Task #3123 R2: wire public jspaths exports and native filesystem/URL oracles into the path regression suite.

## [2026.11.04.1743] - 2026-11-04
Task #3123 R2: expose isAbsolutePath, posixRelative, pathSeparator and synchronous realPath from canonical CommonJS jspaths. Native operations preserve input spelling, return values and thrown errors without normalization or fallback.

## [2026.11.03.1655] - 2026-11-03
Task #3154 rework: document the sanctioned diagnostics regression suite alongside existing bootstrap verification paths.

## [2026.11.03.1654] - 2026-11-03
Task #3154 rework: clarify that same-root reuse rejects a later third-party resolver wrapper, matching the existing hook-ownership contract and Muninn's nonblocking concern.

## [2026.11.03.1653] - 2026-11-03
Task #3154 rework: add focused diagnostics regression for registration intent/install/reuse/conflict, resolved path, missing and malformed aliases, multiline quoting, invalid root types, and linked/materialized fixture outcomes plus an injected filesystem failure with original error identity preserved.

## [2026.11.03.1652] - 2026-11-03
Task #3154 rework: fixture creation now records packaging mode, source, temporary destination, resulting root/bridge and caught error type/code/detail directly in its canonical logger calls, preserving linked and materialized behavior.

## [2026.11.03.1651] - 2026-11-03
Task #3154 rework: retain quoted root and bridge on install/reuse, alias and resolved filename on resolution success, and error type/code/detail on both failure paths. Conflict diagnostics distinguish a root conflict from a replaced hook. JSON quoting keeps multiline diagnostics on one record; original thrown errors and resolver behavior remain unchanged.

## [2026.11.03.1650] - 2026-11-03
Task #3154 rework: identify the requested project root in alias-registration intent and retain bridge context for failure diagnostics.

## [2026.11.03.1645] - 2026-11-03
Task #3154: document the exact upstream CommonJS bootstrap and logger order, alias API/return/errors, process-wide ownership, materialized bridge, supported subpaths, internal Node API dependency and tested-versus-target runtime boundary. Include direct sanctioned suite paths and log targets.

## [2026.11.03.1644] - 2026-11-03
Task #3154: add a fault-injected installation test proving resolver rollback when completion logging fails and successful clean retry afterward.

## [2026.11.03.1642] - 2026-11-03
Task #3154: remove unused generated-entry scaffolding from the shared test fixture after converting automated suites to literal imports. Actual standalone entry execution is separately verified through the inspectable external fixture.

## [2026.11.03.1640] - 2026-11-03
Task #3154: exercise materialized modules through statically inspectable native alias imports, initializing the materialized canonical logger before config/validation calls.

## [2026.11.03.1639] - 2026-11-03
Task #3154: load the canonical bootstrap statically in the packaged alias test, preparing an inspectable literal-import execution path.

## [2026.11.03.1638] - 2026-11-03
Task #3154: express every malformed/missing-alias negative case as a literal require so Axon can inspect the exact requested module names.

## [2026.11.03.1637] - 2026-11-03
Task #3154: make the linked test's consumer imports literal and directly observable after registration, following Axon's static-import requirement rather than executing a computed generated entry.

## [2026.11.03.1636] - 2026-11-03
Task #3154: add materialized-packaging integration coverage for real alias imports from a non-symlink bridge and idempotent registration across separately loaded source copies. Execution awaits Axon's supported dynamic-consumer route.

## [2026.11.03.1635] - 2026-11-03
Task #3154: add linked-consumer integration coverage for real alias imports, canonical identity/contracts, native resolution delegation/options, idempotence, invalid roots, traversal, missing families, root conflicts and persisted canonical diagnostics.

## [2026.11.03.1634] - 2026-11-03
Task #3154: add shared test fixtures for a project-root CommonJS extension with exactly one whole-repository _modules link, and for a materialized packaging bridge. Fixture entries call native require through the canonical bootstrap; generated files stay in temporary directories.

## [2026.11.03.1633] - 2026-11-03
Task #3154: expose registerModuleAlias from the existing canonical jspaths CommonJS entry after validating that its implementation loads; preserve all previous paths exports.

## [2026.11.03.1632] - 2026-11-03
Task #3154: implement dependency-free canonical CommonJS alias registration in jspaths/bootstrap.js. Bind native require only for @modules/ to the explicit project-root _modules/js bridge; preserve native delegation, reject traversal/conflicts, reuse identical registration and log through canonical jslogger. No activation on import.

## [2026.11.03.1610] - 2026-11-03
Task #3145 correction under #60127: preserve the previous README edit, retain only the obsolete-reference cleanup and remove the now-reversed npm test instruction.

## [2026.11.03.1608] - 2026-11-03
Task #3145 correction under #60127: archive the changed paths package manifest and restore its HEAD CommonJS-only content, without an npm script.

## [2026.11.03.1607] - 2026-11-03
Task #3145 correction under #60127: preserve the new filesystem smoke test in the Axon archive; keep the existing canonical paths suite unchanged.

## [2026.11.03.1586] - 2026-11-03
Task #3145: replace the paths README's unresolved duplicate-tree decision with the canonical family and test command.

## [2026.11.03.1585] - 2026-11-03
Task #3145: preserve nested filesystem/path smoke coverage against the canonical paths entry while retaining existing expandHome and decomposition tests.

## [2026.11.03.1584] - 2026-11-03
Task #3145: add npm test for the canonical paths family without changing its implementation or package format.

## [2026.10.31.1438] - 2026-10-31
Local Commit #3026 dependency: expose native basenamePath and POSIX posixBasename/posixDirname through canonical jspaths, retaining Node semantics and optional suffix handling. Add parity tests for empty/root paths, trailing separators, whitespace, literal backslashes and invalid types. Affected consumer: Local Commit grouping and workspace tests. Module test execution from Local Commit seat was refused by runner import-root policy; consumer suite verifies integration. No review approval, version finalization or downstream deployment claimed.

## [2026.10.28.1129] - 2026-10-28
Added js/jspaths, the importable JavaScript paths family: normalizePath, joinPath, resolvePath, fileExists, directoryExists, ensureDirectory, getModuleRoot, getScriptRoot (same behavior as the older copy under ps/DivergentCortex.Witness/js/jspaths) plus expandHome, which turns a leading ~ into the home directory and leaves ~name, other values and empty values unchanged. Needed by local-commit for settings paths (#2871). Tests in js/jspaths/tests. Which of the two jspaths trees stays is the modules board's decision.

