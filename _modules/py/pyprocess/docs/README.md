# pyprocess

Canonical POSIX process execution, output capture, and bounded readiness polling for Python fleet services.

## Loading Contract

Python modules across the fleet use the two-step loading pattern anchored by `pypaths`:

```python
from pypaths import add_module_path; add_module_path("pyprocess")
from pyprocess import run_command, run_inherited, set_process_name, spawn_detached, wait_for, CommandResult, ProcessError, ProcessTimeout, ProcessOutputLimit
```

Direct package import:

```python
import pyprocess
```

## API Reference

### run_command(argv, *, timeout_seconds, env, cwd=None, max_output_bytes=1048576, stdin=None) -> CommandResult

Executes a command safely under POSIX process group controls without shell interpolation or implicit retries.

Parameters:
- `argv`: Sequence of command arguments (e.g. `["git", "status"]`). Strings or bytes are rejected with `TypeError`; shell interpretation is strictly prohibited.
- `timeout_seconds`: Finite, positive numeric deadline. Execution exceeding this deadline raises `ProcessTimeout`.
- `env`: Explicit mapping of environment variables. The host environment is never inherited implicitly.
- `cwd`: Optional working directory path string.
- `max_output_bytes`: Maximum combined byte ceiling for stdout and stderr (default 1 MB / 1,048,576 bytes). Exceeding this bound raises `ProcessOutputLimit`.
- `stdin`: Optional `str` (encoded as UTF-8) or `bytes`, default `None`. When given, it is written to the child's standard input through the same non-blocking loop and under the same deadline, then standard input is closed. Any other type raises `TypeError` before launch. A child that exits without reading all of its input is not an error. The content is never logged and never appears in an exception message. When omitted, standard input is closed at launch.

Validation before launch: `run_command` is POSIX only and raises `ProcessError` on another platform. Non-finite or non-positive `timeout_seconds` and non-positive `max_output_bytes` raise `ValueError`; string, bytes, empty or wrong-typed arguments raise `TypeError`.

Return Value:
`CommandResult(returncode: int, stdout: str, stderr: str, duration_ms: int = 0)` plus the `succeeded` property (`returncode == 0`); `duration_ms` and `succeeded` are described under "CommandResult fields" below.
- Nonzero exits return cleanly with their returncode for caller interpretation; they do not raise automatically and are not retried.

Lifecycle and Process Group Guarantees:
- Starts a new POSIX session (`start_new_session=True`).
- Non-blocking stream selectors read stdout and stderr concurrently without deadlock.
- On timeout, cancellation, or output limit violation, sends `SIGKILL` to the entire child process group (`os.killpg`) before reaping the child process.
- Error messages omit command arguments and captured output to prevent accidental credential leakage in logs or stack traces.

### CommandResult fields, require_binary, cap_text, to_capped_dict

`CommandResult` also carries `duration_ms` (whole milliseconds, measured by
`run_command`; 0 when built by hand) and a `succeeded` property (`returncode == 0`).
`require_binary(name, install_hint="")` raises `ProcessError` naming the missing binary
(`"<name> was not found on PATH. <hint>"`) so a caller can fail before launching.
`cap_text(text, limit) -> (text, truncated)` cuts to `limit` characters and appends
`"\n... [truncated, N more characters]"`. `to_capped_dict(result, limit, command)` returns
the tool-response baseline: `command` (caller text; results never carry argv),
`exit_code`, capped `stdout` and `stderr` with `stdout_truncated` and `stderr_truncated`,
`succeeded`, `duration_ms`. A `str` stdin holding a lone surrogate raises `ProcessError`
before launch, never altered and never in the message.

Migrating from a local `run_process` helper (Memexon `core/process.py`, caledon `procrun.py`):
`run_process(args, cwd, timeout, input_text, env)` becomes
`run_command(args, timeout_seconds=..., env=..., cwd=..., stdin=...)`. `env` is required
and never inherited: pass `pyconfig.get_raw_environment()` (optionally overlaid) where the
local helper passed `None`. A 1 MiB combined output cap applies; pass `max_output_bytes` for
large diffs or logs. Timeout raises `ProcessTimeout`, a `ProcessError`; nonzero exits are
returned, not raised.

Known difference: the local helpers raise distinct messages for a cwd that is not a directory,
a missing cwd or binary, and a permission failure. `run_command` raises one fixed
`ProcessError("Command could not be started.")` for every `OSError` at launch, chained
cause suppressed, so no path or argument text reaches logs. A caller needing the
distinction checks `os.path.isdir(cwd)` and `require_binary(name)` before launch.

### session_bus_environment() -> dict[str, str]

Returns the one-entry mapping `{"DBUS_SESSION_BUS_ADDRESS": <address>}` for a child
process, so an MCP launcher never hardcodes the literal address in a config file.
An existing non-blank `DBUS_SESSION_BUS_ADDRESS` wins.
Otherwise the address is `unix:path=<runtime dir>/bus`, with the runtime dir taken
from a non-blank `XDG_RUNTIME_DIR` and falling back to `/run/user/<uid>` from
`os.getuid()`. Reads go through `pyconfig.get_env` (trimmed, blank counts as unset).
It never writes this process's environment, touches the disk or contacts the bus.
Merge the result into the `env` you pass to `run_command`, `run_inherited`,
`spawn_detached` or `spawn_managed`. `SESSION_BUS_VARIABLE` names the variable.
`tsprocess.sessionBusEnvironment()` returns identical text; both run the shared cases
in `ts/tsprocess/tests/session_bus_cases.json`. Identity resolution does not call it.

### run_inherited(argv, *, env, cwd=None) -> int

Runs an explicit argument sequence without a shell and waits for its exit code.
`env` supplies the complete child environment; `cwd` optionally sets its working
directory. The child inherits stdin, stdout, stderr and the caller's session.
No capture, deadline or retry is imposed. The caller owns terminal interaction,
logging, cancellation and command-lifetime policy. Nonzero exits are returned;
launch failures propagate as `OSError`, including `FileNotFoundError`. Empty,
string or bytes arguments raise `TypeError` before launch.

### spawn_detached(argv, *, env, cwd=None) -> int

Starts an explicit argument sequence as a worker that outlives its caller and returns
its pid without waiting. No shell is used; the child gets `start_new_session=True`,
`close_fds=True`, and stdin, stdout and stderr all set to `DEVNULL`. `env` is the
complete child environment (nothing is inherited) and `cwd` optionally sets its
working directory. The child is never waited on or reaped here, and there is no
timeout parameter: the detached worker enforces its own deadline. A launch failure
raises `ProcessError("Detached command could not be started.")`, a fixed message that
never contains argv and has no chained cause. Empty, string or bytes arguments raise
`TypeError` before launch. The worker's lifetime belongs to the caller. The launch is
logged through the `pyprocess` pylogger target (the host opens it with
`init_log(path, target_name="pyprocess")`): intent with argument and environment counts,
then the pid on success, or a fixed error line for a rejected argv or a failed launch;
argv and env values are never logged.

### spawn_managed(argv, *, options) -> ManagedProcess

Starts a streamed, supervised provider process: no shell, explicit env, cwd and
stdin, bounded stdout/stderr capture or listeners, a pid available at once,
`wait`, `cancel`, cleanup-scope liveness and TERM then KILL cleanup. Options
(`ManagedProcessOptions`) and the terminal `ManagedResult` are specified in
[managed-process.md](managed-process.md). Logging goes through the `pyprocess`
pylogger target and never carries argv, env, cwd, stdin, output or listener text.
Unlike `spawn_detached`, the monitor belongs to the launching interpreter.

### set_process_name(name) -> ProcessName

Names the calling process so it is not an anonymous `python3 run.py` or `uvicorn main:app` in the process table. Returns `ProcessName(comm, title)`, the values applied.

- **Title**: the whole `name`, set with the `setproctitle` package; this is what `ps aux` and `/proc/self/cmdline` show.
- **Comm**: `/proc/self/comm`, written directly (no `ctypes`), shown by `ps -e` and `top`. Linux limits it to 15 bytes, so the comm is the first 15 characters of `name`; truncation is silent and reported in the returned `comm`. Two names with a shared 15-character prefix, such as `visage-foundation-backend` and `visage-foundation-backend-launcher`, share a comm and differ in title.
- **Valid names**: printable ASCII (0x20 to 0x7e) with no leading or trailing space, 1 to 255 characters. Anything else, including non-strings, raises `ValueError` before any change.
- **Failures** raise `ProcessError` with a fixed message and no chained cause: not Linux, `setproctitle` not installed, `/proc/self/comm` not writable, or the title setter failing. Name, platform and dependency checks run before the first change. If the title setter fails after the comm was written, the previous comm is restored best effort before `ProcessError` is raised.
- **Dependency**: `setproctitle` is required (`pip install setproctitle`). It is the one implementation that rewrites the argv memory `ps` reads; a `ctypes` rewrite of that memory was rejected as unsafe. The comm is written to `/proc/self/comm` instead of through `prctl(PR_SET_NAME)` so no `ctypes` is needed; both act on the calling thread's comm, which is why the function must be called from the main thread.
- Call once at startup, from the main thread. Diagnostics go to the `pyprocess` pylogger target, which the host opens with `init_log(path, target_name="pyprocess")`; until then they are dropped.

### wait_for(probe, *, timeout_seconds, interval_seconds=0.1) -> Any

Polls a bounded readiness probe until it returns a truthy value or times out.

Parameters:
- `probe`: Zero-argument callable representing a non-blocking readiness check. The probe callable must bound any internal I/O.
- `timeout_seconds`: Finite, positive numeric deadline. The deadline prevents new attempts; a probe already admitted may finish after it and still return a truthy result. When no attempt succeeds by the deadline, `ProcessTimeout` is raised. Invalid values raise `ValueError`.
- `interval_seconds`: Sleep interval between attempts (default 0.1s).

Behavior:
- Returns the first truthy value returned by `probe()`.
- Failed probe attempts returning falsy values are retried until the deadline.
- Exceptions raised inside `probe()` propagate immediately without suppression.
- Never use `wait_for` to retry consequential or non-idempotent operations.

### inspect_process(pid: int) -> ProcessIdentity

Linux-only OS evidence for a positive integer PID. Returns an immutable
ProcessIdentity with boot_id, pid_namespace, pid, start_ticks, ppid, real_uid and
effective_uid. start_ticks is the native procfs start-time value, not a rounded
timestamp. Reads status and PID namespace, then rechecks the process start and
parent. Does not read argv, environment, agent names or credentials.

ProcessNotRunning confirms absence or an exited/zombie process. Other
ProcessInspectionError failures mean inaccessible, incomplete or changing
evidence; they must not be interpreted as proof of death. Invalid PID input
raises ValueError. This function supplies OS evidence, not permission to use an
agent identity. The consuming authority verifies reservation association.

### inspect_parent_chain(*, max_depth: int = 64) -> tuple[ProcessIdentity, ...]

Derives the calling helper's actual parent and ancestors within its OS account.
No PID or agent-name input is accepted. Returns nearest parent first, stopping
at the OS-account boundary or the root. Parent links are rechecked. Cycles,
unsupported namespace transitions, inaccessible evidence and depth exhaustion
raise ProcessInspectionError; an incomplete chain is never returned as a
successful inspection. Invalid depth raises ValueError. No Synapse allocation,
provider recognition or identity fallback is performed.

### inspect_process_link(pid: int) -> ProcessLink

Reads and rechecks the birth ticks, parent and owners of one positive integer PID
directly from procfs. Returns an immutable `ProcessLink(pid, start_ticks, ppid,
real_uid, effective_uid)`, without the boot id or PID namespace of a complete host
ProcessIdentity; it is not a complete host identity. A missing, inaccessible or
malformed record raises ProcessInspectionError, and a zombie or exited-state entry
raises ProcessNotRunning. Invalid PID input raises ValueError.

### inspect_stdio_client(*, parent_transport=False, max_depth=64) -> StdioClient

Linux-only attribution of inherited stdio to a local client. Returns the verified
host ProcessIdentity and the rechecked chain from this process through that host.
Both complementary pipe endpoints or both Unix socket peer endpoints must belong
to the same ancestor in this OS account. Transparent wrappers holding the server
endpoints are skipped. Unix socket evidence requires the installed iproute2 ss
utility; pyprocess runs it with a bounded deadline and output limit.

A controlled native helper below PowerShell can select its actual parent's
stdio using parent_transport=True, since PowerShell may interpose its own pipes.
No arbitrary PID is accepted. The default inspects this process's own streams.
No provider detection, environment inspection, Synapse allocation or reservation
verification happens here. A desktop host may own several conversations; this
evidence identifies the host, not individual conversations. Remote MCP transports,
unrelated broker processes and non-Linux platforms are not supported by this API.

Missing, changed, unsupported or inaccessible evidence raises
ProcessInspectionError. A missing match is never permission to allocate identity.
Callers still must verify the host's authoritative reservation and generation.
Invalid max_depth raises ValueError and a non-boolean parent_transport raises
TypeError before any inspection.

### Inventory readers: list_tmux_panes, process_tree_snapshot, read_process_argv, read_process_environ

Read-only and policy-free (`inventory.py`). Each reports what
the system said; absence, ambiguity and liveness are the caller's decision. An
unavailable inventory is never returned as an empty one. Nothing is retried.

`list_tmux_panes(*, env, timeout_seconds) -> TmuxPaneInventory` runs
`tmux list-panes -a -F "#{pane_pid}|#{pane_dead}|#{session_name}"` through
`run_command` with the caller's complete `env`. `panes` holds every live and dead
`TmuxPane(pane_pid, pane_dead, session_name)`; the session name is the last field, so
a name containing `|` still parses. `state` is one of:
- `listed`: success and every row parsed (panes may be empty);
- `server_not_running`: exit 1 with stderr starting `no server running on `;
- `socket_missing`: `error connecting` with `No such file or directory` and never
  `Permission denied`;
- `unavailable`: any other nonzero exit;
- `malformed`: a row did not parse (`malformed_row` is its 1-based number): a pid that
  is not positive ASCII digits, `pane_dead` other than `0`/`1`, or an empty session.
`detail` carries at most 200 characters of stderr. `ProcessError` propagates.

`process_tree_snapshot(*, env, timeout_seconds) -> ProcessTree` runs
`ps -eo pid=,ppid=,comm=`. `rows` maps pid to `(ppid, comm)` (comm may contain
spaces), or is `None` on a nonzero exit with `returncode` and `detail` set. Rows with
fewer than three fields are skipped; a non-integer pid or ppid raises `ValueError`,
and `ProcessError` propagates.

`read_process_argv(pid) -> list[str]` reads `/proc/<pid>/cmdline`, splits on NUL and
drops empty arguments, decoding UTF-8 with replacement. `OSError` propagates for the
caller to interpret; a non-positive or non-integer pid raises `ValueError`.

`read_process_environ(pid) -> dict[str, str]` reads `/proc/<pid>/environ`. It decodes UTF-8 with replacement, splits entries on NUL and keeps each `KEY=value` pair whose key is non-empty; values are otherwise returned unmodified. The same `OSError` and `ValueError` rules apply.

The mapping can hold credentials, so never log, serialize or forward it. It is a claim about a process, never identity evidence.

`list_tmux_panes` and `process_tree_snapshot` log at Debug (malformed rows at Warning) to the `pyprocess` target; they never log argv text or command output. The `/proc` readers log nothing.

### Exception Hierarchy

- `ProcessError(RuntimeError)`: Base exception for command execution failures.
  - `ProcessTimeout(ProcessError)`: Raised when execution or polling exceeds `timeout_seconds`.
  - `ProcessOutputLimit(ProcessError)`: Raised when stdout/stderr exceeds `max_output_bytes`.
  - `ProcessInspectionError(ProcessError)`: OS process evidence is unavailable, changed or malformed.
    - `ProcessNotRunning(ProcessInspectionError)`: The OS confirms the process is absent or has exited.

## Cross-Language Parity

`pyprocess` is the canonical Python reference for bounded process execution and process evidence:
- `ts/tsprocess` mirrors bounded command execution (`execFileNoThrow`, `execFileWithInput`), streamed managed processes (`spawnManaged`), process identity (`inspectProcess`, `inspectProcessLink`, `inspectParentChain`), stdio attribution (`inspectStdioClient`), tmux and process-tree inventory, session-bus discovery and process-group helpers. It does not mirror `duration_ms`, `succeeded`, `require_binary`, `cap_text` or `to_capped_dict`; that mirror waits for a named TS consumer.
- `js/jsprocess` implements `runCommand`, `waitFor`, `ProcessError`, `ProcessTimeout` and `ProcessOutputLimit` with explicit environment mapping, a required deadline, a combined output byte ceiling and process-group kill on timeout, output overflow or an asynchronous launch error. POSIX only.
- `sh/shprocess` is a contract-only folder; no shell execution entry exists.
- PowerShell modules under `ps/` follow native PowerShell job and runspace execution patterns and are excluded from direct signature parity.
