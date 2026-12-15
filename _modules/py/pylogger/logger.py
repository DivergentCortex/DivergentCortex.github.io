"""py_logger.py - CMTrace-compatible sibling logger (stdlib only), multi-target.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.
Authored and maintained in-house. There is no upstream project to sync from
and no external license to honor -- it is ours. Copies of this file living
inside other projects are local copies of OUR code, not dependencies. Edit
here, then re-copy outward. Never edit a downstream copy: it diverges
silently from every other project using it.

Consumer API:
    from pylogger import log, init_log, close_log
    init_log("myapp.server")               # a name: the project's LOGS folder comes from its path script
    log("started", "info")
    log("careful", "warning")
    log("boom", "error")

Name form and path form:
    A name has no path separator and does not end in ".log" ("connexon.server").
    init_log resolves the folder from the project that contains the calling file:
    pypaths.load_project_paths(<caller __file__>).LOGS, then writes
    <LOGS>/connexon.server_YYYYMMDD.log. A caller never builds a log path.
    Anything else is the earlier path form ("/var/log/myapp/run.log"), which is
    kept until every caller has moved and then removed.

Level gate:
    The file threshold defaults to info. Verbose and debug records are dropped
    before the file unless troubleshooting switches them on: set CMLOG_LEVEL to
    "verbose" or "debug" in the process environment (or pass level= to init_log).
    Info, success, warning and error are always written. Console threshold is
    separate (console_level).

Multi-target:
    A single-log caller never touches targets: init_log(name) and log(msg)
    route through the "default" target exactly as above. A service with
    several subsystems -- an MCP server keeping separate identity,
    tool-call and detail logs -- registers one target per subsystem and
    names it per call:

        init_log("axon.tool.calls", target_name="calls")
        init_log("axon.tool.detail", target_name="detail")
        log("wrote file", "info", target="calls")
        log("query ran", "info", target="detail")

    Logging to a target name that was never registered raises RuntimeError.
    This prevents a typo from contaminating an unrelated target's log.
    The default target can be initialized from CMLOG_PATH; otherwise callers
    initialize a target explicitly with init_log().

Per-call options:
    log() accepts keyword-only overrides:
        target      - which registered target to write to (default: "default")
        component   - overrides the CMTrace/console component field, otherwise
                      the calling function name
        context     - overrides the CMTrace context field, otherwise the OS user
        depth       - legacy frame offset with no internal use. Project code calls
                      log() directly and never passes it; it is removed once the
                      remaining callers move

File naming:
    init_log("myapp.server") -> <LOGS>/myapp.server_20260608.log  (today's date)
    When that file reaches 500 KB it is closed as myapp.server_20260608_001.log
    and a fresh myapp.server_20260608.log is opened.
    At midnight the date changes and myapp.server_20260609.log is opened.

Archival:
    Every closed log in the folder, size-rotated or from an earlier day, goes into
    <LOGS>/.archive/.log_archive_YYYY-MM-DD.zip by its log day, at init_log,
    after a rotation and after midnight.

Auto-derives: timestamp, level, calling function name, line number.
Dual output: colored console (ANSI) in the canonical human scan format
[timestamp]::[component]::[message]::[source] + plain single-line CMTrace file.
Emits the exact CMTrace line that PowerShell Write-Log produces.

Redaction: every message is scrubbed of credential-shaped text (GitHub, AWS, Slack
tokens, PEM keys, bearer headers, URL credentials, key=value credential assignments)
before it is written. No caller opt-in and no wrapper; see redaction.py.
"""
import logging
import os
import sys
import time
import zipfile
from copy import copy
from datetime import date, datetime

from pydates import coerce_date
from pypaths import ensure_directory, join_path, load_project_paths, resolve_path

from .archive import next_rotation_path, sweep_logs
from .redaction import redact
from .rotation_lock import rotation_lock

__all__ = [
    "close_log",
    "create_handler",
    "declare_target",
    "init_log",
    "log",
]

# --- severity -> CMTrace type code (matches Write-Log.ps1) ---
_TYPE = {"info": 1, "success": 1, "warning": 2, "error": 3, "critical": 3, "verbose": 4, "debug": 5}
# --- console scan-line color, keyed to severity (whole line, not just a label) ---
_RESET = "\033[0m"
_LEVEL_COLOR = {
    "info": "\033[32m",     # green
    "success": "\033[32m",  # green
    "warning": "\033[33m",  # yellow
    "error": "\033[31m",    # red
    "verbose": "\033[90m",  # dark gray
    "debug": "\033[35m",    # magenta
}

_SIZE_LIMIT = 512_000  # 500 KB
_ARCHIVE_RETRY_SECONDS = 60.0
DEFAULT_TARGET = "default"


def _cmtrace_time(dt: datetime) -> tuple[str, str]:
    return f"{dt.strftime('%H:%M:%S.')}{dt.microsecond // 1000:03d}", dt.strftime("%m-%d-%Y")


def _record_component(r: logging.LogRecord) -> str:
    """CMTrace/console component field: the caller's override, else the calling function."""
    override = getattr(r, "component_override", None)
    if override:
        return override
    return getattr(r, "funcName", "Unknown") or "Unknown"


def _record_context(r: logging.LogRecord) -> str:
    """CMTrace context field: the caller's override, else the OS user."""
    override = getattr(r, "context_override", None)
    if override:
        return override
    return os.environ.get("USER") or os.environ.get("USERNAME") or "unknown"


def _record_message(record: logging.LogRecord) -> str:
    """Render a record redacted and without physical log-line breaks.

    Every record, from log() or from a stdlib logger bridged into a target, passes
    through here before any handler writes it, so credential-shaped text (see
    redaction.py) never reaches a file or the console. Redaction runs on the full
    rendered text first, so a PEM body spanning lines is matched before newlines
    are escaped.
    """
    message = redact(logging.Formatter().format(copy(record)))
    return message.replace("\r", "\\r").replace("\n", "\\n")


class _CMTraceFileFormatter(logging.Formatter):
    """Emits the exact CMTrace single-line format, no ANSI."""
    def format(self, r: logging.LogRecord) -> str:
        t, d = _cmtrace_time(coerce_date(r.created))
        comp = _record_component(r)
        user = _record_context(r)
        src = f"{r.filename}:{r.lineno}"
        return (f"<![LOG[{_record_message(r)}]LOG]!>"
                f'<time="{t}" date="{d}" component="{comp}" context="{user}" '
                f'type="{_TYPE.get(r.levelname.lower(), 1)}" thread="{os.getpid()}" file="{src}">')


class _CMTraceConsoleFormatter(logging.Formatter):
    """Canonical human scan line: [timestamp]::[component]::[message]::[source]."""
    def format(self, r: logging.LogRecord) -> str:
        level = "error" if r.levelno >= logging.CRITICAL else r.levelname.lower()
        color = _LEVEL_COLOR.get(level, _LEVEL_COLOR["info"])
        t, _ = _cmtrace_time(coerce_date(r.created))
        comp = _record_component(r)
        src = f"{r.filename}:{r.lineno}"
        return f"{color}[{t}]::[{comp}]::[{_record_message(r)}]::[{src}]{_RESET}"


def _dated_path(template: str, stamp: date) -> str:
    """Convert 'logs/myapp.log' + today -> 'logs/myapp_20260608.log'."""
    base, ext = os.path.splitext(template)
    return f"{base}_{stamp.strftime('%Y%m%d')}{ext}"


class _RotatingCMTraceHandler(logging.Handler):
    """FileHandler with date-based and size-based rotation.

    Active file: <dir>/<base>_YYYYMMDD.log  (no sequence suffix)
    Rotated by size: <base>_YYYYMMDD_001.log, _002, ...
    Rotated by date: a new dated file is opened on the first write after midnight.
    Every closed file goes into <dir>/.archive/.log_archive_YYYY-MM-DD.zip (archive.py) at open,
    after a rotation and after midnight. A failed publication keeps the file, writes a warning to
    this log and is tried again.
    """

    def __init__(self, template: str) -> None:
        super().__init__()
        self._template = resolve_path(template)
        self._lock_path = f"{self._template}.lock"
        self._retry_after = 0.0
        with rotation_lock(self._lock_path):
            self._open_today()

    def _open_today(self) -> None:
        """Select today's path while holding the template's rotation lock."""
        self._current_date = coerce_date(time.time()).date()
        self._current_path = _dated_path(self._template, self._current_date)
        self._archive_pending = True
        with open(self._current_path, "ab"):
            pass

    def _rotate_size(self) -> None:
        """Rename under the rotation lock, with no active-log descriptors open."""
        try:
            os.rename(self._current_path, next_rotation_path(self._template, self._current_date))
        except FileNotFoundError:
            # Concurrent writer already rotated this file out from under us.
            # Lost rename race is not an error.
            pass
        self._archive_pending = True

    def _archive_closed(self) -> None:
        """Move this folder's closed logs into the ZIP archive, outside the rotation lock."""
        if not self._archive_pending or time.monotonic() < self._retry_after:
            return
        self._archive_pending = False  # set first: the warning below is written through emit()
        folder = os.path.dirname(self._template)
        try:
            sweep_logs(folder, self._current_date)
        except (OSError, ValueError, zipfile.BadZipFile) as error:
            self._retry_after = time.monotonic() + _ARCHIVE_RETRY_SECONDS
            self.emit(logging.makeLogRecord({
                "levelno": logging.WARNING, "levelname": "WARNING", "filename": "logger.py", "lineno": 0,
                "funcName": "_archive_closed",
                "msg": f"Log archival failed (directory={folder}, error_type={type(error).__name__}, error={error})",
            }))
            self._archive_pending = True

    def _format_for_write(self, record: logging.LogRecord) -> str:
        """Format one record without allowing it to exceed the file-size ceiling."""
        record = copy(record)
        record.msg = _record_message(record)
        record.args = ()
        record.exc_info = None
        record.exc_text = None
        record.stack_info = None
        formatted = self.format(record)
        if len((formatted + "\n").encode("utf-8")) <= _SIZE_LIMIT:
            return formatted

        message = record.getMessage()
        marker = " [truncated: entry exceeds 500 KB]"
        lower = 0
        upper = len(message)
        fitted: str | None = None
        while lower <= upper:
            midpoint = (lower + upper) // 2
            candidate = copy(record)
            candidate.msg = message[:midpoint] + marker
            candidate.args = ()
            formatted_candidate = self.format(candidate)
            if len((formatted_candidate + "\n").encode("utf-8")) <= _SIZE_LIMIT:
                fitted = formatted_candidate
                lower = midpoint + 1
            else:
                upper = midpoint - 1
        if fitted is not None:
            return fitted

        fallback = copy(record)
        fallback.msg = "[truncated: entry exceeds 500 KB]"
        fallback.args = ()
        return self.format(fallback)

    def emit(self, record: logging.LogRecord) -> None:
        try:
            payload = (self._format_for_write(record) + "\n").encode("utf-8")
            if len(payload) > _SIZE_LIMIT:
                raise ValueError("Formatted log metadata exceeds the 500 KB ceiling")
            with rotation_lock(self._lock_path):
                if coerce_date(time.time()).date() != self._current_date:
                    self._open_today()
                try:
                    size = os.path.getsize(self._current_path)
                except FileNotFoundError:
                    size = 0
                if size > 0 and size + len(payload) > _SIZE_LIMIT:
                    self._rotate_size()
                # Closing before unlock prevents peers from retaining a rotated inode.
                # Binary writes also keep the byte count exact on Windows.
                with open(self._current_path, "ab") as stream:
                    stream.write(payload)
            self._archive_closed()
        except Exception:  # noqa: BLE001
            self.handleError(record)


# register custom level names so levelname carries our vocabulary
logging.addLevelName(25, "SUCCESS")   # between INFO(20) and WARNING(30)
logging.addLevelName(15, "VERBOSE")   # between DEBUG(10) and INFO(20)
_LEVELNO = {"debug": 10, "verbose": 15, "info": 20, "success": 25,
            "warning": 30, "error": 40}

# One logging.Logger per registered target, keyed by target name. A
# single-target caller never sees this: init_log/log route through
# DEFAULT_TARGET and behave exactly as the pre-multi-target module did.
_loggers: dict[str, logging.Logger] = {}

# Target names a library has declared with declare_target() but no host has opened yet.
_declared: set[str] = set()


def declare_target(target_name: str) -> None:
    """Name a target a library logs to, without opening a file.

    A library module that logs to its own target cannot open it: opening a log file belongs to
    the host process's startup path, and a hook, script or test that imports the library is not
    that host. The library calls declare_target(name) once at import (it only records the name)
    and logs with log(..., target=name). Until a host calls init_log(path, target_name=name),
    those records are dropped; once it does, they are written. A target that was never declared
    and never initialized still raises, so a typo is not hidden.
    """
    if not isinstance(target_name, str) or not target_name.strip():
        raise TypeError("target_name must be a non-empty string.")
    _declared.add(target_name)


def _close_handlers(logger: logging.Logger) -> None:
    for handler in list(logger.handlers):
        try:
            handler.close()
        except OSError:
            pass
        logger.removeHandler(handler)


_LEVEL_ENV = "CMLOG_LEVEL"
_FILE_LEVELS = ("debug", "verbose", "info")


def _file_threshold(level: str | None) -> int:
    """File threshold: an explicit level, else CMLOG_LEVEL, else info.

    Only debug, verbose and info are accepted, so warning and error can never be gated
    out. An unrecognized CMLOG_LEVEL value is ignored and leaves the default.
    """
    if level is not None:
        if not isinstance(level, str) or level.lower() not in _FILE_LEVELS:
            raise ValueError("Unknown file log level.")
        return _LEVELNO[level.lower()]
    switched = os.environ.get(_LEVEL_ENV, "").strip().lower()
    return _LEVELNO[switched] if switched in _FILE_LEVELS else _LEVELNO["info"]


def create_handler(path: str, *, level: str | None = None, start: str | None = None) -> logging.Handler:
    """Return a caller-owned CMTrace handler without registering a target.

    path is a log name (see init_log) or a path template. The handler writes info and
    above unless level (or CMLOG_LEVEL) switches verbose or debug on. Warning and error
    are always written.
    """
    threshold = _file_threshold(level)
    if _is_log_name(path):
        path = _named_log_path(path, start or sys._getframe(1).f_globals.get("__file__"))
    resolved = resolve_path(path)
    ensure_directory(os.path.dirname(resolved))
    handler = _RotatingCMTraceHandler(resolved)
    handler.setFormatter(_CMTraceFileFormatter())
    handler.setLevel(threshold)
    handler._archive_closed()  # after the formatter, so a failure is written as a CMTrace record
    return handler


def _is_log_name(path: str) -> bool:
    """A log name has no separator and no .log suffix: 'connexon.server'."""
    return bool(path) and os.sep not in path and (os.altsep is None or os.altsep not in path) \
        and not path.endswith(".log")


def _named_log_path(name: str, caller_file: str | None) -> str:
    """Join a log name onto the LOGS folder of the project that contains the calling file."""
    if not caller_file:
        raise ValueError(f"Log name '{name}' needs a calling file to find its project's LOGS folder.")
    return join_path(load_project_paths(caller_file).LOGS, f"{name}.log")


def init_log(
    path: str, console: bool = False, target_name: str = DEFAULT_TARGET, *,
    console_level: str | None = None, level: str | None = None, start: str | None = None,
) -> None:
    """Set up a rotating file handler for target_name, and optionally a console handler.
    A later call for the same target_name closes that target's previous handlers first.

    path is a log name ('connexon.server') or, until every caller has moved, a path
    template. A name is joined onto the LOGS folder of the project that contains the
    calling file (pypaths.load_project_paths); the caller builds no path. A path
    template 'logs/myapp.log' becomes 'logs/myapp_20260608.log'. Stale dated files are
    archived before the new handler is opened.

    level gates the file: None reads CMLOG_LEVEL, and with neither set the file takes info
    and above. 'verbose' or 'debug' switches those records on for troubleshooting.
    Warning and error are never gated.

    start names the file whose project supplies LOGS for a log name. It defaults to the
    calling file; a library that opens a log on behalf of its host passes the host's file.

    target_name defaults to the single "default" target, so init_log("app.server")
    behaves as it always has. Pass a target_name to register an additional,
    independently rotating log file -- e.g. one per subsystem in an MCP server.

    console defaults to False. The console echo was inherited from the
    PowerShell Write-Log heritage, where scripts are predominantly
    human-run and terminal output is the whole point. That is not the
    common case for this module: agent-invoked callers (Claude Code hooks,
    MCP servers, subagent scripts) dominate, and for them every echoed
    line is duplicated into a context window that already has the file on
    disk. Worse, on a Claude Code hook the echo lands on a channel with
    protocol meaning -- stdout carries the hook's JSON response, stderr
    carries its block message -- so an unsolicited log line corrupts it.
    Pass console=True for genuinely interactive, human-run scripts.
    console_level filters only console output; None preserves the existing
    unfiltered console handler. File output follows level.
    """
    console_threshold = logging.NOTSET
    if console_level is not None:
        if not isinstance(console_level, str) or console_level.lower() not in _LEVELNO:
            raise ValueError("Unknown console log level.")
        console_threshold = _LEVELNO[console_level.lower()]
    if _is_log_name(path):
        path = _named_log_path(path, start or sys._getframe(1).f_globals.get("__file__"))
    fh = create_handler(path, level=level)
    logger = logging.getLogger(f"py_logger.{target_name}")
    logger.setLevel(logging.DEBUG)
    logger.propagate = False
    _close_handlers(logger)
    logger.addHandler(fh)
    if console:
        ch = logging.StreamHandler()
        ch.setLevel(console_threshold)
        ch.setFormatter(_CMTraceConsoleFormatter())
        logger.addHandler(ch)

    _loggers[target_name] = logger
    # Aged archive days in this log folder are pruned once a day; each run is recorded in
    # .archives/.cleanup_manifest.jsonl (pylogger.cleanup.startup_cleanup). Imported here: cleanup imports log.
    from .cleanup import startup_cleanup
    startup_cleanup(os.path.dirname(fh._template), target_name)


def close_log(target_name: str | None = None) -> None:
    """Release file handlers. Safe when no logger is initialized.

    Passing no target_name closes every registered target. Passing one
    closes only that target, leaving the rest of the registry intact.
    """
    if target_name is None:
        for name in list(_loggers):
            _close_handlers(_loggers.pop(name))
        return
    logger = _loggers.pop(target_name, None)
    if logger is not None:
        _close_handlers(logger)


def _resolve_target(target_name: str) -> logging.Logger | None:
    """Return an initialized target, or None for a declared target no host has opened yet.

    Records are never routed to another target.
    """
    logger = _loggers.get(target_name)
    if logger is not None:
        return logger
    configured_path = os.environ.get("CMLOG_PATH")
    if target_name == DEFAULT_TARGET and configured_path:
        init_log(configured_path)
        return _loggers[DEFAULT_TARGET]
    if target_name in _declared:
        return None
    raise RuntimeError(
        f"No logger initialized for target '{target_name}'. Call init_log() first."
    )


def log(
    message: str,
    level: str = "info",
    *,
    target: str = DEFAULT_TARGET,
    component: str | None = None,
    context: str | None = None,
    depth: int = 0,
) -> None:
    """The whole consumer API. Everything else is auto-derived.

    target selects a registered log file (see init_log's target_name).
    component/context override the auto-derived CMTrace fields for this
    call only. depth is a legacy frame offset with no internal use; project
    code calls log() directly and does not pass it.
    """
    # Frames above _write: log() is 2, the caller of log() is 3.
    _write(message, level, target, component, context, 3 + depth)


def _log_for_helper(message: str, level: str = "info", *, target: str = DEFAULT_TARGET) -> None:
    """Package-internal: record on behalf of the pylogger helper that calls this function.

    The record names the helper's caller, not the helper. This replaces the public
    depth offset for pylogger's own helpers (log_error); it is not exported.
    """
    # Frames above _write: this function is 2, the helper is 3, the helper's caller is 4.
    _write(message, level, target, None, None, 4)


def _write(
    message: str, level: str, target: str, component: str | None, context: str | None,
    stacklevel: int,
) -> None:
    """Write one record; stacklevel counts this function as 1."""
    logger = _resolve_target(target)
    if logger is None:
        return  # declared by a library, not opened by a host: dropped by design
    extra = {"component_override": component, "context_override": context}
    logger.log(_LEVELNO.get(level.lower(), 20), message, stacklevel=stacklevel, extra=extra)


