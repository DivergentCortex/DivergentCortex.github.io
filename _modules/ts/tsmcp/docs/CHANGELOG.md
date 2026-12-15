# Tsmcp Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.04.1848] - 2026-11-04
Task #2710 R4: index relocated source, built entry, regression tests and consolidated log inventory; retire stale link/file references.

## [2026.11.04.1847] - 2026-11-04
Task #2710 R4: document canonical inherited-variable normalization and authoritative exact-key explicit maps for surface selection.

## [2026.11.04.1846] - 2026-11-04
Task #2710 R4: align API entry documentation with built ESM consumption.

## [2026.11.04.1845] - 2026-11-04
Task #2710 R4: point tsmcp README to the consolidated active log inventory.

## [2026.11.04.1844] - 2026-11-04
Task #2710 R4: document single-root compiled sibling consumption, archived links and explicit raw-environment override semantics.

## [2026.11.04.1843] - 2026-11-04
Task #2710 R4: document src-to-dist boundary, unchanged built entry, sibling runtime dependencies and canonical raw-environment selection.

## [2026.11.04.1842] - 2026-11-04
Task #2710 R4: archive stale compiled TypeScript translation test artifacts; npm test runs their verified MJS successors against current dist.

## [2026.11.04.1841] - 2026-11-04
Task #2710 R4: archive retired examples directory after moving every executable source to src/examples and merging its log notes into logs/README.md.

## [2026.11.04.1840] - 2026-11-04
Task #2710 R4: align log inventory with relocated source writers and preserve example stdout/data-safety notes before retiring its old inventory.

## [2026.11.04.1839] - 2026-11-04
Task #2710 R4 landing: archive superseded compiled nested logger/paths copies after the new build references only canonical sibling dist; preserve artifacts in Axon archive.

## [2026.11.04.1838] - 2026-11-04
Task #2710 R4 landing: archive empty selected-family link directory after retiring its two links.

## [2026.11.04.1837] - 2026-11-04
Task #2710 R4 landing: archive retired tsmcp/modules/tspaths symlink after verified sibling-dist build; canonical sibling family remains untouched.

## [2026.11.04.1836] - 2026-11-04
Task #2710 R4 landing: archive retired tsmcp/modules/tslogger symlink after verified sibling-dist build; canonical sibling family remains untouched.

## [2026.11.04.1835] - 2026-11-04
Task #2710 R4 landing: activate verified package.json after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1834] - 2026-11-04
Task #2710 R4 landing: activate verified tsconfig.json after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1833] - 2026-11-04
Task #2710 R4 landing: activate verified logs/README.md after source/test dependencies exist; ESM public exports and release metadata stay unchanged.

## [2026.11.04.1832] - 2026-11-04
Task #2710 R4 landing: install verified tests/types.ts regression from frozen candidate.

## [2026.11.04.1831] - 2026-11-04
Task #2710 R4 landing: install verified tests/dist-contract.test.mjs regression from frozen candidate.

## [2026.11.04.1830] - 2026-11-04
Task #2710 R4 landing: install verified tests/surface.test.mjs regression from frozen candidate.

## [2026.11.04.1829] - 2026-11-04
Task #2710 R4 landing: install verified tests/translate.test.mjs regression from frozen candidate.

## [2026.11.04.1828] - 2026-11-04
Task #2710 R4 landing: apply verified paths.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1827] - 2026-11-04
Task #2710 R4 landing: relocate paths.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1826] - 2026-11-04
Task #2710 R4 landing: relocate minimal_server.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1825] - 2026-11-04
Task #2710 R4 landing: apply verified probe.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1824] - 2026-11-04
Task #2710 R4 landing: relocate probe.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1823] - 2026-11-04
Task #2710 R4 landing: apply verified server.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1822] - 2026-11-04
Task #2710 R4 landing: relocate server.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1821] - 2026-11-04
Task #2710 R4 landing: apply verified operations.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1820] - 2026-11-04
Task #2710 R4 landing: relocate operations.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1819] - 2026-11-04
Task #2710 R4 landing: apply verified client.ts example dependency paths from frozen candidate; canonical sibling dist consumption.

## [2026.11.04.1818] - 2026-11-04
Task #2710 R4 landing: relocate client.ts example beneath src; retain emitted dist/examples startup paths.

## [2026.11.04.1816] - 2026-11-04
Task #2710 R4 landing: prepare relocated example sources beneath src for matching compiled import depth.

## [2026.11.04.1815] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified surface.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1814] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified testing.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1813] - 2026-11-04
Task #2710 R4 landing: apply consumer-verified result.ts candidate bytes with canonical compiled sibling consumption; surface uses getRawEnv while preserving explicit map precedence.

## [2026.11.04.1812] - 2026-11-04
Task #2710 R4 landing: relocate surface.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1811] - 2026-11-04
Task #2710 R4 landing: relocate testing.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1810] - 2026-11-04
Task #2710 R4 landing: relocate result.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1809] - 2026-11-04
Task #2710 R4 landing: relocate dispatch.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1808] - 2026-11-04
Task #2710 R4 landing: relocate index.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1807] - 2026-11-04
Task #2710 R4 landing: relocate registry.ts into src without discarding source history; live dist remains present.

## [2026.11.04.1806] - 2026-11-04
Task #2710 R4 landing: create source root for the consumer-proven equal-depth ESM compiled-family contract.

## [2026.11.04.1805] - 2026-11-04
Task #2710 R4 landing: archive obsolete TypeScript translation test after preserving its three regressions in verified built-dist MJS tests; archive .archive_2026-11-04_061636_799.zip.

## [2026.11.01.1496] - 2026-11-01
chore(2728): Synchronize ts/tspaths, ts/tsidentity, ts/tsmcp, ts/tsconfig and ts/tsprocess package.json (and tsidentity/tsmcp canonicalVersion) and package-lock.json (root and packages[""]) with documentation release 2026.11.01.1495 using npm form 2026.11.1-1495. Dependencies and behavior unchanged; this entry records release-metadata custody only, as 2026.11.01.1494 did for #3053. The release identifier for task #2728 remains 2026.11.01.1495.

## [2026.11.01.1465] - 2026-11-01
Task #2728 rework (Muninn REWORK of 2026-11-01). tspaths: getModuleRoot() threw ReferenceError ("__dirname is not defined") when called from the shipped ESM dist (reproduced under node, then fixed): it now derives the module directory from import.meta.url via fileURLToPath, API and signatures unchanged, dist rebuilt, and getScriptRoot() with no argument is unaffected. tests/paths.test.ts is now valid ESM (its own __filename/__dirname come from import.meta.url). package.json gains scripts.build and scripts.test and the devDependencies its lockfile already carried, so `npm ci && npm test` runs as the README says (smoke test passes). README no longer claims CommonJS output. Docs that deferred the Axon proof to #2706 (tsprocess docs/README.md, tslogger docs/ARCHITECTURE.md, tsmcp README.md) now cite the #2728 matrix (W23 Axon build and 13/13 import gate, W24 startup tests 7/7). No package-scope or module-format change.

## [2026.11.01.1459] - 2026-11-01
Task #2728 (advisor 79776): ts/tsidentity/dist and ts/tsmcp/dist are now tracked in git like tslogger, tspaths, tsdates, tsconfig and tsprocess, because Axon loads both from their built dist at runtime and a fresh checkout without a build failed at import. Removed the dist ignore from ts/tsidentity/.gitignore and ts/tsmcp/.gitignore (tsmcp keeps /dist/tests and /dist/examples ignored), added negations in the root .gitignore, rebuilt both dists (declared surface unchanged; tsidentity npm test 37/37, tsmcp 3/3). The root .gitignore also stops hiding ts/tsidentity/tests and py/pyidentity/tests, which held the #2902 suites and shared parity fixtures. tsconfig dist re-export resolved as a documented dist contract (docs/README.md) plus tests/dist-contract.test.mjs asserting dist/index.js and index.d.ts exist and load (tsconfig 12/12). No package-scope or module-format change.

## [2026.10.30.1431] - 2026-10-30
Task #2979: tsmcp API reference resolves current technical-contract terminology without changing registry validation.

## [2026.10.30.1427] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair, part 2. The retired doctrine references now point to live contract bindings, and each target resolves on disk.
- py/pyerrors/docs/INDEX.md: CONTRACT.md.
- py/pyconfig/docs/INDEX.md and ARCHITECTURE.md: CONTRACT.md and config-contract.md.
- py/pyvalidate/docs/INDEX.md: CONTRACT.md as the shared validation technical contract.
- ts/tsmcp/docs/INDEX.md: CONTRACT.md.
- ts/tsidentity/docs/TOOLS.md, ARCHITECTURE.md and INDEX.md: identity-contract.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1425] - 2026-10-30
Task #2979: tsmcp README records internal selected-family links as a Modules-owned legacy gap, not a consumption exemption.

## [2026.10.30.1424] - 2026-10-30
Task #2979: tsmcp README resolves its current contract, separates policy ownership and mandates canonical logging.

## [2026.10.30.1336] - 2026-10-30
Task #2979 R2: tsmcp exposes the shared registry technical contract through CONTRACT.md.

## [2026.10.30.1335] - 2026-10-30
Task #2979 R2: repair tsmcp link to mcp-contract.md.

## [2026.10.26.1047] - 2026-10-26
tsidentity, tsmcp: restored tsconfig.json to the flat layout (rootDir ".", include *.ts and tests; tsmcp also examples) so the main build compiles tests into dist/tests again; the src-layout config matched no files and failed with TS18003. Test script confirmed as npm run build && node --test dist/tests/*.test.js in both. npm test: tsidentity 19 pass 0 fail, tsmcp 3 pass 0 fail. Task #2775.

## [2026.10.26.1042] - 2026-10-26
tsidentity, tsmcp: removed the duplicate compiled-test output. Archived test-dist/ and tsconfig.tests.json in both modules, and archived tsmcp/tests/translate.test.ts.held-axon-outage. The test script in both package.json files now runs the tests compiled by the main build: npm run build && node --test dist/tests/*.test.js (same form as tslogger). Operator #52327/#52368, task #2775.

## [2026.10.25.669] - 2026-10-25
#2710: Run freshly compiled tsmcp tests outside published dist.

## [2026.10.25.667] - 2026-10-25
#2710: Add isolated strict tsmcp test compilation to test-dist.

## [2026.10.25.664] - 2026-10-25
#2710: Compile tsmcp tests against the built API and compiled canonical logger.

## [2026.10.25.663] - 2026-10-25
#2710: Isolate tsmcp production build while retaining examples inside src.

## [2026.10.25.662] - 2026-10-25
#2710: Set production tsmcp source root to src.

## [2026.10.25.661] - 2026-10-25
#2710: Preserve minimal server entry at equal src/dist depth.

## [2026.10.25.660] - 2026-10-25
#2710: Initialize probe logging through compiled canonical sibling.

## [2026.10.25.659] - 2026-10-25
#2710: Preserve probe entry in src.

## [2026.10.25.658] - 2026-10-25
#2710: Wire example client to canonical compiled logging.

## [2026.10.25.657] - 2026-10-25
#2710: Preserve example client in src at its original relative depth.

## [2026.10.25.656] - 2026-10-25
#2710: Wire example server directly to compiled canonical logging.

## [2026.10.25.655] - 2026-10-25
#2710: Preserve example server protocol implementation in src.

## [2026.10.25.654] - 2026-10-25
#2710: Resolve example anchors through compiled canonical paths.

## [2026.10.25.653] - 2026-10-25
#2710: Stage example anchors at equal src/dist depth.

## [2026.10.25.652] - 2026-10-25
#2710: Use compiled canonical logger in example registry.

## [2026.10.25.651] - 2026-10-25
#2710: Stage tsmcp example registry without changing tools.

## [2026.10.25.638] - 2026-10-25
#2710: Use compiled canonical tspaths for tsmcp import checks.

## [2026.10.25.637] - 2026-10-25
#2710: Stage tsmcp test-support implementation at src/dist parity.

## [2026.10.25.636] - 2026-10-25
#2710: Replace default process.env access with canonical getRawEnv while keeping explicit surface environments supported.

## [2026.10.25.635] - 2026-10-25
#2710: Resolve tsmcp logging and raw configuration through compiled sibling entries.

## [2026.10.25.634] - 2026-10-25
#2710: Stage tsmcp surface selection before canonical sibling import migration.

## [2026.10.25.633] - 2026-10-25
#2710: Stage unchanged tsmcp dispatch logic at matching src/dist depth.

## [2026.10.25.632] - 2026-10-25
#2710: Stage the unchanged tsmcp public barrel in src for its stable dist build.

## [2026.10.25.626] - 2026-10-25
Wire staged tsmcp results directly to the prebuilt canonical logger sibling, leaving result semantics unchanged (#2710).

## [2026.10.25.625] - 2026-10-25
Stage tsmcp result behavior verbatim beside its original for import-only sibling migration (#2710).

## [2026.10.25.624] - 2026-10-25
Copy tsmcp registry contracts verbatim into src/ as the sibling-migration foundation; original remains intact (#2710).

## [2026.10.25.623] - 2026-10-25
Create dependency-first source layouts for the approved sibling-import migration, retaining all original files until parity (#2710).

## [2026.10.25.583] - 2026-10-25
chore(2708): Preserve the exact canonical release identifier 2026.10.25.568 alongside tsmcp's npm projection. Release-metadata custody only.

## [2026.10.25.574] - 2026-10-25
chore(2708): Synchronize ts/tsmcp/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.573] - 2026-10-25
chore(2708): Synchronize ts/tsmcp/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.445] - 2026-10-25
docs(2708): Correct tsmcp consumer linking and distinguish existing internal build links from the required project-base bridge.

## [2026.10.25.431] - 2026-10-25
docs(2708): Correct tsmcp ownership consumption while preserving its Python-parity note.

## [2026.10.24.298] - 2026-10-24
chore(tsmcp): Synchronize package-lock.json root and package metadata with npm version 2026.10.24-296 for canonical release 2026.10.24.296. Dependency versions and integrity records are unchanged; this is release metadata custody only.

## [2026.10.24.297] - 2026-10-24
chore(tsmcp): Synchronize package.json with release anchor 2026.10.24.296, preserving that exact identifier in canonicalVersion and projecting npm version to 2026.10.24-296. This records manifest custody for the existing release, not another release.

## [2026.10.24.296] - 2026-10-24
docs(tsmcp): Finalize task 2606 R1 release metadata authority and document the npm-compatible date/build projection. This entry is the canonical release anchor; subsequent manifest synchronization entries record custody only. Existing API and example documentation already cover the accepted translation; no consumer deployment is claimed.

## [2026.10.23.188] - 2026-10-23
docs(mcp): Promote pymcp and tsmcp as an active capability family, linking their shared contract and usage while retaining server-owned controls (task 2608).

## [2026.10.22.186] - 2026-10-22
test(tsmcp): Include malformed family envelopes and nested args in the existing focused security regression.

## [2026.10.22.185] - 2026-10-22
fix(tsmcp): Require own operation keys in both family and describe envelopes, matching Python dict semantics for direct in-process callers.

## [2026.10.22.184] - 2026-10-22
chore(tsmcp): Exclude dependency/build/runtime output while retaining log inventories.

## [2026.10.22.183] - 2026-10-22
docs(tsmcp): Name the regression logger's persistent file output.

## [2026.10.22.182] - 2026-10-22
docs(tsmcp): Inventory canonical example and live-probe log outputs and stream isolation.

## [2026.10.22.181] - 2026-10-22
docs(tsmcp): Establish the example logging inventory location.

## [2026.10.22.180] - 2026-10-22
docs(tsmcp): Add canonical first-party ownership and Python reference parity guidance.

## [2026.10.22.179] - 2026-10-22
docs(tsmcp): Index implementation, canonical links, focused tests and live SDK example.

## [2026.10.22.178] - 2026-10-22
docs(tsmcp): Specify camelCase APIs, zod execution semantics, visibility and consumer assertion contracts.

## [2026.10.22.177] - 2026-10-22
docs(tsmcp): Record data flow, zod language differences, static-import scope and source/runtime proof boundaries.

## [2026.10.22.176] - 2026-10-22
docs(tsmcp): Document setup, canonical consumption, pipeline boundaries and proven SDK example behavior.

## [2026.10.22.175] - 2026-10-22
test(tsmcp): Add the bounded SDK probe entry point with canonical file and console proof output.

## [2026.10.22.174] - 2026-10-22
test(tsmcp): Add the real-SDK client probe reproducing Python discovery, both call forms, describe and failure cases.

## [2026.10.22.173] - 2026-10-22
test(tsmcp): Translate the three security-relevant family-dispatch regressions required by the current MCP doctrine.

## [2026.10.22.172] - 2026-10-22
feat(tsmcp): Add the thin standalone stdio example entry point with logged startup failures.

## [2026.10.22.171] - 2026-10-22
feat(tsmcp): Adapt plain registry surfaces and calls to the installed SDK's low-level stdio server.

## [2026.10.22.170] - 2026-10-22
feat(tsmcp): Port the Python example read/write families with zod defaults and in-memory state.

## [2026.10.22.169] - 2026-10-22
feat(tsmcp): Centralize canonical example/probe log and server anchors without file-parent traversal.

## [2026.10.22.168] - 2026-10-22
feat(tsmcp): Establish isolated example and focused regression directories after successful core compilation.

## [2026.10.22.167] - 2026-10-22
feat(tsmcp): Export the canonical camelCase TypeScript MCP public surface.

## [2026.10.22.166] - 2026-10-22
feat(tsmcp): Port consumer consistency, static sibling-import and async equivalence assertions without adding runtime parser dependencies.

## [2026.10.22.165] - 2026-10-22
feat(tsmcp): Translate family calls to original identities with hidden-operation, describe and undeclared-argument guards.

## [2026.10.22.164] - 2026-10-22
feat(tsmcp): Translate registry-derived legacy and family discovery, compact descriptions and surface warnings.

## [2026.10.22.163] - 2026-10-22
feat(tsmcp): Port plain result values and canonical logged errors, with zod-safe execution and handler default preservation.

## [2026.10.22.162] - 2026-10-22
feat(tsmcp): Translate operation registry identities, consistency and zod parameter adaptation from pymcp.

## [2026.10.22.161] - 2026-10-22
build(tsmcp): Configure strict NodeNext compilation with project-linked canonical modules.

## [2026.10.22.160] - 2026-10-22
build(tsmcp): Declare the two contract dependencies and example/build-only tooling.

## [2026.10.22.159] - 2026-10-22
feat(tsmcp): Establish the TypeScript MCP family and link canonical logger and paths for task 2606.

