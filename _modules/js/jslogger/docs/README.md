# jslogger

CMTrace-format logger for plain JavaScript (CommonJS), the JavaScript member of the logger family
(`pylogger`, `tslogger`, `shlogger`, `DivergentCortex.Witness`).
`cortex-toolbox:logging-standards` owns the mandatory fleet contract. The
[logger technical contract](../../../docs/architecture/logger-contract.md)
records implementation APIs and gaps; this folder owns the JavaScript source.

## Use

Consume it through the project's single `_modules` link and one `@modules/*` alias onto
`_modules/js`:

```js
const { initLog, log } = require("@modules/jslogger"); // or a project-relative _modules/js/jslogger path
initLog("logs/srv.log");            // active file: logs/srv_YYYYMMDD.log
log("Sending file to indexer", "info");
```

Each function that logs calls `log()` itself so the caller and line come from the real call site.

## API

The following are current implementation observations, not alternative naming or
retention standards. Logger-added dates are required. The console scan line and
the CMTrace `file` field match pylogger. No consumer migration or full runtime
parity is claimed here.

- `initLog(path, enableConsole = false, targetName = "default", options = {})` (alias `init_log`):
  registers a target. `path` is a log name (`"srv.daemon"`: no separator, no `.log` suffix; the
  file goes into `LOGS` exported by the `project_paths.js` (`project_paths.cjs` in an ES module
  project) of the project that contains the
  calling file, or `options.start`) or a path template. The active file is dated and size-rotated at 500 KB
  (`_001`, `_002`), and an entry over the ceiling is truncated. Every closed log in the folder goes
  into `.archive/.log_archive_YYYY-MM-DD.zip` at init, after a rotation and after midnight.
  Console echo is opt-in.
  The log file takes info and above by default; verbose and debug are written only when
  `CMLOG_LEVEL` is `verbose` or `debug`, or `options.level` is `"info"`, `"verbose"` or
  `"debug"` (it beats `CMLOG_LEVEL`). Warning and error are never gated, an unrecognized
  `CMLOG_LEVEL` is ignored, and an invalid `options.level` throws
  `RangeError("Unknown file log level.")` before any file opens. The console is not gated by the
  file level; `options.consoleLevel` (`debug`, `verbose`, `info`, `success`, `warning`, `error`)
  filters it, and an unknown name throws `RangeError("Unknown console log level.")`.
- `declareTarget(name)` (alias `declare_target`): names a target a library logs to without opening
  a file; its records are dropped until a host opens it with `initLog(path, false, name)`.
- `closeLog(name?)` (alias `close_log`): releases one target, or every target.
- `log(message, level = "info", options)` (aliases `writeLog`, `write_log`): levels `info`,
  `success`, `warning`, `error`, `verbose`, `debug`. `options.target` picks a registered target,
  `options.component` and `options.context` override the CMTrace fields.
- `writeLogFinal` / `write_log_final`, `resolveLogPath`, `getActiveLogPath`, `getRecentLogs`.
- `logError(error, { target?, context? })` (alias `log_error`, `error-recording.js`): records a
  canonical `jserrors` report through `log()` as `Operation failed; report=<JSON>` at error
  severity, attributed to the caller, with every context value `[omitted]`. It loads `../jserrors`
  on first call and needs the selected target initialized.
- `cleanupLogs(logDir, maxAgeDays = 7, namePrefix)` from `cleanup.js`: archives top-level logs
  older than the age limit into the daily ZIP.
- `isTargetKnown(name)`: true only for a target opened by `initLog` or declared by `declareTarget`.
- `redact(text)` and `REDACTED` (`redaction.js`): the pylogger and tslogger credential patterns,
  key=value credentials included, checked by the shared `ts/tslogger/tests/redaction_cases.json`.
  `log` / `writeLog` redact every message before the file and the console.
- `scrub(text)` and `REDACTED_VALUE` (`sanitize.js`): pylogger's whole-value scrub, bounded at 200
  characters counted in code points.
- `checkClientLogRequest({ origin, host, contentLength, target, maxBodyBytes })` and
  `ingestClientLog(record, { origin, host, bodyLength, target, defaultComponent, maxBodyBytes })`
  (`client-log.js`, aliases `check_client_log_request`, `ingest_client_log`), the `CLIENT_LOG_*`
  codes and `CLIENT_LOG_MAX_BODY_BYTES` (180000): the receiving end of the tslogger beacon sink,
  with pylogger's rules, codes, bounds and line text. A target never opened or declared
  throws. Contract:
  `py/pylogger/CONTRACT.md`, Client log intake.

`index.js` exports all of the above; `logger.js` alone still exports only the logger. `browser.js`
is a separate browser script, not part of `index.js`: it exposes `globalThis.JsLogger` with
`initBrowserLog({ endpoint, context })`, `log(message, level)` and `buildRecord`; it posts
`{level, context, message}` (message cut to 1000 characters) with `navigator.sendBeacon` to
`/api/log` unless configured, and has no filesystem.

## Observed legacy default path

These fallback behaviors are implementation gaps, not permission to log before initialization or use an undeclared target. Consumers initialize the causal owner's canonical target under `cortex-toolbox:logging-standards`; Modules owns retiring the fallback.

With no `initLog` call, the default target writes to `CMLOG_PATH` when set. Otherwise no file
is written: the record is dropped and stderr names the calling file and line once. There is
no `cmlog` fallback file. `tests/logger.test.js` pins this.

## Tests

`npm test` runs `node --test tests/*.test.js`, every suite in `tests/`. `node tests/logger.test.js`
is the smoke test (dating, rotation, archival, caller detection and the console scan line).
`node --test tests/client-log.test.js tests/redaction.test.js` runs the shared client log and
redaction cases; the other suites cover archive, browser, error recording, file level, load order,
named logs, target registration and startup cleanup.
