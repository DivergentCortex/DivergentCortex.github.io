# Managed streamed processes

Canonical API for a streamed, managed provider process. It is separate
from `spawn_detached` (a fire-and-forget worker that returns only a pid). The
lifecycle suites `test_managed.py`, `test_managed_failures.py` and
`test_managed_logging.py` cover boundary, fault-injection and logging behavior.

## Imports and launch

```python
from pyprocess import ManagedProcessOptions, spawn_managed
```

`ManagedProcess` and `ManagedResult` are exported from the package root as well.

`spawn_managed(argv, *, options) -> ManagedProcess` starts a direct native child
without a shell. It returns the actual child PID before the caller starts its own
thread. Output callbacks may run before the function returns; they are installed
before the pipe readers start. Arguments are passed without trimming, quoting or
shell expansion. The complete environment is copied at launch; nothing is
inherited implicitly. The child starts a new session on POSIX, or a new process
group on Windows. A managed process differs from a fire-and-forget worker: its
monitoring and callbacks belong to the launching interpreter and do not survive
that interpreter exiting.

## ManagedProcessOptions

The frozen, keyword-only options dataclass requires:

- `env: Mapping[str, str]`: complete child environment, supplied explicitly.
- `timeout_seconds: float | None`: positive finite execution deadline, or explicit
  `None` for no deadline. This is independent of a caller waiting for the result.

Optional fields:

- `cwd: str | os.PathLike[str] | None = None`: native working directory.
- `stdin: str | bytes | None = None`: UTF-8 text or bytes, closed after delivery.
  `None` closes input at launch. Early child close is benign; other write errors
  fail the lifecycle. Input never enters a diagnostic message.
- `on_stdout` and `on_stderr: Callable[[str], None] | None = None`: synchronous,
  nonblocking hooks on independent internal pipe threads. Text uses incremental
  UTF-8 decoding with replacement for invalid bytes. Hooks must not call the
  handle wait/cancel methods or wait on each other. Ordering between streams is
  not guaranteed. Callback exceptions trigger sanitized failure and cleanup.
- `capture_output: bool = True`: retain decoded output in the terminal result.
  Set false for callback-only sessions; terminal stdout and stderr are then empty.
- `max_output_bytes: int | None = 1048576`: combined raw stdout/stderr byte cap,
  including callback-only mode. Explicit `None` disables the cap. Overflow stops
  delivery, fails the result and cleans up; a partial capture is never success.
  Unlimited capture can exhaust memory and is the caller policy, not a default.
- `termination_grace_seconds: float = 1.0`: positive finite TERM grace before KILL.
- `cleanup_mode: Literal["auto", "group", "child"] = "auto"`: auto uses POSIX
  group management and Windows direct-child fallback. Explicit group mode refuses
  unsupported platforms. Child mode makes no descendant-cleanup guarantee.

Invalid policy raises `TypeError` or `ValueError` before launch. Native launch
failure raises `ProcessError("Managed command could not be started.")` with no
chained native exception. Monitor startup failure also raises a fixed ProcessError
following attempted cleanup. No executable, argument, cwd, environment value,
input, output or callback exception text enters module logs. Every lifecycle line
goes to the shared `pyprocess` pylogger target (declared once in `../log_target.py`;
the host opens it with `init_log(path, target_name="pyprocess")`, otherwise lines
are dropped) and carries the child pid so concurrent processes can be told apart.

## Handle and result

- `pid: int`: read-only actual native child PID.
- `cleanup_scope: Literal["group", "child"]`: read-only effective cleanup scope.
- `inspect_group() -> Literal["running", "absent", "unknown"]`: probes the
  effective scope. Permission or inspection failure is unknown, not absent.
  In child mode this describes the child only, never its descendants.
- `wait(timeout_seconds: float | None = None) -> ManagedResult`: waits for terminal
  supervision. A positive finite wait deadline raises ProcessTimeout if not ready
  and does not cancel the child; a boolean, non-finite or non-positive deadline
  raises ValueError. The default waits until supervision completes.
- `cancel() -> ManagedResult`: requests cancellation and waits for bounded cleanup.
  Repeated calls return the same immutable terminal result and send no new signals.

`ManagedResult` contains `returncode: int | None`, `stdout: str`, `stderr: str`,
`reason`, `cleanup_scope` and `cleanup_state`. Reasons are `exit`, `signal`,
`timeout`, `output-limit`, `cancelled`, `stdin-error`, `listener-error`, `io-error`
or `cleanup-error`. Nonzero native exits are ordinary exit results. The first
failure reason is retained; `cleanup_state` separately reports running, absent
or unknown. `returncode=None` means the child could not be confirmed reaped.

Leader completion also cleans up surviving members of the managed scope. Cleanup
sends TERM, waits the configured grace, then sends KILL if the scope is not
confirmed absent. Child reaping and pipe draining each have a one-second bound.
An absent state is confirmed only by native evidence. Permission failures and
orphan zombies are not proof of group absence. Descendants that leave the original
process group are outside its cleanup scope; no whole-process-tree guarantee is made.
A nonblocking callback is part of the contract: Python cannot forcibly stop an
arbitrary callback thread. A callback still active after bounded draining results
in incomplete cleanup, not successful delivery.

## Files and verification

- `../managed_types.py`: immutable options, result and state literals.
- `../managed_group.py`: native scope probing and sanitized signaling.
- `../managed_io.py`: stdin, UTF-8 pipe delivery, capture and cap accounting.
- `../managed.py`: direct launch and owned lifecycle supervision.
- `../tests/test_managed.py`: boundary and native lifecycle regressions.
- `../tests/test_managed_failures.py`: pipe faults, shared stream caps, startup
  failure, unknown cleanup and a surviving descendant after leader completion.
- `../tests/test_managed_logging.py`: real child logging through the pyprocess
  target with no argv, env or stdin text and no fallback log file.
- `../../check_managed_process.py`: full-family pytest entry for
  `py/pyprocess/tests`.
- `../log_target.py`: the shared `pyprocess` pylogger target.

Malformed UTF-8 stdin is handled inside the write-error boundary and the pipe is
closed, rather than leaving the child waiting for input.

The managed API is Python first; `ts/tsprocess` exports its own `spawnManaged` with
a separate contract. The [API](README.md) documents the other process helpers.
