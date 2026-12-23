# Shared Logger Technical Contract

## Authority and scope

Fleet logging policy is owned by `cortex-toolbox:logging-standards`, including
its `references/logging_standards.md` and `observability_standards.md`.
This document describes the shared implementation surface and observed gaps.
It is not a second source for naming, grouping, severity or retention policy.
The approved standard applies even where an implementation still differs.

Modules owns implementation and tests for pylogger, tslogger, jslogger,
shlogger and DivergentCortex.Witness. Consumers own their target registration,
operation records and runtime activation. Service migrations are separate work.

## Purpose and metadata

The shared logger initializes targets and writes persistent operational records.
It supplies deterministic formatting, available caller/source attribution,
local timestamp, severity, process/thread and user context, and optional console
echo. Source file and line, script and function identity, host and component
metadata are captured where supported; limitations are documented rather than
fabricated. Final/session-end helpers are language-specific.

PowerShell Witness exposes Initialize-Log, Write-Log and Write-LogFinal.
Its technical behavior includes layered path resolution, session banners,
cleanup sentinel handling and caller/line metadata. These APIs do not exempt
it from the fleet's naming and archive requirements.

## Host initialization and library targets

A reusable library does not open a production file at import. Python's
`declare_target(name)` records a target without initializing it. Library
records for that declared target are dropped until the host calls
`init_log(path, target_name=name)`. Every host must initialize each library
target it uses. A missing host initialization is an observability defect.
An undeclared, uninitialized target raises, exposing target-name typos.

TypeScript and JavaScript `declareTarget(name)` (alias `declare_target`) have the same
declare-and-drop behavior: records for a declared target are dropped until the host calls
`initLog(path, false, name)`. An undeclared, unopened name falls back to the default target
instead of raising as Python does. That divergence from the rule above is known and open.
`close_log` (Python) and `closeLog` (TypeScript, JavaScript) release one target or all of them.

Shell has the Python behavior: `declare_target name` records a target, `log message level name`
drops a declared, unopened target's records and returns 1 with a diagnostic for an undeclared one,
and `close_log [name]` releases one target or all of them.

TypeScript has a browser-safe entry in the same family (`@modules/tslogger`, selected by the
`"browser"` export condition in a bundler, or `@modules/tslogger/browser`, the form a typed
frontend uses because TypeScript resolves the bare name to the Node declarations). It carries the same `log` call and
levels, delivers records to registered sinks (a beacon sink posts them to an endpoint that stamps
local time on ingestion), redacts message and data, and has no file, rotation or cleanup concept.
A frontend logs through it; a project-local browser logger is a defect.

## Client log intake

The receiving end of the beacon sink is module code in three families: Python
`check_client_log_request` and `ingest_client_log`, and TypeScript (Node entry) and JavaScript
`checkClientLogRequest` and `ingestClientLog` (snake_case aliases exported too). A service's endpoint
owns the route, the JSON decoding and the HTTP status, and calls them; a project-local intake is a
defect.

- **Before the body is read**, the pre-read check takes the raw Origin, Host and Content-Length
  headers. It applies the same-origin rule, then requires a present Content-Length to be a plain
  ASCII decimal byte count (spaces and tabs trimmed), then the size limit `CLIENT_LOG_MAX_BODY_BYTES`
  (180000). A request without Content-Length passes. The caller then reads at most the limit plus
  one byte, and when the stream runs past the limit, ingests `null` with the bytes read, which is
  refused on size.
- **Ingestion rules**, first failure wins: same-origin, size, JSON object, known level.
- **Refusal codes**: `client_log_cross_origin`, `client_log_invalid_length` (pre-read only),
  `client_log_too_large`, `client_log_invalid_record` and `client_log_invalid_level`.
- **Same-origin rule**: an absent or empty Origin passes. A present Origin must be exactly
  `scheme://authority` with a printable-ASCII authority holding no `/ ? # @`, equal to the Host
  header (spaces and tabs trimmed) without regard to ASCII case. A non-ASCII Host is refused.
  The comparison uses the Origin authority only; the check receives no request scheme, so
  scheme equality is not tested.
- **Line text**: identical in all three families.
  - The accepted line is `client log record context="..." source="...":LINE client_target="..."
    message="..." [data={...}]`, written at the record's level with the client's component reduced
    to `[A-Za-z0-9._-]` (64 characters, else the caller's default).
  - The refusal line is `client log record refused code=... reason=... origin="..."
    body_length=...` at warning; it never carries record content.
  - Quoted fields are JSON string literals with everything outside printable ASCII escaped.
  - Short fields pass through `scrub`; message and data are redacted before they are bounded
    (1000 and 4000 characters).
  - Lengths count characters (code points) in every language.
- **Unknown target**: a target that is not opened, declared or (in TypeScript) provided by the
  delivery configuration raises or throws in every family. The default-target fallback does not
  apply to intake.
- **Shared cases**: `ts/tslogger/tests/client_log_cases.json` drives
  `py/pylogger/tests/test_client_log_parity.py`, `ts/tslogger/tests/client-log.test.mjs` and
  `js/jslogger/tests/client-log.test.js`.
- **Known divergence**: JSON numbers render in each runtime's own form, so floats such as `1.0`,
  integers past 2^53 and object keys that look like integers can differ. The cases avoid them.

PowerShell Witness and shlogger have no receiving side. Intake runs inside the HTTP service that
receives the beacon, and the fleet's beacon endpoints are Python and Node services; a PowerShell
or shell process does not receive browser records. An endpoint in either runtime would be built
from these rules and the shared cases before it ships.

jslogger `writeLog` redacts every message before the file and the console, as pylogger `log()`
and tslogger `log()` do, using the same patterns as the shared redaction cases.

Python `init_log(..., console=True, console_level="WARNING")` and TypeScript and JavaScript
`initLog(path, true, target, { consoleLevel: "warning" })` filter the console only; file output
is unchanged, and leaving the option unset echoes every record. Accepted names are debug,
verbose, info, success, warning and error, case-insensitively. Unknown names raise a fixed
"Unknown console log level." error (`ValueError` in Python, `RangeError` in TypeScript and
JavaScript) before target or file changes. Shell takes the console level as the sixth `init_log`
argument and returns 1 with the same message.

## API inventory

- Initialization registers an undated base path and optional named target.
  TypeScript uses `initLog(path, enableConsole=false, targetName="default", options={})`
  and JavaScript the same; Shell uses
  `init_log name_or_path [console] [level] [start_path] [target] [console_level]`.
- A write accepts message, severity and supported target options:
  TypeScript `log(message, level, options)`; Python
  `log(message, level="info", *, target=..., component=..., context=...)`; Shell
  `log message [level] [target]`.
- Target selects a registered destination. Component/context overrides affect
  CMTrace metadata; they are not substitutes for sanitized message context.
- Some implementations expose stack-depth control. It is an implementation
  capability, not authorization for a project-local logging wrapper.
- Cleanup uses `cleanupLogs` or `cleanup_logs` with directory, retention age
  and optional prefix; inspect each language's exports before use.
- Finalization and recent-log readers are language-specific. JavaScript exports
  writeLogFinal, getActiveLogPath and getRecentLogs as well as snake_case aliases.

Calls go directly to the canonical module through the consumer's module bridge.
Import and bootstrap mechanics are in `language-consumption-rules.md`.
The logging skill owns the three-part operation pattern and target inventory.

## File level gate and name-only init

The file gate and the console threshold are independent. The file gate decides what reaches the
log file; the console only echoes when a caller opts in.

The file takes info and above by default. Verbose and debug are written only when switched on.
Warning and error are never gated, so a refusal or failure always reaches the file.

| Language | Switch | Per-target override | Invalid explicit level |
|---|---|---|---|
| Python | `CMLOG_LEVEL` | `init_log(..., level=...)`, `create_handler(path, level=...)` | `ValueError("Unknown file log level.")` before any file opens |
| TypeScript | `CMLOG_LEVEL` | `initLog(path, console, target, { level })` | `RangeError("Unknown file log level.")` before any file opens |
| JavaScript | `CMLOG_LEVEL` | `initLog(path, console, target, { level })` | `RangeError("Unknown file log level.")` before any file opens |
| Shell | `CMLOG_LEVEL` | `init_log name_or_path console level` | `init_log` returns 1 with one `shlogger:` stderr line before any file opens |
| PowerShell | `$Global:VerboseLogfile`, `$Global:DebugLogfile` | the same two switches | not applicable |

Rules shared by Python, TypeScript, JavaScript and Shell:

- `CMLOG_LEVEL` accepts `debug`, `verbose` and `info`, case-insensitively, with surrounding
  whitespace ignored. The default is `info`.
- An explicit per-target level beats `CMLOG_LEVEL`. It must be one of the same three names;
  `warning`, `error`, `success`, an empty string and a non-string are refused, because a level
  above info would gate warnings and errors out of the file.
- An unrecognized `CMLOG_LEVEL` is ignored and the default applies, for the same reason.
- The threshold is fixed when the target is opened. A target never opened takes it from
  `CMLOG_LEVEL` on its first write.
- Console echo and the TypeScript delivery relay are not gated by the file level.
- CMTrace format, the 500 KB ceiling, archives and rotation are unchanged by the gate.

PowerShell Witness gates Verbose and Debug through per-surface switches (default off, set in
the module loader and overridable through the `$Global:` variables or the native verbose and
debug preferences). It does not read `CMLOG_LEVEL`, has no explicit per-target level, and
Initialize-Log still banners the session regardless of the gate.

### Name-only init

Python `init_log(name)`, TypeScript and JavaScript `initLog(name)` and Shell `init_log <name>`
take a lowercase dotted target name (`connexon.server`) and resolve the project's logs folder
themselves. An argument is a name when it is not empty, contains no path separator and does not
end in `.log` (Shell is stricter on POSIX: it also excludes backslash separators everywhere as
well as `.` and `..`); anything else is the path form. The logs folder is `LOGS` from the calling
project's path script, resolved from the calling file or from the optional `start` when given:

| Language | Path script | Loader |
|---|---|---|
| Python | `project_paths.py` | `pypaths.load_project_paths` |
| TypeScript | `project_paths.ts`, exports `LOGS` | `tspaths` `loadProjectPathsSync` (needs a Node that requires TypeScript files) |
| JavaScript | `project_paths.js` (`project_paths.cjs` in an ES module project), exports `LOGS` | `jspaths` `load-project-paths.js` |
| Shell | `project_paths.sh` | `shpaths` `load_project_paths` in an isolated subshell |

A name with no calling file, or a path script with no `LOGS`, fails: `ValueError` in Python,
`Error` in TypeScript and JavaScript, a `shlogger:` stderr diagnostic and exit status 1 in Shell.
The path form keeps working so callers can move one at a time. `shpaths` `get_project_root` uses
nearest-marker discovery rather than registry-first weighted scoring; `paths-contract.md` tracks
registry parity. PowerShell `Initialize-Log -LogFilePath` takes a full path with the dated suffix
built by the caller.

## File format and console observations

CMTrace file shape:

```text
<![LOG[MSG]LOG]!><time="HH:mm:ss.fff" date="MM-dd-yyyy" component="COMP" context="USER" type="N" thread="PID" file="SRC:LINE">
```

The logging skill defines severity mapping and local-time policy. The file
record and optional human scan line are different outputs.

## Files, rotation and archive

The logger owns the whole lifecycle; a consumer names a target and writes records.

- The active file is `<name>_YYYYMMDD.log`, dated local time. No record takes it past
  512,000 bytes: the file is first closed as `<name>_YYYYMMDD_NNN.log`, and a record
  larger than the ceiling is truncated with ` [truncated: entry exceeds 500 KB]`.
- A record is one physical line; carriage returns and newlines are written as `\r` and `\n`.
- A closed log is one dated before today or one carrying a rotation number. Every closed
  log in the folder, whoever wrote it, is published into
  `<logs>/.archive/.log_archive_YYYY-MM-DD.zip`, one ZIP per log day: at target
  initialization, after a rotation and on the first write after midnight.
- A source is removed only after the published ZIP reads back with the same bytes. A
  member name already holding different bytes gets a SHA-256 suffix.
- Writers of one ZIP take the lock directory `<zip>.lock`; a lock older than ten minutes
  is broken.
- A failed publication keeps every file, writes a warning record to the log and is tried
  again after 60 seconds.
- Logs found in `<logs>/.archives/` day folders move into the same ZIPs.
- `cleanup_logs` archives top-level logs older than its age limit; it does not delete them.
- ZIP retention is not decided: nothing deletes an archive ZIP.

pylogger, tslogger, jslogger and shlogger implement this section.

## Console and redaction observations

- pylogger, tslogger, jslogger and shlogger echo the same console scan line,
  `[HH:MM:SS.fff]::[component]::[message]::[file:line]`, colored whole by
  severity, only when console echo is enabled. The CMTrace `file` field is the
  same `file:line` in all four.
- Safe exception recording is `pylogger.log_error` in Python (pyerrors report),
  `logError` in TypeScript (tslogger, tserrors report) and JavaScript (jslogger,
  jserrors report), and `log_error VALUE [TARGET] [KEY...]` in Shell through
  `shlogger/index.sh` (sherrors report). Each writes `Operation failed; report=<JSON>`
  with the error code, exception type, frames and context field names at error
  severity, attributes the record to the caller, and omits every exception and
  context value.
- The Python, TypeScript, JavaScript and Shell loggers redact GitHub, AWS and Slack
  token shapes, PEM keys, bearer headers, URL credentials and key=value credential
  assignments (password, passwd, pwd, secret, token, api_key) from every message; the
  PowerShell Witness applies the same shape patterns without the key=value form.
  Redaction is pattern based and not a general secret scrubber: a secret with no
  recognizable shape passes through.
- Shell redaction starts GNU `sed` only for a message holding a credential trigger
  (URL scheme, token prefix, private-key header, `Bearer` or `=`), and includes the
  bounded private-key branch only when the message holds a private key header; a
  private-key-header message still takes about 0.8 s per call.

Structured diagnostics are allowed only through an explicitly safe formatter;
neither arbitrary JSON nor raw exception strings become safe by being logged.
Follow `secrets-standards` and the error technical contract.

## Implementation gaps and acceptance

Outside client log intake, TypeScript and JavaScript route an unknown
target to the default target where Python raises.

The module implementation task must prove size rotation, first-write rollover,
stale startup sweep, original-day ZIPs, concurrent writers, collision
suffixes and failure preservation using isolated fixtures. Verify actual write paths, not merely the existence of an archive
helper. Test all five language families before project migrations.

A failed archive publication or changed source retains the affected original
and records failure at the owning boundary. A successful attempt is not proof
of durable publication; verify the published content before retiring its source.
Do not migrate or delete historical live archives as part of verification.

Canonical source changes are authored here and tested here. A downstream
packaged copy is a distribution artifact. Module tests prove source behavior;
each consuming process still needs explicit activation and observed uptake.
Historical source/contract versions remain recoverable through Axon archives
and changelogs; they do not override the authoritative logging skill.
