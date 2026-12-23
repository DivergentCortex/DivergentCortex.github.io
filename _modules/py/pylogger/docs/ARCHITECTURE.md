# pylogger Architecture

## Architectural Purpose

`pylogger` provides CMTrace-compatible logging across Python fleet runtimes, using the canonical dates and paths families. It is engineered to operate safely in automated CLI pipelines, background daemons, MCP servers, and Claude Code hook environments.

## Component Boundaries

1. Handler Architecture:
   - `_RotatingCMTraceHandler`: Extends `logging.Handler`. Manages atomic rotation for date changes and 500 KB size bounds.
   - `_CMTraceFileFormatter`: Generates machine-parseable CMTrace XML fragments.
   - `_CMTraceConsoleFormatter`: Formats console output for human scanning without interfering with file logs.

2. Caller-Owned Standard-Library Bridge:
   - `create_handler(path)` returns the same canonical rotating handler used by `init_log`, without attaching it or changing the target registry. The caller owns attachment, levels, filters, propagation and removal. `close_log` only closes registered targets.
   - Both formatters render interpolated messages, exceptions and stack diagnostics from a copy of the caller's LogRecord. Physical message line breaks are escaped, CRITICAL uses CMTrace error type 3, and the full diagnostic message shares the 512,000-byte file ceiling.
   - Factory filesystem failures propagate to the caller. Emit failures reach stdlib `Handler.handleError`. See the [bridge API and attachment example](README.md#standard-library-logging-bridge).

3. Registry and Multi-Targeting:
   - The module maintains `_loggers: dict[str, logging.Logger]`, isolating independent target loggers by name.
   - Registered target loggers do not propagate to the Python root logger (`propagate = False`), preventing global logger collisions. Bridge callers retain their own propagation settings.
   - Target resolution enforces initialization checks, raising `RuntimeError` if an unregistered target is requested.

4. Process Safety:
   - `rotation_lock.py` owns a stable per-template sidecar lock. POSIX uses `fcntl.flock`; Windows uses `msvcrt.locking` on byte zero. The context manager closes the lock descriptor on every exit.
   - The handler formats outside the lock, then serializes date selection, pathname size checking, sequence allocation, rename and binary append. No active-log descriptor survives unlock, so a peer cannot append to a rotated inode.
   - A rename or append failure reaches `handleError`; the next record rechecks the active path and can recover without a cached closed stream. Oversized metadata is rejected through that same error boundary.
   - This coordinates updated writers of one template on supported local filesystems; it does not coordinate older loaded handlers. See [shared-log operation and activation limits](README.md#shared-multi-process-logs).
   - Archival: `sweep_logs` (archive.py) publishes every closed log in the folder, whichever target, retired name or other-language logger wrote it, into `<log_dir>/.archive/.log_archive_YYYY-MM-DD.zip`, and `cleanup_logs` uses the same publication for expired logs. The rules are in the technical contract, Files, rotation and archive.

5. Safe Error Recording:
   - `error_recording.py` exposes `log_error` and lazily imports pyerrors when called. Classification stays independent of logging configuration.
   - A fixed message plus JSON carries canonical code, exception type and outer traceback frames. Context values are omitted; keys and source metadata must be non-secret. No exception values, locals, source lines, notes or cause values are rendered.
   - The function writes through the package-private `_log_for_helper` (one shared `_write`), preserving the caller, target selection, error severity and file behavior. Missing targets retain the normal explicit failure contract. No global handler is installed.

6. Browser Log Ingestion:
   - `client_log.py` exposes `check_client_log_request` (the pre-read same-origin, Content-Length and size check the caller applies before reading the body) and `ingest_client_log`, the framework-free receiving end for the tslogger beacon sink. It imports no web framework and no project path; the caller supplies the decoded record, Origin, Host, body length and a target, and maps a returned `ClientLogRefusal.code` to a status.
   - `ingest_client_log` writes through the one `log()` path, so redaction, level gate, rotation and the local-time stamp (pydates, at write) are the logger's. It adds the same-origin, size, object and level rules, redaction before bounding, terminator escaping, JSON-quoted line fields and a component restricted to a safe character set. The shared cases in `ts/tslogger/tests/client_log_cases.json` hold pylogger, tslogger and jslogger to identical codes and line text. See [the rules and codes](README.md#browser-log-ingestion-ingest_client_log).

## Stream Isolation Contract

Autonomous agent environments require absolute stream isolation:
- Standard output (`stdout`) carries protocol responses (MCP JSON-RPC, hook results).
- Standard error (`stderr`) carries execution blocks and error diagnostics.
- `pylogger` defaults `console=False` so that log statements write strictly to file handlers, protecting stream protocols from corruption.

## Reference Documentation

- [API Reference](README.md)
- [File Map](INDEX.md)
- [Module History](CHANGELOG.md)
- Technical contract: [logger-contract.md](../../../docs/architecture/logger-contract.md)
