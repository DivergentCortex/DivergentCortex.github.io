# jslogger Architecture

## Role

`jslogger` is the canonical JavaScript CMTrace logger and the JavaScript member
of the logger family. Fleet policy stays with `cortex-toolbox:logging-standards`;
the shared [logger technical contract](../../../docs/architecture/logger-contract.md)
records observed APIs and gaps.

## Components

- `logger.js`: target registry, caller attribution, CMTrace file writes, console
  opt-in, file level gate and message redaction; it calls `archive.js` for
  rotation and the closed-log sweep and `cleanup.js` for cleanup.
- `redaction.js`: `redact` and `REDACTED`, the pylogger and tslogger patterns,
  key=value credentials included.
- `sanitize.js`: `scrub`, `REDACTED_VALUE` and `boundText`, pylogger's
  whole-value scrub, bounded at 200 characters counted in code points.
- `cleanup.js`: age-based archival of `*.log` files in a supplied directory.
- `archive.js`: size-rotation numbering, the closed-log sweep and daily ZIP
  publication, used by `logger.js` and `cleanup.js`.
- `client-log.js`: client log intake, `checkClientLogRequest` and
  `ingestClientLog` (snake_case aliases too), the receiving end of the tslogger
  beacon sink. `index.js` exports it; a service's beacon endpoint calls it.
- `error-recording.js`: `logError` and `log_error`, canonical `jserrors` reports
  recorded through `log()` with context values omitted.
- `browser.js`: a standalone browser-safe `JsLogger` transport exposed as
  `globalThis.JsLogger`; it posts `{level, context, message}` (message cut to
  1000 characters) through `navigator.sendBeacon` to `/api/log` unless
  configured, and has no filesystem.
- `index.js`: CommonJS entry re-exporting the logger, redaction, scrub, client
  log intake and error recording; `logger.js` alone exports only the logger.
- `tests/`: logging, archive, browser, client log, redaction, error recording,
  file level, load order, named logs, target registration and startup cleanup
  regressions.

## Behavior

`initLog(path, enableConsole, targetName)` registers a target. The active file is
`<base>_YYYYMMDD.log`; before a record would take it past 500 KB it is closed as
a `_NNN` file, and an entry over the ceiling is truncated. Every closed log in the
folder goes into `.archive/.log_archive_YYYY-MM-DD.zip` at `initLog`, after a
rotation and after midnight. A source is removed only after the ZIP reads back.
`log(message, level, options)` writes one CMTrace record and, when enabled, one
console scan line. Callers pass `options.target`, `options.component` and
`options.context`; component and source are otherwise derived from the real call
site. Every message is redacted before the file and console output.

Client log intake (`client-log.js`) applies the same rules and line text as
pylogger: `checkClientLogRequest` checks same-origin, then the plain-decimal
Content-Length, then the size limit `CLIENT_LOG_MAX_BODY_BYTES` (180000) before
the body is read; `ingestClientLog` checks same-origin, size, JSON object and
known level, and writes the record through `writeLog`. A target never opened or
declared throws instead of taking the default-target fallback. The shared cases
in `ts/tslogger/tests/client_log_cases.json` drive `tests/client-log.test.js`
here and the pylogger and tslogger suites.

With no `initLog`, the default target uses `CMLOG_PATH` when set. Otherwise it
writes no file and names the caller once on stderr; there is no fallback file.

## Boundaries and Gaps

`logger.js`, `archive.js` and `cleanup.js` load the sibling families `jsdates`
(`../jsdates/dates`) and `jspaths` (`../jspaths/paths`, and
`../jspaths/load-project-paths` for a named log), so those folders must sit
beside `jslogger` under one whole-repository link or install. `adm-zip` is loaded
by `archive.js` at first use; without it records are still written and each
failed publication is reported in the log. `error-recording.js` loads
`../jserrors` on the first `logError` call. `browser.js` loads nothing.

## Activation

This is a source library. A consuming process loads the new code only after its
own reload or build step; source tests do not prove downstream uptake.
