# tslogger

CMTrace file logging with named targets and optional delivery sinks.

## Direct API

`initLog(path, enableConsole = false, targetName = "default", options = {})` initializes a target.
`log(message, level = "info", options = {})` writes directly from the function
doing the work. `configureLogging(configuration)` installs delivery policy once.

The log file takes info and above by default. Verbose and debug are written only when
`CMLOG_LEVEL` is `verbose` or `debug`, or `initLog` is given `{ level: "info" | "verbose" |
"debug" }`, which beats `CMLOG_LEVEL`. Warning and error are never gated, an unrecognized
`CMLOG_LEVEL` is ignored, and an invalid explicit level throws
`RangeError("Unknown file log level.")` before any directory or file is touched. The console
and the delivery relay are not gated.

`path` is a log name (`initLog("srv.daemon")`, as in pylogger) or a path template. A name has
no separator and no `.log` suffix; the file goes into `LOGS` exported by the `project_paths.ts`
of the project that contains the calling file, or `options.start`. A path script without `LOGS`
is refused. Give the file an owner-first name (`<system>.<component>[.<function>]`).

`options.consoleLevel` (`debug`, `verbose`, `info`, `success`, `warning` or `error`) filters the
console only; an unknown name throws `RangeError("Unknown console log level.")` before any file
opens. `closeLog(targetName?)` (alias `close_log`) releases one target, or every target.

`declareTarget(name)` (also `declare_target`) names a target a library logs to without
opening a file, port of pylogger `declare_target`. A library calls it once at import and logs
with `{target: name}`; until the host calls `initLog(path, false, name)` those records are
dropped, and afterwards they are written. A name that was never declared or opened still
falls back to the default target. pylogger raises `RuntimeError` for that case; the difference
is known and open.

`logError(error, { target?, context? })` (alias `log_error`, `src/error-recording.ts`) records a
canonical `tserrors` report through `log()` as `Operation failed; report=<JSON>` at error
severity, attributed to the caller. It records the error type, frames and context field names,
with every context value `[omitted]`; `tserrors` is loaded on first call and the selected target
must be initialized first.

Import runtime JS and declarations from `_modules/ts/tslogger/dist/index.js`.
The same entry exports `cleanupLogs`, `LogOptions`, `LogLevel`, `LogRecord`,
`LogSink`, `LoggingConfiguration` and `LazyLogTarget`, along with `logError`,
`isTargetKnown`, `scrub`, `REDACTED_VALUE` and the client log intake surface.
Run `npm ci && npm run build` in this family before compiling consumers.
Use the whole-repository root bridge. A Node import directly inside `src/`
or `dist/` is `../_modules/ts/tslogger/dist/index.js`.
TypeScript paths aliases require equivalent runtime resolution; paths alone
do not rewrite emitted Node imports.

## Registered delivery

Configuration fields:

- `context?: () => string | undefined`: read an already-cached identity.
- `target?: (name: string) => {path: string; component?: string} | undefined`:
  resolve an unregistered named target on its first write.
- `stderrLevels?: readonly LogLevel[]`: mirror these original levels.
- `sinks?: readonly LogSink[]`: receive each original record once per distinct callback.

Targets initialize lazily through the canonical `initLog` path. Existing explicit
targets remain unchanged. Configuration replacement affects future context, delivery
and unresolved targets, not paths of already registered targets.

Callers select a subsystem with `{target: "filesystem"}`. Optional `data` is a
structured relay payload, not part of the durable message. `component` and
`context` remain explicit overrides for compatibility. Direct calls need no depth
override: `depth` is an internal provenance control and application code leaves it unset.

A record contains message, original level, requested target, component, context,
source function, line and optional data. Record and data are shallow frozen.
A sink has type `(record: LogRecord) => void | Promise<void>`.

The primary file write runs before sinks. A synchronous sink throw or rejected
promise is diagnosed on stderr as `[tslogger] sink[N] failed`, where N is the sink's
position in the configured `sinks` list (after duplicates are removed). The line never
carries the record or the error text, which may hold sensitive detail. A failure is
never thrown back to the host. One broken sink does not suppress another. Sink promises are not awaited, so a hung transport
does not hold an operation open. Delivery is best effort, not a queue or a
flush guarantee. Diagnostics emitted by a sink, even after an await, still write
to disk but do not recursively enter sinks.

File initialization/write failures and metadata construction failures are also
nonfatal to `log`. Rotation and archival failures other than a missing path (an
unwritable archive folder, an unreadable log folder) are reported on stderr as
`[tslogger] <stage> failed`; a missing path, such as a file a concurrent writer already
rotated, is an expected outcome and stays silent. File failure does not disable stderr mirroring or relay.
Initialize the default maintenance target before library housekeeping; failure
diagnostics are not proof that the file was written. Explicit `initLog` may throw.

Levels: info, success, warning, error, verbose, debug, emergency, alert, critical,
notice. Emergency, alert and critical use CMTrace error type3; notice uses info
type1. Relay and stderr retain the original level. Stdout stays disabled unless
explicitly enabled for a target.

## Per-execution transcript

`runWithTranscript(fn, { maxRecords = 1000 })` runs `fn` in an execution scope and passes it a
`Transcript`. `transcriptSink` is registered once through `configureLogging({ sinks:
[transcriptSink] })`; it appends each delivered record to the transcript of the execution
scope current at the time of the call, and does nothing outside any scope. Isolation
is AsyncLocalStorage, so overlapping executions never see each other's records and no global
buffer or per-execution target exists. `currentTranscript()` returns the active transcript or
`undefined`.

A `Transcript` exposes `records()` (a frozen copy, oldest first), `dropped()` (records evicted
at `maxRecords`), `toText()` (`[component] LEVEL: message` per line) and `toJsonLines()` (one
JSON object per line with level, target, component, context, source, line, message and data).
Both exports are redacted, structured `data` included; data that cannot be serialized exports
as `"[unserializable]"`. `records()` returns the records as delivered: `log()` has already
redacted `message`, but structured `data` is not redacted there, so a host that persists redacted output exports through `toText()` or
`toJsonLines()` and persists that string, never `records()`. The transcript is an extra
delivery: CMTrace file output, rotation and caller attribution are unchanged, and the relay is
not level-gated, so verbose and debug records are kept too. Node only; the browser entry has
no transcript.

`cleanupLogs` records its start at info, each deletion at info and its totals
(`deleted`, `expired`) at success, so the default file level shows a cleanup and its result.

## Browser entry

A frontend logs through the same module. Import `@modules/tslogger/browser` through the project's
one `@modules/*` alias; it names `dist/browser.js` and its declarations directly. The bare
`@modules/tslogger` also reaches `dist/browser.js` in a web bundler through the `"browser"` export
condition, but TypeScript resolves the bare name to the Node declarations, which do not declare
`initBrowserLog`, the sinks, `logError`, `logBoundaryError` or `installWindowErrorHandlers`
(TS2305). A typed frontend therefore imports the `/browser` subpath:

```ts
import { initBrowserLog, installWindowErrorHandlers, log } from "@modules/tslogger/browser";

initBrowserLog({ endpoint: "/api/client-log", context: "flight-deck" }); // once, at startup
installWindowErrorHandlers();                                            // window error + unhandledrejection
log("panel rendered", "info", { data: { panel: "agents" } });
```

The browser entry has the same `log(message, level, options)` call, levels, redaction and
`configureLogging`. It has no `initLog`, `cleanupLogs`, `formatCMTrace`, `logEarly` or
transcript. It exports:

- `initBrowserLog({ endpoint, context?, level?, console? })` registers the fixed context and
  the beacon sink (and a console echo when `console` is true). `createBeaconSink({ endpoint,
  level?, transport? })` and `createConsoleSink()` build the sinks for `configureLogging`.
- The beacon sink sends each record at or above `level` (default info; warning and error always)
  with `navigator.sendBeacon`, falling back to a `fetch` with `keepalive`, as one JSON body:
  `level` (canonical), `context`, `component`, `source`, `line`, `target`, `message` (at most
  1000 characters) and `data`. Message and data are redacted for credential-shaped text. There is
  no timestamp: the endpoint stamps local time on ingestion. The receiving side is module code:
  `checkClientLogRequest` and `ingestClientLog` in the Node entry (Client log intake below), or
  `ingest_client_log` in `py/pylogger` for a Python service (decoded record, Origin, Host and
  body length in; the log line or a refusal code out). The endpoint route stays the service's own.
- `logError(error, { source?, componentStack?, data?, level?, target? })` records a caught error
  as `Name: message` with `error_name`, `stack` and `component_stack` in the data.
- `logBoundaryError(error, { componentStack?, digest? })` is for React `componentDidCatch(error,
  info)` and a root's `onCaughtError` and `onUncaughtError`; the record's component is
  `react-error-boundary`.
- `installWindowErrorHandlers(target = globalThis)` records `error` and `unhandledrejection`
  events, is idempotent per target, and returns the uninstall function.

A sink failure is reported on `console.error` as `[tslogger] sink[N] failed`. A browser sink must
not log after an `await`. Caller attribution reads one stack frame; pass `options.component` where
a minifier could move it. The browser graph imports no `node:` module and references no `process`.

## Secret redaction

`log` redacts the message once before any sink sees it: the file line, the delivered
`LogRecord.message` and the console echo. `formatCMTrace` and `logEarly` redact too.
Credential-shaped text becomes `[REDACTED]`: GitHub classic and fine-grained tokens, AWS
access key ids (including the vendor example key, an accepted false positive), Slack
tokens, PEM private keys (header and body), inline `Bearer` headers, and credentials in
URLs (`https://user:secret@host` keeps scheme and user; a single-field
`https://<20+ chars>@host` token is redacted, a short username is not), and key=value
credentials (`password`, `passwd`, `pwd`, `secret`, `token`, `api_key`, bare or quoted, keys
matched without case, the key kept). The patterns and
replacement text are those of `pylogger` (`py/pylogger/redaction.py`, the reference);
`redact` and `REDACTED` are exported for text returned to a caller. Shared cases in
`tests/redaction_cases.json` run in pylogger, tslogger, jslogger and shlogger with identical
expected output; the PowerShell Witness keeps its own copy of the shape cases without the
key=value cases. One known difference: JavaScript `\s` does not match the
Python-only separators U+001C to U+001F inside the `Bearer` and URL patterns.

`scrub(text)` and `REDACTED_VALUE` are ports of pylogger's: a lone surrogate becomes `?`, CR, LF and
the CMTrace terminator are escaped, a value holding any credential shape is replaced whole by
`[REDACTED: value matched a credential pattern]`, and the rest is bounded at 200 characters
(code points) with `...[truncated, N chars total]`.

## Client log intake (Node entry)

The receiving end of `createBeaconSink`, ported from pylogger `client_log.py`:

```ts
import { CLIENT_LOG_MAX_BODY_BYTES, checkClientLogRequest, ingestClientLog, initLog } from "@modules/tslogger";

initLog(clientLogPath, false, "client");                     // once, at startup
const early = checkClientLogRequest({
  origin: req.headers.origin, host: req.headers.host, contentLength: req.headers["content-length"], target: "client",
});
if (early) return reply(STATUS[early.code], early);
const raw = await readAtMost(req, CLIENT_LOG_MAX_BODY_BYTES + 1);
const refusal = raw.length > CLIENT_LOG_MAX_BODY_BYTES
  ? ingestClientLog(null, { origin, host, bodyLength: raw.length, target: "client", defaultComponent: "web" })
  : ingestClientLog(decoded(raw), { origin, host, bodyLength: raw.length, target: "client", defaultComponent: "web" });
```

Both return `null` or a frozen `{ code, reason }`. The rules, codes (`client_log_cross_origin`,
`client_log_invalid_length`, `client_log_too_large`, `client_log_invalid_record`,
`client_log_invalid_level`), bounds and line text are pylogger's; `tests/client_log_cases.json`
holds pylogger, tslogger and jslogger to them. A target neither opened, declared nor provided by
the delivery configuration throws here, unlike `log()`'s default fallback. snake_case aliases `check_client_log_request` and
`ingest_client_log` are exported. The full contract is in `py/pylogger/CONTRACT.md`, Client log intake.

## Verification and activation

`npm test` runs the strict build, compiles the TypeScript test files and runs the Node suites.
Tests cover rotation, archival, cleanup, registered delivery, cached identity, caller attribution,
lazy creation, stderr/stdout isolation, relay failures, async reentrancy, error recording, the
browser entry, the shared redaction cases and the shared client log cases in
`tests/client_log_cases.json`.

This is a library. Linked services load new JS only after their own reload/build
process. Source test evidence is PROVEN CORRECT, not downstream PROVEN RUNNING.
The sink also requires the canonical configuration/date foundations;
current sink tests alone do not clear that dependency.
