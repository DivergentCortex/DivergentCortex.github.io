# TypeScript Consumer Matrix

This file records which live consumers load the `ts/` families and how each was proven against the tracked `dist/` contract. It exists so a reviewer without Synapse can see the evidence.

## Contract under test

- Consumers load each family from its built `dist/index.js`, reached through `package.json` `exports` or `main`. They do not compile family source.
- `dist/` is tracked for tslogger, tspaths, tsdates, tsconfig, tsprocess, tsidentity and tsmcp (tsmcp keeps `dist/tests` and `dist/examples` ignored).
- `ts/tsconfig`, `ts/tsidentity` and `ts/tsprocess` have no root `index.ts` re-export; no consumer imports one. tsmcp source lives in `src` with `rootDir: "src"`, with the package entry at `dist/index.js` and equal-depth sibling dist imports. `ts/tslogger/index.ts` still re-exports `./logger.js` and `./cleanup.js` outside its `rootDir: "src"` compile; archiving it is planned.
- `tspaths` `getModuleRoot()` derives its directory from `import.meta.url`, because the shipped dist is ESM and has no `__dirname`.

## Matrix

| Consumer | Check | Command | Result |
|---|---|---|---|
| Axon compile and load | Build against the tracked dist, then import gate | `npm run build` in a scratch copy of cortex-axon (`scripts/build-staged.mjs`: tsc to dist-next with noEmitOnError, 13-module import gate, promote) | BUILD_EXIT=0, 13 of 13 IMPORT OK, EXPORT OK `isInferredRootSource` |
| Axon family load | Each family function resolves through `node_modules/@modules` | `families-load.mjs` probe in the scratch copy | 10 functions OK |
| Axon daemon startup | Startup and process acceptance tests | `npx vitest run` on daemon-startup and daemon-process-acceptance | 7 of 7 pass |
| Dashboard (MyelinDrite `dashboard/v2`) | Type check and bundle | `tsc -b --noEmit`, then `vite build` in a scratch copy | exit 0 and exit 0, 3293 modules |
| palimpsest-v7 | No TypeScript consumer of these families | stand-down | N/A |
| Visage | Closed by the operator | none | N/A |
| MyelinDrite scratch build | Daemon compiles its own local tslogger copy at `synapse/daemon/src/_modules/tslogger` | not affected by live `ts/` | Stand-in defect belongs to its owner; not a Modules consumer path |

## Family guards

Family suites guarding the contract:

| Family | Command (inside `ts/<family>/`) | Guard |
|---|---|---|
| tsconfig | `npm test` | `tests/dist-contract.test.mjs` |
| tsidentity | `npm test` | `tests/dist-contract.test.mjs` |
| tsprocess | `npm test` | `tests/dist-contract.test.mjs` |

Each guard asserts `dist/index.js` and `dist/index.d.ts` exist and load, so a future re-ignore of `dist/` fails a test.

## tsmcp

tsmcp passes Axon's real TypeScript compilation and runtime-alias family tests: 8 files, 86 passed, 1 skipped. The Modules tree passes its strict build, declaration checks and 8 tests; the real SDK probe exercises both surfaces. Axon owns the staged 13-module load gate and running-process uptake check for tsmcp; those are pending.

## Policy notes

- `axon_run_script` refuses `build-staged.mjs` (destructive rename in its body) and dynamic-import probes. The refusals were preserved, not bypassed; the supported route is `npm run build` through `axon_launch_process`.
- Axon source was not edited. The scratch copy lives outside the repository.
