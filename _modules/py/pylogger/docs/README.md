# pylogger

Canonical CMTrace-compatible multi-target logger for Python fleet services.

## Loading Contract

The project's base-directory `_modules` is one symlink to the entire
`~/projects/modules` repository. The launcher places `_modules/py` on
`PYTHONPATH`. Each entry point bootstraps once, then imports families:

```python
from pypaths import add_module_path
add_module_path()

from pylogger import init_log, log, close_log, cleanup_logs, create_handler
```

## Consumer API

### Basic Logging

```python
init_log("logs/myapp.log")
log("Service initialized", "info")
log("Cache miss detected", "warning")
log("Database connection failed", "error")
close_log()
```

### Built-in Secret Redaction

Every message is scrubbed before it is written, to files and console alike, with no
caller opt-in and no wrapper. Credential-shaped text is
replaced by `[REDACTED]`: classic and fine-grained GitHub tokens, AWS access key ids
(including the vendor example key, an accepted false positive), Slack tokens, PEM private
keys (header and body), inline `Bearer` headers, credentials in URLs
(`https://user:secret@host` keeps scheme and user; a single-field `https://<20+ chars>@host`
token is redacted, a short username is not), and credentials assigned as a key=value pair
(`password`, `passwd`, `pwd`, `secret`, `token` and `api_key`, quoted or bare, with an
unterminated quote still masked; the key stays, so a libpq conninfo error reads
`password=[REDACTED]`, and a shell line recording `pwd=/path` loses the path because
`pwd` is treated as a credential key). The patterns and
replacement text live in `pylogger/redaction.py`.
`from pylogger import redact, REDACTED` exposes the same function for text that is returned
to a caller rather than logged (a tool response, a git stderr). `redact` is idempotent.
This is pattern based: a secret with no recognizable shape is not caught, so credentials are
still never passed to `log()` on purpose. tslogger, jslogger, shlogger and the PowerShell
Witness mirror the shape-based patterns and replacement text. The key=value assignment form is
redacted by pylogger, tslogger, jslogger and shlogger; the PowerShell Witness does not redact
it yet.

### Log-argument helpers: scrub, sanitize, fields

For values a caller is about to put in a message: `scrub(text)` replaces the WHOLE value with
`REDACTED_VALUE` (`[REDACTED: value matched a credential pattern]`) when any credential shape
is present, after replacing a lone surrogate with `?` and escaping CR, LF and the CMTrace
terminator `]LOG]!>`; it truncates past 200 characters with `...[truncated, N chars total]`.
`sanitize(values)` returns a copy with secret-named keys (substring match, case-insensitive:
token, secret, password, passwd, authorization, api_key, apikey, credential) set to
`[REDACTED]`, string values scrubbed, nested mappings walked to depth 3 (deeper:
`[dict with N keys]`), sequences summarized as `[N items]` and other objects as `<TypeName>`.
`fields(values)` renders the sanitized pairs as `key=value ...` for the caller's own `log()`
call, so the true caller stays attributed. Use `redact` instead of `scrub` to keep the rest
of a long body.

### Browser Log Ingestion: ingest_client_log

The receiving end for `createBeaconSink` in `ts/tslogger`: a web service's log endpoint decodes
the posted JSON and hands it to one framework-free function. The route, the JSON decoding and the
HTTP status stay the service's; every rule about whether a record may reach a log file is here.

```python
from pylogger import (
    CLIENT_LOG_CROSS_ORIGIN, CLIENT_LOG_INVALID_LENGTH, CLIENT_LOG_INVALID_LEVEL,
    CLIENT_LOG_INVALID_RECORD, CLIENT_LOG_MAX_BODY_BYTES, CLIENT_LOG_TOO_LARGE,
    check_client_log_request, init_log, ingest_client_log,
)

init_log("flightdeck.client", target_name="client")      # once, at startup

refusal = ingest_client_log(
    record,                              # the decoded JSON body, whatever it decoded to
    origin=headers.get("origin"), host=headers.get("host"), body_length=len(raw_body),
    target="client", default_component="flight-deck",
)
if refusal is not None:                  # refusal.code selects the status, refusal.reason the message
    return respond(STATUS[refusal.code], refusal.code, refusal.reason)
return respond(202)
```

`ingest_client_log(record: object, *, origin: str | None, host: str | None, body_length: int,
target: str, default_component: str, max_body_bytes: int = 180000) -> ClientLogRefusal | None`
returns `None` when the record was handed to the target, else a frozen `ClientLogRefusal(code,
reason)`. The rules run in this order and the first failure wins:

| Code | Rule | Suggested status |
| --- | --- | --- |
| `client_log_cross_origin` | No `Origin` passes (a non-browser client). A present `Origin` must be exactly `scheme://authority`, the only form a browser sends, with a printable-ASCII authority holding no path, query, fragment or userinfo, and the authority must equal the `Host` header (spaces and tabs trimmed) without regard to ASCII case. `Origin: null`, any other Origin shape, a missing or empty `Host`, or a non-ASCII `Host` is refused. | 403 |
| `client_log_too_large` | `body_length` above `max_body_bytes` (`CLIENT_LOG_MAX_BODY_BYTES`, 180000: the beacon sink sends at most 60000 UTF-16 code units, at most 180000 UTF-8 bytes). | 413 |
| `client_log_invalid_record` | The decoded body is not a JSON object. | 400 |
| `client_log_invalid_level` | `level` is not exactly one of `info`, `success`, `warning`, `error`, `verbose`, `debug`. | 400 |

A body that is not JSON never reaches the function: the caller refuses it with its own code, usually
400. The constants are exported so the caller's status table keys on them.

An accepted record is written at its level to `target` as `client log record context="..." source="...":line
client_target="..." message="..." data={...}`. Each quoted field is a JSON string literal with every
character outside printable ASCII escaped, so a value cannot run into the next field and tslogger and
jslogger write the same text; a non-string field value renders as compact JSON, a falsy one as empty,
a whole-number `line` rides bare and data is compact JSON. Message and data are redacted before they are bounded
(1000 and 4000 characters, with a `...[truncated, N chars total]` marker), so a secret cut by the
bound is still redacted; CR, LF and the CMTrace terminator are escaped so a value cannot end or forge
a record; context, source, line and client target go through `scrub`. The CMTrace component is the
client's `component`, reduced to letters, digits, dot, underscore and hyphen (at most 64 characters),
because the field is written inside a quoted attribute; an empty or missing one becomes
`default_component`. Data is redacted by value shape, not by key name: `sanitize` would cut a stack
trace to 200 characters. The line carries the server's local time from `log()` at the moment of
ingestion, through pydates; a timestamp field in the record is not read, because a client clock is
not trusted. The file's level gate still applies, so an accepted `verbose` or `debug` record is
dropped unless `CMLOG_LEVEL` enables those levels.

A refusal is logged on `target` at warning with its code, the scrubbed `Origin` and the body length,
never the record's content. `target` must be initialized or declared first; an unknown target raises
`RuntimeError` from `log()`. The endpoint changes no application state and takes no credential, so
the service decides whether a beacon (which cannot carry its session or CSRF header) is allowed to
reach it at all.

#### Refusing before the body is read: check_client_log_request

```python
refusal = check_client_log_request(
    origin=headers.get("origin"), host=headers.get("host"),
    content_length=headers.get("content-length"), target="client",
)
if refusal is not None:
    return respond(STATUS[refusal.code], refusal.code, refusal.reason)
raw = read_at_most(CLIENT_LOG_MAX_BODY_BYTES + 1)
if len(raw) > CLIENT_LOG_MAX_BODY_BYTES:      # a chunked body that ran past the limit
    refusal = ingest_client_log(None, origin=..., host=..., body_length=len(raw), target="client",
                                default_component="flight-deck")
```

`check_client_log_request(*, origin, host, content_length, target, max_body_bytes=180000)` applies
the same-origin rule, then `client_log_invalid_length` (a present `Content-Length` that is not a plain
ASCII decimal byte count after trimming spaces and tabs; suggested status 400), then the size rule,
to the raw headers, and logs a refusal in the same line shape with the raw header as a quoted
`body_length`. `None` means read the body. A request without `Content-Length` passes; the caller reads
at most the limit plus one byte, and when the stream runs past the limit it passes `record=None` with
the bytes read to `ingest_client_log`, whose size rule refuses it before the record rule.

tslogger (`checkClientLogRequest`, `ingestClientLog`) and jslogger expose the same two functions;
`ts/tslogger/tests/client_log_cases.json` holds all three to the same codes and line text.

### Multi-Target Subsystem Logging

A service managing independent subsystems (e.g. MCP servers separating audit, process, and error logs) registers named targets:

```python
init_log("logs/subsystem-proc.log", target_name="proc")
init_log("logs/subsystem-audit.log", target_name="audit")

log("Spawned worker pid 1024", "info", target="proc")
log("Token issued to user", "info", target="audit")
```

Target resolution is strict. Calling `log()` with a target that was neither initialized nor declared raises `RuntimeError` rather than silently routing records to an unintended file. A declared target that no host has initialized drops its records by design, as described below.

### Library Targets (declare_target)

A library module that imports into many hosts (services, hooks, scripts, tests) cannot open its own
log file at import: opening belongs to the host's startup path. It declares the target instead:

```python
from pylogger import declare_target, log

declare_target("identity")           # records the name only; opens nothing
log("roster loaded", "info", target="identity")
```

Until a host calls `init_log(path, target_name="identity")`, those records are dropped. After it
does, they are written. A target that was neither declared nor initialized still raises
`RuntimeError`, so a typo is still caught. `declare_target` rejects a blank or non-string name
with `TypeError`.

This is the same contract as a stdlib library's `NullHandler`: a library declares and logs, the host
decides where records go. A host that forgets `init_log` for a declared target loses that library's
records silently, with no error and no fallback file, so every service entry point must open the
library targets it imports at startup. Records dropped before `init_log` are not buffered or replayed.

## Standard-Library Logging Bridge

`create_handler(path: str) -> logging.Handler` returns a caller-owned file handler.
It uses the same dated files, startup archival, 500 KB ceiling and shared-process
rotation lock as `init_log`, without registering a target, changing logger levels
or attaching itself to any logger. It creates the parent directory if needed.

```python
import logging
from pylogger import create_handler

logger = logging.getLogger("service")
handler = create_handler("logs/service.log")
logger.addHandler(handler)
try:
    logger.warning("Retry exhausted")
finally:
    logger.removeHandler(handler)
    handler.close()
```

Use `logging.getLogger()` to attach to the root logger instead. The caller owns
levels, filters, propagation and attachment; avoid attaching the same handler to
both a logger and its propagating ancestor. `close_log()` only closes registered
targets, not caller-owned bridge handlers. Factory filesystem failures propagate;
emit failures use stdlib `Handler.handleError`, as with registered pylogger output.

Stdlib message arguments are interpolated; CRITICAL maps to CMTrace error type 3.
Exception and stack diagnostics are included, with carriage returns and newlines
escaped as literal `\r` and `\n` to keep each entry on one physical line.
The full diagnostic message shares the 500 KB truncation budget. Caller metadata
and the original LogRecord remain unchanged. No console handler is added.

This is an upstream source API. Existing consumers keep their loaded code until
their owning service reloads or restarts; no downstream migration is part of this
bridge release.

## Safe Error Recording

`log_error(error: Exception, *, target: str = "default", context: Mapping[str, object] | None = None) -> None`
records a canonical pyerrors diagnostic through the existing named target.
Initialize that target first. The caller remains the CMTrace source/component.
The message is `Operation failed; report=<JSON>` at error severity. JSON includes
canonical code, exception_type, outer traceback frames and context keys; every
context value is `[omitted]`. Keys and source filenames/symbols must be non-secret
metadata. Exception strings, args, notes, cause values, source lines and locals
are not formatted. No application exception handler or retry is installed.

```python
from pylogger import log_error

def run_operation() -> bool:
    try:
        perform_operation()
        return True
    except Exception as error:
        log_error(error, context={"operation": "perform_operation"})
        return False
```

This boundary owns the failure and does not re-raise. If the frame must
propagate to an outer boundary instead, do not log here as well: let that
single owning boundary call `log_error` once. Logging and re-raising records
the same failure twice.

`pyerrors` is imported only when this API is called. Its classification/public
serialization works without logger initialization. Existing `log` and the stdlib
bridge remain trusted-text APIs, not secret sanitizers. See the
[error-family contract](../../pyerrors/docs/README.md).

## API Reference

### init_log(path: str, console: bool = False, target_name: str = "default", *, console_level: str | None = None) -> None

Initializes a rotating file handler for `target_name`.
- `path`: Base path template (e.g., `logs/myapp.log`). Appends current date to open `logs/myapp_YYYYMMDD.log`.
- `console`: When `True`, echoes log entries to stderr using canonical scan line formatting. Defaults to `False`.
- `console_level`: Console-only threshold: debug, verbose, info, success, warning or error, case-insensitive. `None` preserves the previous unfiltered console behavior. For example, `console=True, console_level="WARNING"` shows warnings and errors while the file still receives every level. Unknown names raise `ValueError("Unknown console log level.")` before any target or file changes, even when console output is disabled.
- `target_name`: Distinct registry key for multi-target logging. Calling `init_log` again with the same target name safely releases prior handlers before opening the new target.
- Publishes every closed log in the folder, from an earlier day or size-rotated, into `logs/.archive/.log_archive_YYYY-MM-DD.zip` by its filename day, and moves logs found in `logs/.archives/` day folders into the same ZIPs. The same sweep runs after a rotation and after midnight. Today's active files stay.
- A failed publication keeps the files, writes a warning record to the log and is tried again after 60 seconds; it does not stop initialization.

### close_log(target_name: str | None = None) -> None

Flushes and releases file handlers.
- If `target_name` is `None`, closes all registered targets.
- If `target_name` is specified, closes only that target and removes it from the active registry.

### log(message: str, level: str = "info", *, target: str = "default", component: str | None = None, context: str | None = None, depth: int = 0) -> None

Writes a formatted entry to the active file for `target`.
- `level`: Severity level: `debug` (5), `verbose` (4), `info` (1), `success` (1), `warning` (2), `error` (3). Default is `info`.
- `target`: Target name passed to `init_log`. Defaults to `"default"`.
- `component`: Overrides the auto-derived component field (defaults to calling function name).
- `context`: Overrides the auto-derived context field (defaults to OS user).
- `depth`: Legacy frame offset with no internal use (`log_error` uses a private helper). Project code calls `log()` directly and does not pass it; the parameter is removed once the remaining callers move.

### cleanup_logs(log_dir: str, max_age_days: int = 7, name_prefix: str | None = None) -> int

Scans `log_dir` for `*.log` files (or `<name_prefix>*.log` if provided) older than `max_age_days`.
- Compresses expired logs into `<log_dir>/.archive/.log_archive_YYYY-MM-DD.zip`. Dated logs use their filename day; undated logs use their local modification day.
- Safely removes the live copies from `log_dir` upon successful archival.
- Returns the total count of archived files.

## Output Formatting

### File Format (CMTrace)

Emits standard CMTrace single-line entries compatible with CMTrace and System Center log viewers:

```
<![LOG[message]LOG]!><time="HH:mm:ss.fff" date="MM-DD-YYYY" component="func" context="user" type="1" thread="PID" file="script.py:line">
```

### Console Scan Line

When `console=True`, emits colored ANSI lines in the canonical scan format:

```
[timestamp]::[component]::[message]::[source]
```

### File Rotation and Ceilings

- Date rotation: Rollover occurs automatically on the first log write after midnight, opening `logs/myapp_YYYYMMDD.log`.
- Size rotation: Active log files have a hard ceiling of 500 KB (512,000 bytes). When a formatted record would exceed this limit, the active file is closed as `logs/myapp_YYYYMMDD_001.log` (incrementing sequence), a new active file is created and the closed file goes into the day's ZIP.
- Oversized record handling: A single log entry exceeding 500 KB is truncated with an explicit `[truncated: entry exceeds 500 KB]` marker at a UTF-8 character boundary. Metadata that cannot fit even after message truncation goes to the logging error handler instead of exceeding the ceiling.

### Shared Multi-Process Logs

Updated writers using the same template coordinate through a persistent sidecar, such as `logs/myapp.log.lock`. An OS lock covers date selection, size checking, sequence allocation, rename and append. Each append opens and closes the current path inside that lock, so another process cannot keep writing to a rotated inode. Sequence numbers continue beyond `999` without overwriting prior slots.

The lock is advisory on POSIX. Every writer must use the updated implementation and the same template on a filesystem that supports the platform lock. Do not remove the sidecar while writers are running, including during log-directory cleanup. Windows uses a first-byte lock with the standard library's bounded acquisition retries. Acquisition or I/O failures use the existing logging error handler; a failed record is not automatically retried.

Already-running consumers must reload or restart through their owning service before they use this implementation. Source tests do not prove downstream runtime uptake.

From the repository's `py/` directory, run `pytest -q -o pythonpath=. pylogger/tests`. The suite includes independently initialized spawn-process writers, exact record retention, every active/rotated file ceiling and immutable rotated contents. Linux execution is verified; the Windows API contract is mocked, not natively executed.

## Release History

Source changes are recorded in the [repository changelog](../../../docs/CHANGELOG.md) and the [module changelog](CHANGELOG.md); the two histories are not version mirrors.

`pylogger` is distributed as a source folder without a native package manifest. These changelog identifiers describe source changes; they do not identify the code already loaded by a downstream process.

The controlling history of the safe error-recording API documented above
is the [module changelog](CHANGELOG.md), with Axon-allocated identifiers
from the repository changelog. There is no native manifest to synchronize or parse. Consumers
adopting `log_error` also require the canonical pyerrors family through their
whole-repository link. Their owners control adoption and process reloads.

## Cross-Language Parity

`pylogger` defines canonical logging behaviors for the fleet:
- `ts/tslogger` and `js/jslogger` implement the CMTrace file format and target options; their console output differs as documented in the logger contract.
- `sh/shlogger` implements shell logging with the same CMTrace file format. The logger contract lists where each language's rotation and archive behavior differs.
- `ps/DivergentCortex.Witness` is the native PowerShell reference implementation (`Initialize-Log`, `Write-Log`, `Write-LogFinal`).
