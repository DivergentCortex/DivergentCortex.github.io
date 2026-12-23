# pyprocess architecture

## Command execution

`process.py` supplies `run_command`, `wait_for`, `require_binary` and the
`CommandResult`, `ProcessError`, `ProcessTimeout` and `ProcessOutputLimit`
types. `run_command` starts an explicit argv in a new POSIX session
(`shell=False`, `close_fds=True`), reads stdout and stderr through nonblocking
selectors under one monotonic deadline and one shared byte ceiling, writes
optional `stdin` under the same deadline and then closes it, and kills the child
process group (`os.killpg`) before reaping on timeout, cancellation or output
overflow. A launch `OSError` raises `ProcessError("Command could not be started.")`
with no chained cause. A nonzero exit returns in `CommandResult` with measured
`duration_ms`; `succeeded` is `returncode == 0`. The implementation is POSIX only
and introduces no shell or implicit retry. `wait_for` shares the timing boundary
for bounded readiness probes, prevents new attempts at the deadline while an
admitted probe may finish, and leaves probe I/O bounds with the caller.

`result_text.py` supplies `cap_text` and `to_capped_dict`, which bound text in
tool responses built from a `CommandResult`; truncation is reported in the marker
and the returned flag.

## Inherited and detached launches

`inherited.py` supplies `run_inherited`, which runs the explicit argv with
inherited stdin, stdout, stderr and the caller's session, waits without a
deadline and returns the exit code. Launch failures keep their `OSError` contract.

`detached.py` supplies `spawn_detached(argv, *, env, cwd=None) -> int`. It starts
the argv with `shell=False`, `start_new_session=True`, `close_fds=True`, stdin,
stdout and stderr on `DEVNULL`, and only the explicit `env`; it returns the pid
and never waits or reaps. The launcher has no timeout: the detached worker
enforces its own deadline. Empty, string or bytes argv raises `TypeError` before
launch, and a launch `OSError` raises `ProcessError("Detached command could not be
started.")` with no argv in the message and no chained cause. The launch logs
intent counts, the pid or a fixed error line to the declared `pyprocess` pylogger
target; argv and environment values never enter a log line.

`session_bus.py` supplies `session_bus_environment()`, a pure function returning
the one-entry mapping `{DBUS_SESSION_BUS_ADDRESS: address}` for a child
environment. A non-blank existing `DBUS_SESSION_BUS_ADDRESS` wins; otherwise the
address is `unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus`. Reads go through
`pyconfig.get_env`; it writes no environment and touches neither the disk nor the
bus. Identity resolution does not call it. The TypeScript mirror is
`sessionBusEnvironment()`; both run the cases in
`ts/tsprocess/tests/session_bus_cases.json`.

## Streamed managed processes

`managed.py` supplies `spawn_managed(argv, *, options)`, which launches a direct
child without a shell and returns a `ManagedProcess` holding the actual pid.
`managed_io.py` runs stdin delivery and one reader thread per pipe (incremental
UTF-8 with replacement, one shared byte cap, optional listeners). `managed_group.py`
probes and signals the cleanup scope: the POSIX session group, or the direct child
on Windows. Termination is TERM, the configured grace, then KILL, with one-second
bounds on reaping and draining. The first failure reason is retained in
`ManagedResult`; group absence is reported only on native evidence. The managed
modules share the `pyprocess` target through `LOG_TARGET` in `log_target.py`; log
lines carry the child pid, never argv, env, input or output text. Contract:
[managed-process.md](managed-process.md).

## Process naming

`procname.py` supplies `set_process_name(name)`. It writes the kernel comm to
`/proc/self/comm` (the first 15 bytes on Linux) and sets the title through
`setproctitle`. Names must be printable ASCII without leading or trailing space,
1 to 255 characters, or `ValueError` is raised before any change. Non-Linux
platforms, a missing `setproctitle`, an unwritable comm or a failing title setter
raise `ProcessError` with a fixed message. If the title setter fails after the
comm write, the previous comm is restored best effort. Log lines go to the
`pyprocess` target (intent and success carry the name and comm; the rejected name
never enters a log line).

## Process evidence, stdio attribution and inventory

`process_identity.py` supplies Linux procfs evidence: `inspect_process`,
`inspect_process_link`, `inspect_parent_chain`, `ProcessIdentity`, `ProcessLink`,
`ProcessInspectionError` and `ProcessNotRunning`. `inspect_process` reads status,
boot id, PID namespace and stat, rechecks the stat record, and refuses changed,
incomplete, inaccessible or malformed evidence; `ProcessNotRunning` is raised only
when absence is confirmed or a zombie or exited state is read.
`inspect_process_link` reads birth ticks, parent and owners without a namespace
handle and is not a complete host identity. `inspect_parent_chain` walks the
caller's actual ancestors within its OS account, rechecks each relationship,
stops at the account boundary or the root, and refuses cycles, unsupported
namespace transitions, changed evidence or depth exhaustion.

`stdio_peer.py` supplies `inspect_stdio_client`. It requires both opposite
endpoints of this process's stdin and stdout (or the parent's with
`parent_transport=True`) to belong to one same-account ancestor in the same boot
and PID namespace, skipping transparent wrappers that hold the server ends. Unix
socket peer evidence comes from `ss -xneH` run through `run_command` with a
five-second deadline and an 8 MiB output bound. Descriptors and process identities
are rechecked before `StdioClient(host, chain)` is returned. Unsupported, missing,
changed or inaccessible evidence raises `ProcessInspectionError`.

`inventory.py` supplies read-only, policy-free readers: `list_tmux_panes`,
`process_tree_snapshot`, `read_process_argv` and `read_process_environ`.
`list_tmux_panes` and `process_tree_snapshot` run `tmux` and `ps` through
`run_command` with the caller's complete environment and deadline; an unavailable
inventory is never returned as an empty one. The `/proc` readers propagate
`OSError`. The environment mapping can hold credentials and is never identity
evidence. Inventory log lines go to the `pyprocess` target and never carry argv
text or command output.

## Boundaries and navigation

The module does not interpret PostgreSQL policy, authorize callers, store secrets,
or write audit records. Cortex-pg records intent before calling it and owns
isolated-instance teardown. The package initializer only re-exports the API. See
[API](README.md), [file map](INDEX.md), [contract](../CONTRACT.md) and
[decision history](CHANGELOG.md).
