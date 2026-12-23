# tslogger architecture

`src/logger.ts` owns target registration, caller attribution and primary CMTrace writes.
`src/delivery-core.ts` owns registered providers, error mirroring and optional sink dispatch, with
no runtime dependency: the diagnostic channel and the sink-recursion scope arrive as a platform.
`src/delivery.ts` binds it to Node (`process.stderr`, AsyncLocalStorage) and `src/delivery-browser.ts`
binds it to a browser (`console.error`, a depth counter). `src/types.ts` and `src/levels.ts` hold the
record, sink and option types and the level tables both bindings share, and import nothing.
`src/transcript.ts` is the Node per-execution transcript sink.
`src/cleanup.ts` retains the existing housekeeping API; `src/archive.ts` owns size-rotation
numbering, the closed-log sweep and daily ZIP publication. `src/redaction.ts` holds `redact`,
`REDACTED` and `redactData`; `src/sanitize.ts` holds `scrub`, `REDACTED_VALUE` and `boundText`.
`src/error-recording.ts` records a safe `tserrors` report through `log()`. `src/client-log.ts`
is the Node receiving end of the browser beacon sink. `src/index.ts` is a lean export surface.
The build emits NodeNext JS and declarations into `dist/`. The root `index.ts`, `logger.ts`,
`cleanup.ts` and `browser.ts` are one-line barrels over `dist/`, so a root consumer and the
direct test files see the compiled implementation and no second copy.

## Foundations

The environment reads and the date formatting come from the canonical TypeScript families, as
relative imports of their tracked `dist/`, resolved at equal sibling depth from `src/` and `dist/`:

| Need | Source | Used for |
| --- | --- | --- |
| `getEnv` | `tsconfig/dist/env.js` | `CMLOG_PATH` (default target path), `CMLOG_LEVEL` (file gate) |
| `formatCmtraceTime` | `tsdates/dist/index.js` | the CMTrace `time` and `date` fields; the public `_cmtraceTime` is this function |
| `formatLocalDateStamp` | `tsdates/dist/index.js` | the `YYYYMMDD` stamp of active, archived and early-log file names |

`tsconfig/dist/index.js` loads tslogger for its own diagnostics, so tslogger takes `getEnv` from
tsconfig's leaf `env.js` and never imports the tsconfig entry; there is no import cycle. `tsdates`
imports no other family. `tests/foundations.test.mjs` pins the exact CMTrace line, the dated name
stamp, both environment variables through a child process, and a source scan that finds no
`process.env` read and no date-field formatting under `src/`.

Packaged consumers: the imports are relative paths, so tslogger, tsconfig and tsdates must be
installed side by side in one directory, as Axon's `node_modules/@modules/` holds them. A relative
import ignores the exports map, so tsconfig does not need to export `dist/env.js` as a subpath
(`@modules/tsconfig/dist/env.js` is refused with `ERR_PACKAGE_PATH_NOT_EXPORTED`, and tslogger does
not use that form). The package.json declares no dependencies on them, as tsprocess declares none on
tslogger; an install of tslogger alone fails at import with a missing sibling. Minimum installed
versions, checked in the packed copies Axon vendors: tsconfig 2026.11.1-1495 (`dist/env.js` with the
`getEnv(name, default)` overload) and tsdates 2026.11.1-1535 (`formatCmtraceTime` and
`formatLocalDateStamp` exported from `dist/index.js`, added in tsdates slot 2026.10.25.547). A
scratch layout of those two installed copies beside the rebuilt tslogger dist initialized a log,
wrote info and verbose records, and produced the exact CMTrace line.

`formatCmtraceTime` and `formatLocalDateStamp` refuse an invalid `Date` with a `TypeError`, where
the earlier inline code wrote `NaN` fields; `log()` always formats `new Date()`, so only a caller
that passes an invalid `now` to `formatCMTrace` or `logEarly` sees the difference.

## Browser entry

`src/browser.ts` is the export surface of the browser build: `log`, `declareTarget`,
`configureLogging`, `redact`, the sinks (`createBeaconSink`, `createConsoleSink`, `initBrowserLog`)
and the error interface (`logError`, `logBoundaryError`, `installWindowErrorHandlers`). It is one
mechanism with the Node entry, not a second logger: the same `log(message, level, options)` call,
the same levels and aliases, the same record, the same redaction, and the same sink dispatch from
`delivery-core.ts`. What differs is only the platform binding and the absence of file concepts
(`initLog`, `cleanupLogs`, `formatCMTrace`, `logEarly`, rotation) and of the transcript.

Selection is by package `exports`: the `"."` entry carries a `"browser"` condition that points to
`dist/browser.js`, which web bundlers apply, and `"./browser"` names it directly. A path-style import
of `dist/index.js` or the root `index.ts` is the Node entry. The browser graph (`browser.js`,
`browser-log.js`, `browser-sink.js`, `browser-errors.js`, `delivery-browser.js`, `delivery-core.js`,
`levels.js`, `redaction.js`, `types.js`) imports no `node:` module and references no `process`;
`tests/browser.test.mjs` walks that graph and fails on any such import or reference.

The beacon sink posts one JSON record per call with `navigator.sendBeacon`, falling back to a
`fetch` with `keepalive`. The payload holds `level` (canonical), `context`, `component`, `source`,
`line`, `target`, `message` (at most 1000 characters) and `data`, with message and data redacted. It
carries no timestamp: the endpoint converts to local time when it ingests, so no date is converted in
the browser. A body above 60000 characters is sent without its data. A Node service receives the
record with `checkClientLogRequest` and `ingestClientLog` in the Node entry; a Python service uses
`ingest_client_log` in `py/pylogger`. Both own the same-origin, Content-Length and size pre-read
rules, the ingestion rules, redaction and the local-time stamp; the route and the JSON decoding
stay the service's. The record shape above is the shape they read.

Caller attribution reads one stack frame (V8 and Firefox/Safari formats). A minifier that inlines
helpers can move that frame, so code that needs a stable `component` passes `options.component`.
A browser sink must not log after an `await`: the browser scope that keeps a sink's own
diagnostics out of its relay is a synchronous depth counter, where Node uses AsyncLocalStorage.

## Client log intake

`src/client-log.ts` is the Node receiving end of the browser beacon sink, exported from the Node
entry and not from the browser entry. `checkClientLogRequest` applies the same-origin rule, then
the plain-decimal Content-Length check, then the size limit before the caller reads the body;
`ingestClientLog` applies the same-origin, size, object and level rules and writes the record
through `log()`. Quoted fields use escaped ASCII JSON quoting so the line matches pylogger and
jslogger, and an opened, declared or delivery-configured target is required (`isTargetKnown`). The shared cases in
`tests/client_log_cases.json` drive `tests/client-log.test.mjs` here and the pylogger and
jslogger suites; the contract records the JSON number rendering divergence.

## Axon behavior mapping

Source references below are in Axon's `src/`.

| Existing behavior | Source evidence | Canonical API |
| --- | --- | --- |
| Lazy subsystem files | utils/logger.ts:61 ensureTarget; calls at :141 and :200 | configureLogging.target; log options.target |
| Cached non-mutating identity | utils/logger.ts:136 getCurrentIdentity | configureLogging.context reads the existing cache |
| Error-class stderr mirror | utils/logger.ts:156-158 | stderrLevels includes error, critical, alert, emergency |
| Connection relay with global fallback | utils/logger.ts:163-168 | one sink selects current connection, otherwise global transport |
| Original syslog levels | utils/logger.ts:43-52 | LogLevel aliases retain relay severity, map CMTrace severity |
| Structured relay-only data | utils/logger.ts:165-167 | LogOptions.data; LogRecord.data |
| Direct lower-layer calls | utils/logger.ts:198-210 | direct log with target and optional cached context |
| No host failure from logging | utils/logger.ts:170-173 | isolated file/provider/sink/record failures |
| Maintenance file and retention | utils/logger.ts:108; :120-127 | initLog for default target; existing cleanupLogs |
| True direct caller | utils/logger.ts:143-150 | direct log stack attribution, no consumer wrapper |

The host's startup registration supplies its path anchor and identity cache reader.
A relay sink uses the existing connection context and sends the record through
exactly one branch. There is no MCP transport or identity-resolution dependency
inside tslogger. The sink should return the transport promise if one is available,
so rejection is observed by the canonical dispatcher.

This API has no duration parameter. Per-call data is relayed, not serialized into
CMTrace. A host that needs durable detail includes it in the message.

## Caller inventory evidence

Examples that determine the contract include core/daemon/session.ts:55 (cached
context override and relay-failure diagnostics), server.ts:79,:105,:143,:204,:530
(dynamic targets and structured data), utils/emit.ts:41 (structured block record),
services/script-file-operations.ts:13,:15,:22 (logging cannot change action outcomes),
services/collision-guard.ts:16-18 (nonblocking relay), services/desktop-workspace.ts:94
(identity-layer cycle avoidance), handlers/changelog-handler.ts:21-23 (error mirror)
and services/terminal-manager.ts:138 (structured error data).
The source owner handles all caller migrations and fixture bridges. That the
current module dists build and start under Axon is proven separately (Axon
`npm run build`, tsc exit 0 and 13 of 13 import-gate modules; daemon startup tests
7 of 7; scratch copy of Axon against live `ts/`).

## Compatibility boundaries

Daily and size rotation, archival naming and console opt-in stay in the existing
file path. Configuration callbacks must be non-mutating readers or target metadata
providers, not wrappers that log on behalf of callers. AsyncLocalStorage isolates
sink-origin diagnostics across await boundaries.

Legacy depth removal is owned separately.
