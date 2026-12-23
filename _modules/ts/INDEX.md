# TypeScript Module Index

This folder is the TypeScript root for the fleet portable module standard.

## Current Standard

TypeScript is following the same six-family Phase 1 model as JavaScript and Python.
The goal is to keep the structure recognizable across languages so agents do not have to relearn the layout each time.

## Active Phase 1 Families

- `tslogger` - `src/logger.ts` and `src/cleanup.ts` plus the delivery, transcript, browser entry, redaction, sanitize, error recording and client log intake modules (`src/client-log.ts`: `checkClientLogRequest`, `ingestClientLog`), compiled to `dist/`
- `tsdates`
- `tspaths` - `src/paths.ts`, `src/real-path.ts`, `src/project-root.ts` and `src/text.ts` (compiled to `dist/`)
- `tsconfig`
- `tsvalidate`
- `tsprocess`

## Active MCP Family

- [`tsmcp`](tsmcp/docs/README.md): MCP registries, tool surfaces, translation,
  execution/results and registry test helpers, translated from `pymcp`.
  [Shared technical contract](../docs/architecture/mcp-contract.md).
- `tsmcp/CONTRACT.md` links to that same technical contract.

This specialized family is active alongside the six Phase 1 families.

## Errors Family

- [tserrors](tserrors/README.md): Public errors and diagnostic reports with the same
  codes, messages and statuses as `pyerrors`. It loads no logger, framework or
  credential backend and needs no setup. The shared contract is the
  [errors contract](../docs/architecture/errors-contract.md).

## Caller Identity Family

- [tsidentity](tsidentity/docs/README.md): TypeScript startup adoption of a launcher-recorded
  identity, process-binding resolution, transactional MCP attachment with the release version,
  LISTEN-confirmed revocation and in-memory connection verification through Synapse recorded
  process bindings. It implements the startup adoption (including managed tmux seats), dead-host
  binding closure and admission of Python's pyidentity. A host names a stored credential with
  `initIdentity(secretName, options)` and gets its database and LISTEN connection from the
  `tspostgres` identity host, or supplies its own connection and LISTEN connect function. The name
  map and the runtime differences are in [ARCHITECTURE](tsidentity/docs/ARCHITECTURE.md).
- tsidentity/CONTRACT.md links to the shared
  [identity contract](../docs/architecture/identity-contract.md).
  The Synapse database is the identity record. This inventory authorizes no alternate
  admission mechanism.

## Secrets And PostgreSQL Families

- [tssecrets](tssecrets/README.md): the native Node counterpart of `pysecrets`. `getSecret(name)`
  returns a revealable `Secret` handle over the same Secret Service store, by `<service>/<purpose>`
  name, through an encrypted D-Bus session; a value never reaches a log, argv, `process.env` or an
  error. Async API. `tssecrets/CONTRACT.md` links to the shared
  [secrets contract](../docs/architecture/secrets-contract.md).
- [tspostgres](tspostgres/README.md): the PostgreSQL connection supply of `pypostgres` for Node.
  A service names one stored credential (`initConnection`) and gets pooled transactional connections
  (`getConn`, `atomicWrite`), an unpooled LISTEN connection (`connect`) and the identity host
  `tsidentity` consumes (`getIdentityHost`), with a bounded pool and sanitized errors; it resolves the
  credential through `tssecrets` inside the connecting call and returns no DSN.
  The `Database`/`init_db` query layer is not ported.
  `tspostgres/CONTRACT.md` links to the shared
  [database contract](../docs/architecture/database-contract.md).

## What This Means For Agents

- use these family names exactly
- do not create alternate names for the same category
- do not add loose shared helper files directly in `ts/`
- if functionality belongs to one of the six Phase 1 families, put it there
- keep later-expansion families documented instead of expanding the root prematurely

## Current Reality

### Source-backed capability status

`tslogger`, `tsdates`, `tspaths`, `tsconfig`, `tsprocess`, `tsvalidate`, `tserrors`,
`tsidentity`, `tsmcp`, `tssecrets` and `tspostgres` have public implementation entries,
including tspaths.realPathIfPresent and the initial
[tsvalidate path assertions](tsvalidate/docs/README.md), requireAbsolutePath and
requireAbsolutePaths. Their named ESM dist entries load without a TS transform. An entry file is
capability evidence, not service-adoption or runtime proof. A capability a family lacks is
Modules parity work, not a reason to reject TypeScript or write project-local substitutes.

### Technical-contract links

Toolbox skills own fleet policy. Relative CONTRACT.md links expose module
technical facts, observed gaps and API boundaries:
- `tsdates/CONTRACT.md` -> `docs/architecture/dates-contract.md`
- `tspaths/CONTRACT.md` -> `docs/architecture/paths-contract.md`
- `tsconfig/CONTRACT.md` -> `docs/architecture/config-contract.md`
- `tsvalidate/CONTRACT.md` -> `docs/architecture/validation-contract.md`
- `tsprocess/CONTRACT.md` -> `docs/architecture/process-contract.md`
- `tsidentity/CONTRACT.md` -> `docs/architecture/identity-contract.md`
- `tsmcp/CONTRACT.md` -> `docs/architecture/mcp-contract.md`
- `tssecrets/CONTRACT.md` -> `docs/architecture/secrets-contract.md`
- `tspostgres/CONTRACT.md` -> `docs/architecture/database-contract.md`

The canonical logger technical contract is
[logger-contract.md](../docs/architecture/logger-contract.md), and
`tslogger/CONTRACT.md` links to it. Use `cortex-toolbox:logging-standards`
for every TypeScript code change and review, including mandatory causal
names, severity, direct module use and dated archive requirements.

### Consumption rules
The project's base-directory `_modules` is one symlink directly to the entire `~/projects/modules` repository. Consume TypeScript families beneath `_modules/ts/`. Declare one `@modules/*` alias to `_modules/ts/*` in tsconfig and the bundler configuration. Follow the [language consumption rules](../docs/architecture/language-consumption-rules.md); do not link selected languages or families.
`package-plugins.sh` dereferences symlinks into real files at package time, so there is no copy-or-link decision to make. Never hardcode an absolute `~/projects/modules` path in a runtime import; that is the one thing the packager cannot fix.
Author every change here in canonical `modules/`. Never fork a local variant when a canonical family already covers the behavior.
Full rules: `docs/architecture/language-consumption-rules.md`.

### Builds write live files
Each family's `dist/` is what running consumers load, and a development server restarts
when a file in it is rewritten. Every family builds with `incremental`, so `npm run build`
and `npm test` write into `dist/` only the output of sources that changed.

### Root-level files
The only files outside family folders are `INDEX.md` and `node-shims.d.ts`, which declares ambient `fs`, `path`, `os` and `process` types for source that does not use the Node type package. No legacy helper files remain; archived root re-exports are recorded in the [consumer matrix](../docs/architecture/ts-consumer-matrix.md).

### Later expansion, documented only
- serialization
- HTTP
- cleanup
- health
- concurrency
- output
- testing

## Structural Rule

Each active family folder should eventually contain:
- `INDEX.md`
- implementation file or files
- `examples/`
- `tests/`
- `CONTRACT.md` linked to the canonical module technical contract

## Why This Structure Is Useful

It keeps TypeScript aligned with the JavaScript and Python standards.
It reduces confusion for agents working across languages.
It makes the same repeated base behaviors easy to find and easy to extend.
