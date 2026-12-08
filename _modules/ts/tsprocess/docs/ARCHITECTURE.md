# tsprocess architecture

`src/types.ts` defines the result and fixed limits.
`src/process.ts` owns spawn, capture, deadline and termination.
`src/index.ts` exports the API. Consumers load `dist/index.js` and `dist/index.d.ts`
through the `package.json` exports map; there is no root `index.ts`, and
`tests/dist-contract.test.mjs` fails if either tracked dist entry is missing or does not load.

`src/sessionbus.ts` exports `sessionBusEnvironment()` and `SESSION_BUS_VARIABLE`, the mirror of
`pyprocess.session_bus_environment()`. It returns `{DBUS_SESSION_BUS_ADDRESS: address}`: a
non-blank existing value wins, otherwise `unix:path=<XDG_RUNTIME_DIR or /run/user/<uid>>/bus`.
Reads go through tsconfig `getEnv`; it writes no environment and throws when a uid is needed and
`process.getuid` is absent. The exports are additive in `src/index.ts` and `dist/`.

`src/inventory.ts` exports `listTmuxPanes` and `processTreeSnapshot`, the mirrors of the pyprocess
inventory readers. Both run their command through `execFileWithInput` with a caller-supplied
environment and deadline, never retry, and return the system's answer without policy: a tmux
server that is down or has no socket, an unavailable listing, a malformed row and a failed `ps`
are distinct results, and none is returned as an empty inventory. `src/parent-chain.ts` exports
`inspectParentChain`, which reads procfs for the process's ancestors in its own OS account and
refuses with `ProcessInspectionError` when the ancestry exceeds its bound, cycles, moves during the
read, lacks ownership evidence or crosses a boot or pid namespace. tsidentity consumes all three
for managed tmux seat adoption and the refusal report.

The executor uses Node's native child-process API because this is the canonical
process family. It uses the canonical prebuilt tslogger directly for diagnostics.
No runtime directory discovery, configuration reader, credential reader or local
logging wrapper is introduced. Input guards enforce the executor's own contract.

On POSIX the command starts in a new process group. Timeout or combined-output
overflow sends SIGKILL to that group and closes captured streams. Node reaps the
direct child. The close event resolves the result once. Spawn errors and synchronous
argument errors resolve code 1. A timer never initiates a retry.

The native Node implementation currently inherits the service environment.
Unlike Python's broader `run_command`, this deliberately narrow API does not expose
environment, cwd, cancellation, retry or readiness options. Callers must not include
credentials in command arguments.

Build output mirrors `src/` under `dist/`; the sibling logger import retains
the same depth. Declaration files keep external source outside consumers' rootDir.
The tests execute built JS and cover exact output/result behavior, deadlines,
literal argv, output overflow, descendant pipe holders and logging failures.
