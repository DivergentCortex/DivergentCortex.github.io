# tsprocess

Shell-free bounded command execution for Node services.

## API

`execFileNoThrow(cmd: string, args: readonly string[], timeoutMs: number): Promise<ExecResult>`

`ExecResult` contains `stdout: string`, `stderr: string`, and `code: number`.
The timeout is required, finite, positive and at most 2147483647 milliseconds.
There is no implicit retry. Input arguments go directly to the executable, never a shell.

Successful execution returns code 0. Nonzero numeric exit codes are preserved.
Launch failure, invalid input, signal termination, timeout and output overflow resolve
code 1 rather than rejecting. Missing output is an empty string. Captured stdout
and stderr share a fixed 1048576-byte ceiling; overflow terminates the command
and retains the bounded prefix. POSIX timeout and overflow kill the process group.
On Windows only the direct child is terminated; descendant cleanup is not guaranteed.

The canonical logger records deadline, byte count and result code. It never logs
command arguments or captured output. A logging failure cannot change execution.

## Input execution and process evidence

`execFileWithInput(cmd, args, options): Promise<ExecInputResult>` mirrors pyprocess
`run_command`. Options: `timeoutMs`, `stdin` (string or bytes, written under the
same deadline then closed), `env` (required, explicit, never inherited), optional
`cwd`, and `maxOutputBytes` (default 1048576, combined stdout and stderr). It never
rejects: failures resolve code 1 with `failure` set to `invalid-argument`, `launch`,
`timeout` or `output-limit`; output over the cap keeps the bounded prefix and fails
explicitly. POSIX timeout and overflow kill the process group. A child that exits
without reading its input is not an error.

`ExecInputResult` also carries two optional diagnostics, absent unless
they apply. `signal` (`NodeJS.Signals`) is set
when a signal this call did not send ended the child, for example an outside
SIGTERM; `code` stays 1 and `failure` stays unset. A timeout or output-limit kill
sent by this call reports only `failure`. `nativeCode` is the safe native error code
(for example `ENOENT`, `ERR_INVALID_ARG_VALUE`, `UNKNOWN` when unrecognised) and is
set exactly when `failure` is `launch`, from both the asynchronous launch error and
the synchronous spawn throw. Neither field carries command text or output, and
both are recorded in the completion log line. Stdin, argv, environment values and output
are never logged.

`inspectProcess(pid): ProcessIdentity` mirrors pyprocess `inspect_process`: Linux
procfs evidence (boot id, pid namespace, pid, start ticks, ppid, real and effective
uid) read twice and compared, never argv or environment. It throws
`ProcessNotRunning` for an absent or exited process and `ProcessInspectionError`
when evidence is unavailable, changed or malformed.

`inspectProcessLink(pid): ProcessLink` mirrors pyprocess `inspect_process_link`: birth
(start ticks), parent and owner of one pid, read twice and compared, without the boot id
or namespace of a full host identity. `sameProcess(a, b)` is value equality of two records
of the same kind (Python's dataclass `==`; an identity never equals a link) and
`isProcessIdentity(value)` tells the two apart (Python's `isinstance`); both exist because
JavaScript compares objects by reference and the records are structural interfaces.

`inspectStdioClient({ parentTransport, maxDepth }): Promise<StdioClient>` mirrors pyprocess
`inspect_stdio_client`: it finds the ancestor in this OS account that owns both opposite
endpoints of the invoking process's stdio pipes or Unix socket pair, using `/proc` and
`ss -xneH` (run through `execFileWithInput`, so the function is async). Unsupported,
incomplete or changed evidence throws `ProcessInspectionError`; no pid, provider, executable
name or token is accepted as proof. `StdioClient` carries `host` and the verified `chain`.

`inspectParentChain({ maxDepth }): readonly ProcessIdentity[]` mirrors pyprocess
`inspect_parent_chain`: this process's actual ancestors within its own OS account, nearest first,
derived from procfs and never from input. The walk ends at the first ancestor owned by another
account or at pid 1's parent. More than `maxDepth` (default 64) ancestors, a cycle, a parent that
moved while it was read, unreadable ownership evidence and an ancestor on another boot or pid
namespace each throw `ProcessInspectionError`, so an ancestry that cannot be proven is never
returned short.

`listTmuxPanes({ env, timeoutSeconds }): Promise<TmuxPaneInventory>` and
`processTreeSnapshot({ env, timeoutSeconds }): Promise<ProcessTree>` mirror the pyprocess
`list_tmux_panes` and `process_tree_snapshot` inventory readers. They run `tmux list-panes -a` and
`ps -eo pid=,ppid=,comm=` through `execFileWithInput` with the caller's complete `env` (nothing is
inherited), a finite positive deadline and no retry, and report what the system said. An
unavailable inventory is never an empty one:

- `TmuxPaneInventory.state` is `listed` (every row parsed; `panes` may be empty),
  `server_not_running` (exit 1 with stderr starting `no server running on `), `socket_missing`
  (the socket file does not exist), `unavailable` (any other nonzero exit) or `malformed` (a row
  did not parse; `malformedRow` is its 1-based number). `server_not_running` and `socket_missing`
  are the two states that mean no default-server pane exists; `unavailable` and `malformed` are
  not evidence of absence. `detail` holds at most 200 characters of stderr.
- `ProcessTree.rows` maps pid to `[ppid, comm]`, or is `null` when `ps` exited nonzero. A non-integer
  pid or ppid throws `RangeError`, because a garbled inventory is not a smaller one.
- A launch failure or output overflow throws `ProcessError`, and a deadline overrun throws
  `ProcessTimeout`; a missing `env` or a non-positive deadline throws `TypeError` or `RangeError`.

## Session bus environment

`sessionBusEnvironment(): Record<string, string>` mirrors pyprocess
`session_bus_environment` and returns `{ DBUS_SESSION_BUS_ADDRESS: <address> }` for a
child process. An existing non-blank
`DBUS_SESSION_BUS_ADDRESS` wins. Otherwise the address is `unix:path=<runtime dir>/bus`
with the runtime dir taken from a non-blank `XDG_RUNTIME_DIR`, falling back to
`/run/user/<process.getuid()>`; it throws when a uid is needed and the platform has no
`process.getuid`. Reads go through tsconfig `getEnv` (trimmed, blank counts as unset).
It does not write `process.env`. Merge the result into the `env` given to
`execFileWithInput`. `SESSION_BUS_VARIABLE` names the variable. Both languages run the
shared cases in `tests/session_bus_cases.json`. Identity resolution does not call it.

## Build and consume

Run `npm ci && npm run build` in `ts/tslogger` first, then in `ts/tsprocess`.
The repository ships generated JS and declarations under each family's `dist/`.
Keep these artifacts when packaging; do not compile external TypeScript into a consumer.

A consumer has one root `_modules` link to the whole Fleet Commons repository.
From a file directly inside either `src/` or `dist/`, use:

```ts
import { execFileNoThrow } from "../_modules/ts/tsprocess/dist/index.js";
const result = await execFileNoThrow("id", ["-u"], 5000);
```

A consumer that uses `@modules/*` maps it to `_modules/ts/*` and must also
configure its runtime/bundler to resolve that alias. TypeScript paths alone do
not rewrite emitted Node imports. The relative form above runs without a loader.

The module itself imports `../../tslogger/dist/index.js` from both its `src/`
and `dist/` directories. This module-to-module path works because the bridge
contains the entire repository, not individually linked families. No logger is copied.
This layout follows the current whole-repository rule; the operator's placement ruling
is pending.

## Verification

`npm test` builds strict TypeScript and runs 89 regression tests, including
the tmux and process-tree inventory states, the parent-chain bounds, external SIGTERM reporting, asynchronous and synchronous launch-error native codes,
field absence on ordinary exits and caller-initiated kills, early stdin closure,
sanitized diagnostics, direct-child termination fallback and logger cleanup failure
handling.
A disposable consumer with `rootDir=src` and `outDir=dist` compiled using only
the module declarations and ran through Axon's sanctioned script runner with exit 0.
This proves source and compiled-consumer correctness. Axon's build and startup against the
current module dists are proven in a scratch copy of Axon against live `ts/` (Axon
`npm run build`, 13 of 13 import gate modules load; daemon-startup and
daemon-process-acceptance tests 7 of 7). Those checks do not prove
uptake of the `signal` and `errorCode` diagnostics. The affected consumer is Axon's
`python-scope-analysis.ts`; its owner performs the consumer build, activation and
live proof. This module's passing dist tests establish source correctness only.
