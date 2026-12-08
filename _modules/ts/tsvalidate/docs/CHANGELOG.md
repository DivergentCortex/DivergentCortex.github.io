# Tsvalidate Changelog

Changes to the `tsvalidate` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.15.1978] - tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)
tspaths and tsvalidate: package tests run the real assertions; ensureDirectory log test; pathListDelimiter docs retired (task 3162 rework, part 2)

ts/tspaths: tests/paths.test.ts drops the pathListDelimiter case; tests/ensure-directory-log.test.mjs opens the tspaths.directories target in a scratch folder and reads the log file back for a new directory (Info intent and Success), an existing one (Verbose) and a blocked one (intent only, EEXIST propagates, no Success). npm test builds src, compiles the tests, runs the original suite and node --test tests/*.test.mjs. README, ARCHITECTURE and INDEX describe the src layout, the ensureDirectory records and the tslogger import.
ts/tsvalidate: npm test now builds and runs ../../tests/path-capabilities.test.mjs with node --test, so the package test command executes the acceptance assertions; README Verification states it.
docs/architecture/paths-contract.md and py/pypaths/docs/README.md: the TypeScript mirror list drops pathListDelimiter; Python path_list_delimiter stays, and TypeScript callers read path.delimiter from node:path.
Observed: ts/tspaths npm test passes (original suite plus 3 log tests); ts/tsvalidate npm test passes 5 of 5; tests/path-capabilities.test.mjs passes 5 of 5 through axon_run_script; both dist entries import under plain Node ESM. Consumer suites: tsmcp 8 of 8; tsconfig 29 and tsprocess 74 pass with CMLOG_LEVEL=debug, and at the default Info file gate 1 and 4 tests that assert Debug and Verbose lines fail, as before this change.

## [2026.11.03.1694] - 2026-11-03
Task #3162: add ts/tsvalidate/docs/INDEX.md for the initial validation entry's architecture and verification navigation.

## [2026.11.03.1693] - 2026-11-03
Task #3162: add ts/tsvalidate/docs/ARCHITECTURE.md for the initial validation entry's architecture and verification navigation.

## [2026.11.03.1684] - 2026-11-03
Task #3162: document exact tsvalidate named ESM signatures, unchanged values/identity, rejection semantics, caller-owned operational logging, test entry and explicit parity limits.

## [2026.11.03.1680] - 2026-11-03
Task #3162: land candidate-verified tsvalidate package.json; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1679] - 2026-11-03
Task #3162: land candidate-verified tsvalidate tsconfig.json; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1678] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/index.d.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1677] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/index.js; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1676] - 2026-11-03
Task #3162: land candidate-verified tsvalidate index.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1675] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/paths.d.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1674] - 2026-11-03
Task #3162: land candidate-verified tsvalidate dist/paths.js; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1673] - 2026-11-03
Task #3162: land candidate-verified tsvalidate paths.ts; only strict scalar/non-empty-array absolute-path validation, with named ESM exports and no runtime dependencies.

## [2026.11.03.1672] - 2026-11-03
Task #3162: prepare tsvalidate dist foundation before activating its public package entry.

## [2026.10.30.1346] - 2026-10-30
Task #2979 R2: tsvalidate names its intended technical-contract exposure CONTRACT.md; implementation remains separate parity work.

## [2026.10.30.1345] - 2026-10-30
Task #2979 R2: restore tsvalidate's shared documentation link without claiming an implemented validation module.

## [2026.10.25.429] - 2026-10-25
docs(2708): Correct tsvalidate ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(tsvalidate): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `tsvalidate` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `ts/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
