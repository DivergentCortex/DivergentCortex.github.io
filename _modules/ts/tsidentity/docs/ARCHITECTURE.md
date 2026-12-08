# tsidentity Architecture

tsidentity implements the startup adoption, managed tmux seat adoption, dead-host closure,
admission, release recording and identity host configuration of `py/pyidentity`: the modules
`errors`, `resolver` and `connection`, `adoption`, `binding`, `generation`, `host_lifecycle`,
`presence` and `reservations` as far as the closure and the managed binding call them,
`service_bootstrap`, and `runtime`. It adds no resolution path or identity authority that those
modules do not have. The parts of pyidentity with no TypeScript counterpart are listed in the
[README](README.md#scope). Each runtime difference from the Python modules is listed below with
the TypeScript or Node fact that forces it.

Responsibilities, one module each, dependencies pointing down only:

- `src/index.ts`: the public exports.
- `src/service-bootstrap.ts`: `serveRecordedHost`, `runRecordedService`, `refusalReport`,
  `IDENTITY_CLAIM_VARIABLES`. Imports `adoption.ts`, `host-lifecycle.ts`, `seat-guard.ts`,
  `tsprocess`, `tssecrets` (for `BackendUnavailable`) and `tslogger`.
- `src/adoption.ts`: `bootstrapParentHost`, the managed tmux branch `adoptManagedTmux` and the
  retry constants. Imports the resolver, `binding.ts`, `generation.ts`, `runtime.ts`, `tsprocess`
  and `tslogger`.
- `src/binding.ts`: `bindManagedHostOnConnection`, the host lock and the binding insert.
  `src/generation.ts`: `lockGeneration`, `ActivationRefused`, `canonicalProjectPath`.
- `src/host-lifecycle.ts`: `closeBindingIfHostDead`. Imports `presence.ts`, `reservations.ts`,
  the resolver and `tsprocess`.
- `src/presence.ts`: the joined and left thread records, `announcePresence`, `recordDeparture`,
  `markAgentOffline`. `src/reservations.ts`: `getAgentInstanceReservation`,
  `releaseAgentInstance`. `src/seat-guard.ts`: `SeatAlreadyLive`.
- `src/connection.ts`: `ConnectionBindingState`, admission (`autoRegister`), the revocation listener,
  O(1) verification, reset. Imports the resolver, `runtime.ts`, `signal.ts`, `types.ts`, `tslogger`.
- `src/resolver.ts`: recorded-binding resolution, attachment, release recording, notification,
  detach. Imports `runtime.ts`, `tsprocess` and `tslogger`.
- `src/runtime.ts`: `initIdentity`, the configured `atomicWrite` and `connectFn`, the identity host
  from `tspostgres`, the release version, `activeTtlSeconds`, and `IDENTITY_LOG_TARGETS` with
  `openIdentityLogs`.
- `src/signal.ts`: `Signal`, `ListenerTask`, `joinWithTimeout`, the runtime's counterparts of
  `threading.Event`, `Thread.is_alive()` and `Thread.join(timeout)`.
- `src/types.ts`: the host contract. `src/errors.ts`: `BindingRefused`, the refusal sentences and
  the log text helpers.

tsprocess supplies `listTmuxPanes`, `processTreeSnapshot` (`inventory.ts`) and `inspectParentChain`
(`parent-chain.ts`), the counterparts of the pyprocess inventory readers and
`inspect_parent_chain`.

Sibling imports are `../../tsprocess/dist`, `../../tslogger/dist`, `../../tspaths/dist`,
`../../tspostgres/dist` and `../../tssecrets/dist`, which
resolve identically from `src/` and the emitted `dist/`. The families inside the modules
repository import each other this way. The `@modules/*` alias and the `_modules` link belong to
consuming projects. The package entry is `dist/index.js` through `package.json` `main` and
`types`. There is no root `index.ts`.

## Name map

| pyidentity | tsidentity |
|---|---|
| `errors.py` `BindingRefused` | `src/errors.ts` `BindingRefused` |
| `errors.py` `_REFUSAL_WORDS`, `_TYPE_WORDS`, `refusal_words` | `src/errors.ts` `REFUSAL_WORDS`, `TYPE_WORDS`, `refusalWords` |
| `resolver.py` `_failure_detail` | `src/errors.ts` `failureDetail` |
| `adoption.py` `bootstrap_parent_host` | `src/adoption.ts` `bootstrapParentHost` |
| `adoption.py` `_PROVIDERS`, `_RETRY_WINDOW_SECONDS`, `_RETRY_INTERVAL_SECONDS` | `src/adoption.ts` `PROVIDERS`, `RETRY_WINDOW_SECONDS`, `RETRY_INTERVAL_SECONDS` |
| `service_bootstrap.py` `serve_recorded_host` | `src/service-bootstrap.ts` `serveRecordedHost` |
| `service_bootstrap.py` `run_recorded_service` | `src/service-bootstrap.ts` `runRecordedService` |
| `service_bootstrap.py` `refusal_report` | `src/service-bootstrap.ts` `refusalReport` |
| `launcher_claim.py` `IDENTITY_CLAIM_VARIABLES` | `src/service-bootstrap.ts` `IDENTITY_CLAIM_VARIABLES` |
| `runtime.py` `init_identity`, `close_identity` | `src/runtime.ts` `initIdentity`, `closeIdentity` |
| `runtime.py` `is_initialized`, `configured_atomic_write`, `release_version` | `src/runtime.ts` `isInitialized`, `configuredAtomicWrite`, `releaseVersion` |
| `resolver.py` `_record_release_version` | `src/resolver.ts` `recordReleaseVersion` |
| `resolver.py` `_use_conn_or_tx` | `src/resolver.ts` `useConnOrTx` |
| `resolver.py` `_digest` | `src/resolver.ts` `digest` |
| `resolver.py` `_notify_binding_closed` | `src/resolver.ts` `notifyBindingClosed` |
| `resolver.py` `binding_is_open` | `src/resolver.ts` `bindingIsOpen` |
| `resolver.py` `close_open_binding_for_reservation` | `src/resolver.ts` `closeOpenBindingForReservation` |
| `resolver.py` `_owned` | `src/resolver.ts` `owned` |
| `resolver.py` `_unchanged` | `src/resolver.ts` `unchanged` |
| `resolver.py` `_find` | `src/resolver.ts` `find` |
| `resolver.py` `_recorded_parent_binding` | `src/resolver.ts` `recordedParentBinding` |
| `resolver.py` `_attach` | `src/resolver.ts` `attach` |
| `resolver.py` `resolve_current_process` | `src/resolver.ts` `resolveCurrentProcess` |
| `resolver.py` `detach_current_process` | `src/resolver.ts` `detachCurrentProcess` |
| `connection.py` `canonicalize` | `src/connection.ts` `canonicalize` |
| `connection.py` `_refusal_detail` | `src/connection.ts` `refusalDetail` |
| `connection.py` `ConnectionBindingState` | `src/connection.ts` `ConnectionBindingState` |
| `connection.py` `_stop_listener` | `src/connection.ts` `stopListener` and `closeListenerConnection` |
| `connection.py` `get_binding_state` | `src/connection.ts` `getBindingState` |
| `connection.py` `reset_binding_state` | `src/connection.ts` `resetBindingState` |
| `connection.py` `verify_process_binding` | `src/connection.ts` `verifyProcessBinding` |
| `connection.py` `_listen_for_binding_revocation` | `src/connection.ts` `listenForBindingRevocation` |
| `connection.py` `auto_register` | `src/connection.ts` `autoRegister` |
| `connection.py` `get_process_seat_id` | `src/connection.ts` `getProcessSeatId` |
| `adoption.py` managed tmux branch of `bootstrap_parent_host` | `src/adoption.ts` `adoptManagedTmux` |
| `binding.py` `_bind_managed_host`, `_store`, `_lock_host` | `src/binding.ts` `bindManagedHostOnConnection`, `store`, `lockHost` |
| `generation.py` `lock_generation`, `ActivationRefused`, `canonical_project_path` | `src/generation.ts` `lockGeneration`, `ActivationRefused`, `canonicalProjectPath` |
| `host_lifecycle.py` `close_binding_if_host_dead` | `src/host-lifecycle.ts` `closeBindingIfHostDead` |
| `presence.py` `announce_presence`, `record_departure`, `mark_agent_offline` | `src/presence.ts` `announcePresence`, `recordDeparture`, `markAgentOffline` |
| `reservations.py` `get_agent_instance_reservation`, `release_agent_instance` | `src/reservations.ts` `getAgentInstanceReservation`, `releaseAgentInstance` |
| `seat_guard.py` `SeatAlreadyLive` | `src/seat-guard.ts` `SeatAlreadyLive` |
| `runtime.py` `identity_database`, `configured_connect_fn`, `open_identity_logs`, `IDENTITY_LOG_TARGETS` | `src/runtime.ts` `identityDatabase`, `configuredConnectFn`, `openIdentityLogs`, `IDENTITY_LOG_TARGETS` |

Capabilities tsidentity takes from other families:

| pyidentity dependency | counterpart |
|---|---|
| `pylogger.declare_target`, `init_log` | `tslogger` `declareTarget`, `initLog` |
| `pyprocess.list_tmux_panes`, `process_tree_snapshot` | `tsprocess` `listTmuxPanes`, `processTreeSnapshot` |
| `pyprocess.inspect_parent_chain` | `tsprocess` `inspectParentChain` |
| `pypostgres.get_identity_host` | `tspostgres` `getIdentityHost` |
| `pysecrets.BackendUnavailable` | `tssecrets` `BackendUnavailable` |
| `pyprocess.ProcessLink`, `inspect_process_link` | `tsprocess` `ProcessLink`, `inspectProcessLink` |
| dataclass `==` and `isinstance` on `ProcessIdentity` and `ProcessLink` | `tsprocess` `sameProcess`, `isProcessIdentity` |
| `pyprocess.inspect_stdio_client`, `StdioClient` | `tsprocess` `inspectStdioClient`, `StdioClient` |

## Runtime differences

Every functional difference in the shared surface and the TypeScript or Node runtime fact that forces it.

1. **Async.** Every database, listener and stdio-attribution function returns a Promise
   (`resolveCurrentProcess`, `bindingIsOpen`, `closeOpenBindingForReservation`,
   `detachCurrentProcess`, `autoRegister`, `getProcessSeatId`, `resetBindingState`,
   `inspectStdioClient`). Forced by: node-postgres is Promise-based, and a child process runs through
   `tsprocess` `execFileWithInput`, which resolves on a Promise. `verifyProcessBinding` stays
   synchronous (O(1), no I/O).
2. **Names.** snake_case becomes camelCase (functions, option names, state fields); SQL column keys in
   rows are unchanged (api-standards Rule 0). Private helpers drop their leading underscore and are
   exported from their module for tests but not from `index.ts`. Keyword-only arguments become one
   options object. Forced by: JavaScript has no keyword arguments, and camelCase is the TypeScript
   convention.
3. **Host connection.** `conn.execute(sql, params).fetchone()` becomes `conn.query(text, values)`
   resolving `{ rows, rowCount }`, with positional `$n` placeholders instead of `%s`. Forced by: the
   Node PostgreSQL client is node-postgres, which has no `execute` or cursor and uses `$n`.
4. **Transaction wrapper.** `with atomic_write() as conn:` becomes `atomicWrite(work)`. Forced by:
   JavaScript has no context-manager protocol.
5. **Revocation listener.** psycopg's blocking `conn.notifies()` generator on a daemon thread becomes
   node-postgres `notification`, `error` and `end` events awaited on a Promise; the handlers attach
   before `LISTEN` so no notification is missed, and `error` or an unrequested `end` count as the
   failure psycopg raises from `notifies()`. The `notification` handler stops after the first matching
   or stopping notification, as `return` leaves the `notifies()` loop, so a second matching
   notification in the same batch is neither logged nor passed to `onRevoked` again. `connect_fn()`
   returning an unentered context manager becomes `connectFn()` returning a connected client. Forced
   by: node-postgres is event-driven and a Node process has no second thread to block.
6. **Thread, Event, join.** `threading.Thread` becomes `ListenerTask` (a Promise plus `isAlive()`),
   `threading.Event` becomes `Signal`, `Thread.join(timeout=1.0)` becomes `joinWithTimeout(task, 1000)`,
   and `reset_binding_state` is async because the join is awaited. The `thread is not
   current_thread()` guard is omitted. Forced by: a Promise has no liveness query, Node has no
   `threading` module and no thread identity, and a self-await is bounded by the same 1 second timeout.
7. **Connection close.** `conn.close()` (synchronous) becomes `conn.end()` (a Promise) run through
   `closeListenerConnection`: bounded to 1 second, a failure or timeout logs a Warning by class and
   `binding_id`, and nothing is re-thrown. The listener also closes the connection it was handed in
   its `finally`. Forced by: `end()` can hang where `close()` cannot, and Python releases a connection
   it never entered through garbage collection, which Node does not do deterministically.
8. **Listener crash record.** `autoRegister` logs one Error line if the listener Promise rejects.
   Forced by: an unhandled rejection ends a Node process, while an exception in a Python thread only
   prints a traceback and ends that thread.
9. **BIGINT.** Every row the resolver reads passes through `numericRow`, which converts the integer
   columns (`binding_id`, `reservation_id`, `pid`, `start_ticks`, `ppid`, `real_uid`, `effective_uid`,
   `parent_start_ticks`) to numbers, so the rows `find` and `attach` return, the `mcp_processes` list
   and `binding_id` in state carry ints as pyidentity's do. Forced by: node-postgres returns BIGINT as
   a string where psycopg returns an int.
10. **Exception classes.** `BaseException`, `Exception`, `ValueError`, `RuntimeError`, `OSError`,
    `psycopg.Error` and `BindingRefused` are `Error` or a subclass, so `errorType` in a log line reads
    `Error` where Python reads `ValueError` or `RuntimeError`. `autoRegister`'s catch tuple is every
    `Error` except `TypeError`, `ReferenceError`, `SyntaxError`, `EvalError` and `URIError`, the
    programming-error classes Python lets escape. The listener boundary (`except Exception`) catches
    every thrown value. Forced by: JavaScript has one throwable root and no class split for these.
11. **Process records.** `ProcessIdentity` / `ProcessLink` are structural interfaces with camelCase
    properties, so `==` and `isinstance` become `sameProcess` and `isProcessIdentity`, and
    `resolver.ts` maps each SQL column to its property (`HOST_FIELDS`). Forced by: JavaScript objects
    compare by reference and have no dataclass types.
12. **Small runtime calls.** `hmac.compare_digest` is `crypto.timingSafeEqual` behind a length check;
    `time.monotonic()` and `{:.3f}` are `performance.now()` and `toFixed(3)`; `os.getuid()` is
    `process.getuid()`. Forced by: the Node standard library.
13. **Log text.** The log lines have the wording and fields of the Python lines: `agent_id`,
    `server`, `client`, `binding_id`, the release, and the refusal in plain words from
    `refusalWords`. They follow item 10 for `errorType`, and `source=connection.ts:autoRegister`
    names the TypeScript source. A missing value prints `None` and a boolean prints `True` or
    `False`, as a Python f-string does. The `Identity host configured` line lists `replaced`,
    `named_credential`, `atomic_write`, `reserved_agents` and `release`. The refusal reason on
    `ident.binding` is the fixed code, the `ProcessInspectionError` text (fixed wording in
    tsprocess, naming the failed evidence check), or the error class; driver text never reaches it.
14. **`ss` via `tsprocess`.** `run_command(["ss", "-xneH"], ...)` becomes `execFileWithInput` with the
    same 5 second timeout, 8 MiB limit and `PATH=/bin:/usr/bin`; a timeout or overflow is reported as
    the same `ProcessInspectionError` instead of `ProcessTimeout` or `ProcessOutputLimit`. Forced by:
    `execFileWithInput` reports a failure on its result rather than throwing; both paths end as an
    admission refusal.
15. **`tslogger` unopened targets.** pylogger raises `RuntimeError` for a target that was never
    declared or initialized. tslogger routes the record to its default target. This is tslogger
    behavior and is not forced by the Node runtime. It reaches tsidentity only when a host passes
    a `logTarget` it never opened.

16. **Identity configuration.** `init_identity(secret_name, *, active_ttl_seconds, ...)` opens its
    identity host through pypostgres. `initIdentity(secretName, options)` takes the host from
    tspostgres `getIdentityHost` on each call of `configuredAtomicWrite` and `configuredConnectFn`,
    so a `closeHosts()` between taking the function and running it reaches the current host.
    `secretName` may also be null or an options object alone, for a host that passes its own
    `atomicWrite` and `connectFn`; `activeTtlSeconds` is then optional at startup and a presence
    read without it throws `IdentityNotInitialized`. Python has one required `active_ttl_seconds`.
    Forced by: JavaScript has no keyword-only parameters, and the existing host passes its own
    connection wrappers.
17. **Retry timing.** `time.monotonic()` and `time.sleep()` become `performance.now()` and an
    awaited `setTimeout`. The window, the interval and the loop are the same: an attempt, then a
    sleep of the interval or the remaining window, and `no_launcher_recorded_identity` once nothing
    remains. `serve` may return a Promise and is awaited.
18. **Managed binding entry point.** pyidentity's `bind_managed_host(conn=, atomic_write=)` opens a
    transaction when given none. tsidentity exports only `bindManagedHostOnConnection`, the
    counterpart of `_bind_managed_host`, which runs on the caller's connection. The only caller,
    `adoptManagedTmux`, already holds the adoption transaction. Its `inventoryEnv` argument is the
    complete environment of the `tmux` and `ps` commands and defaults to
    `PATH=/bin:/usr/bin`, `LC_ALL=C`; only a test passes another.
19. **Presence template validation.** `presence.ts` tests a stored template against the settings
    definition's `validation_regex` with a JavaScript `RegExp` (`^(?:pattern)$`, dotall), where
    pyidentity uses Python `re`. A pattern that Python accepts and JavaScript cannot compile throws
    `SyntaxError` from `announcePresence` rather than falling back to the built-in text, which
    fails the closure transaction that called it. Forced by: the two regular-expression dialects
    differ.
20. **Parts not implemented.** The public `bind_managed_host` wrapper, the `SeatAlreadyLive`
    allocator, host effects, roster and lease transport, launcher control, enrollment, registration,
    activation and reclamation sweeps. Each is listed in the [README](README.md#scope). None is
    replaced by a weaker check.

Not yet covered by a test: the 64-hop `recorded_host_parent_depth` refusal, which needs 64 real
ancestors; every other refusal code tsidentity raises has a test.
