# tsidentity

tsidentity is the TypeScript implementation of Synapse identity for an MCP server. At startup it
adopts the identity a launcher recorded for the server's client, or refuses so the server does not
serve. Per connection it resolves the recorded process binding, attaches the calling process in
`agent_mcp_processes` with the server's release version, keeps a LISTEN connection open for
revocation, and checks the connection's identity in memory before each call. The rules are the
[shared contract](../../../docs/architecture/identity-contract.md).

tsidentity opens no transport and takes no identity from the environment. The host supplies either
a stored credential name (`initIdentity(secretName, ...)`), in which case the module takes its
identity host from [tspostgres](../../tspostgres/README.md) `getIdentityHost` on each use, or an
explicit Synapse connection or atomic-write wrapper and a connect function for the dedicated
LISTEN connection. The module resolves no credential itself: `tspostgres` does, through
`tssecrets`. Its child processes for identity are all run through tsprocess: `ss` when the
server's stdio is a Unix socket, and `tmux` and `ps` during managed tmux seat adoption.

## Scope

tsidentity implements these parts of [pyidentity](../../../py/pyidentity/docs/README.md) with the
same refusal codes, order of operations and log wording:

- Startup adoption: `runRecordedService`, `serveRecordedHost` and `bootstrapParentHost`, with the
  2 second retry window at 0.1 second intervals.
- Managed tmux seat adoption inside `bootstrapParentHost` (`adoption.py` managed branch): when no
  recorded host is found, the module lists tmux panes and the process tree through tsprocess,
  follows the path from the verified stdio client to a live pane, locks the pane session's
  reservation generation and binds the client to it with `bindManagedHostOnConnection`. The
  refusals are `managed_process_inventory_invalid`, `_unavailable`, `_changed`, `_cycle` and
  `_depth`, `ambiguous_managed_pane`, `ambiguous_managed_reservation`,
  `managed_enrollment_not_committed`, `managed_binding_not_visible` and `generation_already_bound`.
  An inventory that could not be read refuses; it is never read as absence.
- Dead-host closure after `serve()` returns: `serveRecordedHost` calls `closeBindingIfHostDead` in
  its `finally`. A confirmed-dead host's exact reservation generation is released, its presence
  departure recorded, its `agent_mcp_processes` row detached and its binding closed in one
  transaction. A failure logs the deferred-closure warning and never replaces the serve result.
- Admission: `autoRegister`, `verifyProcessBinding`, `resolveCurrentProcess`, the revocation
  listener, reset and detach.
- Release recording: `initIdentity(secretName, { releaseVersion })`, written to
  `agent_mcp_processes.release_version` at every attach.
- Configured identity host: `initIdentity(secretName, options)` names the stored credential once.
  `autoRegister`, `bootstrapParentHost`, `serveRecordedHost` and `runRecordedService` then default
  `atomicWrite` and `connectFn` to the `tspostgres` identity host, taken on each call.
- Identity logs: `IDENTITY_LOG_TARGETS` and `openIdentityLogs(logName, { start })`.
- Refusal report: `refusalReport` carries the real parent chain from tsprocess
  `inspectParentChain`, the `unavailable_dependency` category for a tssecrets `BackendUnavailable`
  with the Secret Service hint, and the `SeatAlreadyLive` classification.
- Log lines that name `agent_id`, `server`, `client` and `binding_id`, including the
  `revocation listener wait finished` info line and the refusal class recorded on `ident.binding`
  when admission is refused.

It attaches only to an open binding that already names a process in its resolved chain.

These parts of pyidentity are missing:

- The public `bind_managed_host(conn=, atomic_write=)` wrapper. Only `bindManagedHostOnConnection`,
  the counterpart of `_bind_managed_host`, is exported, and it runs on the caller's connection.
- The `SeatAlreadyLive` allocator. The class exists so a refusal from the control command is
  classified; the allocator that raises it runs in pyidentity's reservation transaction.
- Host effects, the roster and lease transport. Presence uses only `reservedAgents`,
  `notifySuppressVariables` and `activeTtlSeconds`.
- Launcher control, reservation allocation and enrollment, registration, activation, reclamation
  sweeps, leases and label resolution. Reservation release, the presence record and the generation
  lock exist only as the parts the closure and the managed binding call.

The consumer is Axon. Its MCP adapter calls `autoRegister` once in
`cortex-axon/mcp/connections/connection-binding.ts` with `serviceName: "axon"` and
`parentTransport: false`.

## Use

The consumer has one root `_modules` link to the modules repository and one `@modules/*` alias that
resolves `_modules/ts/*`. Use Node 22 or later. The host opens the identity log targets at startup
with `openIdentityLogs`, or opens `ident.binding` alone with `initLog`. Records for a declared
target are dropped until it is opened.

### Startup

A server its client starts directly calls `runRecordedService` from its entry point and exits with
the result. `identitySecretName` is the stored `<service>/<purpose>` name of the identity database
credential.

```typescript
import {
  IDENTITY_CLAIM_VARIABLES, initIdentity, openIdentityLogs, runRecordedService,
} from "@modules/tsidentity";

openIdentityLogs("axon.identity", { start: import.meta.url });
initIdentity(identitySecretName, { releaseVersion: "2026.11.14.0900", activeTtlSeconds: 90 });

process.exitCode = await runRecordedService("claude", {
  serviceName: "axon",
  source: "axon/server.ts:main",
  scrubEnvironment: IDENTITY_CLAIM_VARIABLES,
  serve: () => server.run(),             // awaited; runs only after adoption committed
});
```

`runRecordedService` resolves 0 after `serve()` returns. It resolves 1 when the identity is
refused: the refusal goes to `ident.binding` and to stderr as
`Server refused: {words} ({kind}).{detail}`, and `serve()` never runs. An error `serve()` throws
propagates unchanged. `provider` is one of `claude`, `codex`, `gemini`, `grok`. It is a log label
and never identity evidence.

Each adoption attempt runs in its own `atomicWrite` transaction and resolves in this order:

1. A recorded host in this process's parent chain.
2. Else the binding recorded for a process in the stdio client's chain. `parentTransport: false`
   (the `runRecordedService` default) reads this process's own stdio; `true` reads its OS parent's.
3. Else the managed tmux seat of the stdio client: a live pane on the client's process path whose
   session has a reservation is bound to the client in the same transaction.
4. Else wait 0.1 seconds and try again. After 2 seconds the refusal is
   `no_launcher_recorded_identity`.

A verification refusal, an unverifiable stdio client and a database error are not retried.
`serveRecordedHost` is the same call with the refusal thrown instead of reported, and
`bootstrapParentHost` is the adoption alone. After `serve()` returns or throws, `serveRecordedHost`
logs `Server stopped serving` and calls `closeBindingIfHostDead` on the adopted binding. It
resolves `false` and changes nothing while the host process lives. For a dead host it closes the
binding and releases the reservation generation. If that closure throws, a warning
`Binding closure after the server stopped was deferred` records the error class and the serve
result is unchanged.

### Release version and activation window

`initIdentity(secretName, { releaseVersion })` names the release once. Every attach then writes it
to `agent_mcp_processes.release_version` for this process's row, in the attach transaction. A host
that names none records nothing. A database without the column logs a Warning naming
`migrations/20261113_mcp_process_release_version.sql` and the attach still succeeds.

`activeTtlSeconds` is the heartbeat age in seconds after which a stored presence counts as expired.
`initIdentity` with a credential name throws `TypeError` when it is missing. A host that passes an
explicit `atomicWrite` instead of a credential name must also pass it: the presence record read by
the dead-host closure and the reservation release throws `IdentityNotInitialized` without it.

### Per connection

```typescript
import { initLog } from "@modules/tslogger";
import { autoRegister, verifyProcessBinding, getBindingState } from "@modules/tsidentity";

initLog("logs/ident.binding.log", false, "ident.binding");

// Once, when the MCP connection is established.
const seatId = await autoRegister({
  serviceName: "axon",
  parentTransport: false,              // the client started this process directly
  conn: synapseClient,                 // node-postgres style: query(text, values) -> { rows, rowCount }
  connectFn: async () => listenClient, // a connected client dedicated to LISTEN
});
if (seatId === null) throw new Error(String((getBindingState().lastRefusal as Error)?.message));

// On every tool call: in memory, no resolver call. Then apply the service's own authorization.
verifyProcessBinding(getBindingState(), { serviceName: "Axon" });
```

With `initIdentity(secretName, ...)` configured, `autoRegister` needs neither `conn` nor
`connectFn`: its connect function defaults to the identity host's `connectFn`, and its
transaction wrapper to the identity host's `atomicWrite`.

`autoRegister` returns the agent identifier or `null`. On `null` the caught error is in
`state.lastRefusal`. `verifyProcessBinding` throws an `Error` whose message names the reconnect
action. Refusals are never retried inside the module. A refusal is logged on `ident.binding` with
the fixed code, the `ProcessInspectionError` text, or the error class only, never driver text. After
the revocation listener confirms, an info line `revocation listener wait finished` records
`waited_ms` and `ready_timeout_ms`.

`serviceName` selects how the host is found. The exact value `connexon` walks this process's
parent links to a recorded host. Every other value attributes the stdio client, reading this
process's own stdio when `parentTransport` is false and its OS parent's stdio when it is true. The
default is true.

## Host contract

- `conn`: an object with `query(text, values)` resolving `{ rows, rowCount }`. Placeholders are
  `$1`, `$2`. Rows are keyed by SQL column name. node-postgres returns BIGINT as a string, and the
  rows tsidentity returns carry the integer columns as numbers.
- `atomicWrite`: `(work) => Promise` that runs `work(conn)` inside one transaction on a connection it
  supplies. It is used when no `conn` is passed. With neither, the one `initIdentity` configured is
  used: the explicit `atomicWrite` it was given, else the named identity host's. Without any, the
  call throws. Startup adoption takes `atomicWrite` only, because each retry needs its own
  transaction.
- `connectFn`: resolves a connected client with `query`, `on("notification" | "error" | "end")` and
  `end()`. node-postgres `Client` satisfies it. The module closes the client it was given. The
  default is the explicit one given to `initIdentity`, else the named identity host's.
- `logTarget`: a custom value must be a target the host declared or opened with `initLog` or
  `openIdentityLogs`. tslogger routes a record for an unopened name to its default target.

`openIdentityLogs(logName, { start })` opens the eleven `IDENTITY_LOG_TARGETS` into
`<project root>/logs/<logName>.log`, except `ident.presence` and `ident.reclamation`, which write
`<logName>.presence.log` and `<logName>.reclamation.log`. `start` is the host file (a path or its
`import.meta.url`) whose project root supplies the `logs` folder; `logsDirectory` names the folder
explicitly and `includeBinding: false` skips `ident.binding` when the host opened it itself. A
`logName` with a path separator or a `.log` suffix throws `RangeError`.

## Verification

From this family root, `npm ci` then `npm test` builds `src/` with the strict NodeNext compiler and
runs `tests/*.test.mjs` against `dist/`; the run of this revision passes 167 tests. The resolver
tests run against real procfs evidence of the test process and its parent with a scripted
database. The connection tests drive the real resolver through a fake LISTEN connection.
`managed-adoption.test.mjs` scripts the tmux and process inventories and the reservation rows for
each managed refusal. `host-lifecycle.test.mjs` covers the dead-host closure outcomes,
`runtime-config.test.mjs` the configured identity host (late binding, required
`activeTtlSeconds`, log targets), `service-bootstrap.test.mjs` the stderr wording and the refusal
report, and `admission-log.test.mjs` the admission log lines. The adoption tests that need a stdio
client run `tests/bootstrap-child.mjs` under a `python3` parent that holds the opposite ends of its
kernel pipes. `tests/parity.test.mjs` holds the cross-language canonicalize and digest expectations
shared with `py/pyidentity/tests/test_parity.py`, and compares the refusal sentences, retry
constants, providers and claim variables with the Python source files.

No test in this family runs against a real Synapse database or a live tmux server.

[API](TOOLS.md), [architecture](ARCHITECTURE.md), [index](INDEX.md), [history](CHANGELOG.md).
