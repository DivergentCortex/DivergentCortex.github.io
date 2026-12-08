# tsidentity API

Everything below is exported from `src/index.ts`. Names are the camelCase of the pyidentity name.
SQL column keys in returned rows are unchanged. Every function that touches the database or the
listener returns a Promise.

| Export | pyidentity | Notes |
|---|---|---|
| `autoRegister(options)` | `auto_register` | Returns the agent id or `null`. The caught error is in `state.lastRefusal`. `connectFn` and `atomicWrite` default to the configured identity host. |
| `getProcessSeatId(state?, options)` | `get_process_seat_id` | Cached seat, else `autoRegister`. |
| `verifyProcessBinding(state?, options)` | `verify_process_binding` | Synchronous in-memory check. Throws `Error` on refusal. |
| `resetBindingState(state?)` | `reset_binding_state` | Async: waits up to 1 second for the listener. |
| `getBindingState()` | `get_binding_state` | The module's default state. |
| `canonicalize(agentId)` | `canonicalize` | Casefold and collapse separators. |
| `ConnectionBindingState` | `ConnectionBindingState` | Constructor takes field overrides. |
| `resolveCurrentProcess(serviceName, options)` | `resolve_current_process` | `serviceName: "connexon"` walks recorded parents. Other names use stdio attribution. |
| `bindingIsOpen(bindingId, options)` | `binding_is_open` | |
| `closeOpenBindingForReservation(id, options)` | `close_open_binding_for_reservation` | |
| `detachCurrentProcess(options)` | `detach_current_process` | |
| `BindingRefused` | `BindingRefused` | Fixed refusal codes as messages. Extends `Error`. |
| `runRecordedService(provider, options)` | `run_recorded_service` | Resolves exit status 0 or 1. Reports a refusal to `ident.binding` and, as `Server refused: {words} ({kind}).{detail}`, to stderr. `atomicWrite` defaults to the configured host. |
| `serveRecordedHost(projectPath, provider, options)` | `serve_recorded_host` | Adopts, awaits `serve()`, resolves the `binding_id`. Throws the refusal. In its `finally` it calls `closeBindingIfHostDead`; a closure failure logs the deferred-closure warning and does not replace the result. |
| `bootstrapParentHost(projectPath, provider, options)` | `bootstrap_parent_host` | Adoption with the retry window and the managed tmux seat branch. Resolves the attached row. |
| `refusalReport(error, options)` | `refusal_report` | Returns `[kind, detail]`. Detail carries category, reason, pid, the real `parent_chain` from tsprocess `inspectParentChain` (`unavailable (<error class>)` when it cannot be proven), the `unavailable_dependency` category and Secret Service hint for a tssecrets `BackendUnavailable`, and the `identity` category for `SeatAlreadyLive`. |
| `IDENTITY_CLAIM_VARIABLES` | `IDENTITY_CLAIM_VARIABLES` | Pass as `scrubEnvironment`. |
| `initIdentity(secretName, options)` | `init_identity` | `secretName` is a stored credential name, or null when the host passes `atomicWrite` and `connectFn`; an options object alone is also accepted. Throws `RangeError` for an empty name and `TypeError` when a name is given without `activeTtlSeconds`. Options: `atomicWrite`, `connectFn`, `releaseVersion`, `activeTtlSeconds`, `reservedAgents`, `notifySuppressVariables`, `settings`. Opens no connection. |
| `closeIdentity()` | `close_identity` | Forgets the configuration. |
| `identityDatabase()` | `identity_database` | The `tspostgres` `IdentityHost` of the configured name. Throws `IdentityNotInitialized` without a configured name. |
| `configuredAtomicWrite()` | `configured_atomic_write` | The explicit `atomicWrite`, else a function taking the identity host on each call, else `null`. |
| `configuredConnectFn()` | `configured_connect_fn` | The explicit `connectFn`, else a function taking the identity host on each call, else `null`. |
| `IdentityNotInitialized` | `IdentityNotInitialized` | An operation needed the configuration before `initIdentity` ran, or needed `activeTtlSeconds` and had none. |
| `IDENTITY_LOG_TARGETS` | `IDENTITY_LOG_TARGETS` | The eleven `ident.*` targets the module declares. |
| `openIdentityLogs(logName, options)` | `open_identity_logs` | `options.start` is required; `logsDirectory` and `includeBinding` are optional. Writes `<logName>.log`, `<logName>.presence.log` and `<logName>.reclamation.log` under the project's `logs` folder. Throws `RangeError` for a name with a separator or a `.log` suffix. |
| `lockGeneration(conn, agentId, leaseToken, projectPath)` | `lock_generation` | Locks and returns the exact reservation generation. Throws `ActivationRefused` with `generation_mismatch`, `inactive_generation` or `expired_generation`. |
| `ActivationRefused` | `ActivationRefused` | Extends `Error`. |
| `bindManagedHostOnConnection(conn, host, agentId, leaseToken, projectPath)` | `_bind_managed_host` | Resolves the `binding_id` on the caller's connection, taking no transaction of its own. A repeat bind of the same host and generation returns the existing id. Refuses `generation_already_bound` and `parent_generation_mismatch`. |
| `closeBindingIfHostDead(bindingId, options)` | `close_binding_if_host_dead` | Resolves `true` only when a dead host's binding was closed with its reservation released and presence recorded. A live host, a foreign owner, a closed binding, a stale generation and a refused release resolve `false`. An inspection error other than `ProcessNotRunning` throws. |
| `SeatAlreadyLive` | `SeatAlreadyLive` | Classification only; no TypeScript code raises it. |
| `getAgentInstanceReservation(agentId, includeAbandoned, options)` | `get_agent_instance_reservation` | Latest reservation row or `null`. |
| `releaseAgentInstance(agentId, leaseToken, options)` | `release_agent_instance` | Closes a live or pending reservation, records the departure, takes the agent offline and closes the open binding on one connection. |
| `announcePresence(conn, agent, joined, provenance)` | `announce_presence` | One joined or left thread row per presence transition. |
| `recordDeparture(conn, agentId, reservation, options)` | `record_departure` | Records a departure when the stored presence says the agent is present. |
| `markAgentOffline(conn, agentId)` | `mark_agent_offline` | Records the departure and sets the agent offline and inactive. Resolves the rows updated. |

Option objects replace Python keyword arguments: `conn`, `atomicWrite`, `connectFn`, `serviceName`,
`parentTransport`, `internalCredential`, `logTarget`, `readyTimeout` in seconds, `onBound`, `seat`.
`autoRegister` also accepts `projectPath`, which is unused, and `clientName`, which is the `client`
label in its log lines. The startup functions take `serve`, `source`, `scrubEnvironment`,
`atomicWrite`, `parentTransport` and `serviceName`. `refusalReport` takes `operation`, `source`,
`project`, `provider` and `bindingId`. `closeBindingIfHostDead`, `getAgentInstanceReservation` and
`releaseAgentInstance` take `conn` or `atomicWrite`, as `HostOptions`.

Types: `HostConnection`, `AtomicWrite`, `ConnectFn`, `ListenerConnection`, `ListenerNotification`,
`QueryResult`, `Row`, `HostOptions`, `ResolveCurrentProcessOptions`, `AutoRegisterOptions`,
`GetProcessSeatIdOptions`, `VerifyProcessBindingOptions`, `BootstrapParentHostOptions`,
`ServeRecordedHostOptions`, `RunRecordedServiceOptions`, `RefusalReportOptions`,
`InitIdentityOptions`.

`BindingRefused` messages: `no_recorded_process_binding`, `process_owner_mismatch`,
`process_changed`, `ambiguous_process_binding`, `process_ancestry_changed`,
`process_binding_mismatch`, `parent_generation_mismatch`, `reservation_generation_refused`,
`recorded_host_parent_cycle`, `recorded_host_parent_changed`, `recorded_host_parent_depth`,
`invalid_service_name`, `service_already_bound`. Startup adoption adds `invalid_provider`,
`no_launcher_recorded_identity` and the managed tmux refusals
`managed_process_inventory_invalid`, `managed_process_inventory_unavailable`,
`managed_process_inventory_changed`, `managed_process_inventory_cycle`,
`managed_process_inventory_depth`, `ambiguous_managed_pane`, `ambiguous_managed_reservation`,
`managed_enrollment_not_committed` and `managed_binding_not_visible`. `bindManagedHostOnConnection`
adds `generation_already_bound`. Admission also records the plain `Error` reasons
`caller_process_seat_mismatch`, `revocation_listener_not_confirmed` and
`binding_closed_before_listener_confirmed`.

Startup adoption also throws `TypeError` for a non-boolean `parentTransport`, `Error` with
`Host database connection or atomic_write context manager required` when no `atomicWrite` is
passed or configured, and tsprocess `ProcessInspectionError` when the stdio client cannot be
verified.

The source modules also export their internal helpers and constants for the tests.
`src/index.ts` does not export them, and consumers import only from the index.
