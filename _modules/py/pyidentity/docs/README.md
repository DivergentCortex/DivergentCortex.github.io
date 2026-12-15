# pyidentity

pyidentity is the Python implementation of Synapse agent identity. It records which agent a
process belongs to, lets an MCP server adopt that record, and refuses every call once the record
is closed.

The record lives in the Synapse database. A launcher writes a reservation and a process binding
before the client starts. Each MCP server then attaches its own process to that binding, keeps a
revocation listener open, and checks its binding before each protected call. Nothing in the
module reads identity from an environment variable, a tool argument or a client name.

The rules both language implementations follow are in the
[identity contract](../../../docs/architecture/identity-contract.md). The module layout and
invariants are in [ARCHITECTURE.md](ARCHITECTURE.md).

## Terms

| Term | Meaning |
|---|---|
| Seat | The stable logical identity of an agent in a project, named by a `seat_key`. |
| Reservation | One row of `agent_instance_reservations`: one concrete runtime instance of a seat. Its states are `pending`, `live`, `closed` and `abandoned`. |
| Generation | One reservation row together with its internal `lease_token`. The generation digest is the SHA-256 hex digest of the token. A relaunch that reuses the row starts a new generation. |
| Host | The client process a launcher recorded, for example the provider CLI in a tmux pane or a desktop app. |
| Binding | One row of `agent_process_bindings`: a host process tied to one generation. It is open while `closed_at` is null. |
| Attachment | One row of `agent_mcp_processes`: an MCP server process attached to a binding under its server name. |

## Loading

A consuming project reaches the module through its `_modules` link, with `_modules/py` on the
import path.

```python
from pypaths import add_module_path
add_module_path()

import pyidentity
```

pyidentity imports pyconfig, pylogger, pypaths, pyprocess, pypostgres and pysecrets from the same
tree, and psycopg.

## Host configuration

A process configures the module once at startup. Importing pyidentity configures nothing and
opens no connection.

### init_identity

```python
def init_identity(secret_name: str, *, host: Any = None, active_ttl_seconds: int,
                  reserved_agents: Mapping[str, str] | None = None,
                  roster_globs: Iterable[str] | None = None,
                  lease_transport: Callable[[dict[str, Any], Mapping[str, str]],
                                            dict[str, Any]] | None = None,
                  caller_variable: str | None = None,
                  canonical_ids_variable: str | None = None,
                  notify_suppress_variables: Iterable[str] = (),
                  settings: Any = None,
                  release_version: str | None = None) -> None:
```

| Argument | Meaning |
|---|---|
| `secret_name` | The pysecrets name of the identity database credential. The module never sees a DSN. |
| `host` | The host's effects object, or `None`. See [Host effects](#host-effects). |
| `active_ttl_seconds` | The presence freshness window used by the seat guard and by reclamation. |
| `reserved_agents` | System agent ids mapped to display names. Registration pins them to project `/system` and role `system`, and presence never announces them. |
| `roster_globs` | Agent definition file globs for label resolution. `None` selects `default_roster_globs()`. The roster loads on first use. |
| `lease_transport` | The host's launcher transport for `establish_lease` and `release_lease`. |
| `caller_variable` | An environment variable that names the caller in seat guard log lines and refusal text. It is a display label and never identity evidence. |
| `canonical_ids_variable` | An environment switch for roster canonicalization, read on each call. The values `0`, `false` and `no` turn it off. |
| `notify_suppress_variables` | Environment variables whose presence marks a test run and suppresses the presence notification, beside `PYTEST_CURRENT_TEST`. |
| `settings` | A `pypostgres.PostgresSettings` for the identity pool. `None` selects the pypostgres defaults. |
| `release_version` | The release this process loaded at startup. Each attachment records it in `agent_mcp_processes.release_version`. |

A second call replaces the configuration. `close_identity()` forgets it.

### Database access

pyidentity owns no pool and no credential. When an operation receives neither `conn` nor
`atomic_write`, it opens one transaction on the pypostgres identity host for `secret_name`. That
host is `pypostgres.get_identity_host(secret_name, settings=settings)`, opened on first use. See
[pypostgres](../../pypostgres/docs/README.md#identity-host-interfaces).

Every database operation accepts the caller's own context instead:

- `conn` runs the operation on the caller's open connection, inside the caller's transaction.
- `atomic_write` is a callable that returns a context manager yielding one connection inside one
  transaction. The operation opens exactly one such transaction.
- `identity_transaction()` returns one transaction of the configured identity host. A host passes
  its connection as `conn=` to several operations so they commit or roll back together.

An operation called before `init_identity` with neither argument raises `ValueError`. Connections
must return dictionary rows.

The revocation listener needs a second kind of connection. `connect_fn` is a callable that returns
a context manager yielding one direct autocommit connection. `auto_register` requires the caller
to pass it. `watch_binding` defaults it to the configured identity host.

### open_identity_logs

```python
def open_identity_logs(log_name: str, *, start: str, include_binding: bool = True) -> None:
```

Opens every target in `IDENTITY_LOG_TARGETS`. `log_name` is a pylogger log name such as
`connexon.identity`. `start` is the host's `__file__`, whose project supplies the logs folder.
`include_binding=False` skips `ident.binding` for a host that opens that target itself. See
[Logs](#logs).

### Host effects

A host with application policy passes one object as `host`. The module calls it through three
protocols, always on the connection of the identity transaction.

| Protocol | Members | Used by |
|---|---|---|
| `ReservationEffects` | `ensure_project(conn, project_path)` | `reserve_agent_instance` |
| `RegistrationEffects` | `ensure_project(conn, project_path)`, `prepare_presence(conn, agent_id, project_path) -> dict`, `complete(conn, agent_id, project_path, *, persisted_role, incoming_role, presence) -> int \| None` | `register_agent_identity`, `activate_launch_identity` |
| `ControlHost` | `reservation_effects`, `registration_effects`, `active_ttl_seconds`, `runtime_markers() -> tuple[str \| None, int]`, `provider_session(request, project_path) -> dict`, `after_bind(conn, request, binding_id)` | `handle_control` |

`prepare_presence` returns a mapping that carries `preserve_awaiting_operator` and is passed back
to `complete`. `complete` returns the project's active session id or `None`.

With `host=None` these operations raise `IdentityHostRequired`: `reserve_agent_instance`,
`register_agent_identity`, `activate_launch_identity`, and the control actions `enroll`,
`provider_session` and a `bind` that carries `launch_id`. Every other operation runs against the
identity database alone.

### Hosts

| Host | Configuration | Host object | Identity log |
|---|---|---|---|
| Synapse | `configure_identity()` in `synapse/src/data/pyidentity_host.py` | `SynapseIdentityHost` | `synapse.identity` |
| Connexon | `main()` in `mcp/connexon/connexon/server.py` | none | `connexon.identity` |
| Conduxon | `main()` in `mcp/conduxon/conduxon/server.py` | none | `conduxon.identity` |
| Memexon | `main()` in `mcp/memexon/synapse_source/server.py` | none | `memexon.identity` |

Synapse also passes `reserved_agents` and `lease_transport`. The three MCP servers pass
`release_version`.

## Launcher establishment

Identity is established before the client starts, and only by a launcher. A launcher sends one
JSON request to the host's control entry. Synapse's entry is
`python -m data.process_binding_cli control`, which reads the request from stdin, removes
`IDENTITY_CLAIM_VARIABLES` from its environment, and prints the JSON answer of `handle_control`.

```python
def handle_control(request: dict[str, Any], *, host: ControlHost | None = None,
                   atomic_write: Any | None = None) -> dict[str, Any]:
```

`request["action"]` selects the operation. `host` and `atomic_write` default to the configured
host. An unknown action raises `BindingRefused("unknown_control_action")`.

| Action | Request fields | Answer |
|---|---|---|
| `enroll` | `seat_key`, `project_path`, `role`. Optional: `model_provider`, `tmux_session`, `session_id`, `lease_seconds` with default 120, `job_launch`, `launched_by`, `launch_mechanism`, `launch_operation_id`, `display_name`, `lifecycle`, `persona`, `bind_parent`. | `agent_id`, `lease_token`, `reservation_id`, `instance_no`, `tmux_session`, `project_path` |
| `bind` | `agent_id`, `lease_token`, `project_path`. Optional: `child_pid`, `launch_id`. | `ok`, `binding_id` |
| `inspect` | `agent_id`, `lease_token`, `project_path` | `reservation_id`, `generation`, `binding_pending` |
| `resolve` | `service_name`. Optional: `expected_project`, `expected_generation`, `include_persona`. | `ok`, `identity` |
| `release` | `agent_id`, `lease_token`. Optional: `release_outcome`, `release_mechanism`, `release_reason`. | `ok`, and `already_closed` when no pending or live generation matched |
| `provider_session` | `project_path` and the host's own fields | The answer of `ControlHost.provider_session` |

### enroll

`enroll` first sweeps the bindings of dead hosts. It then runs in one transaction:

1. `reserve_agent_instance` allocates the reservation for `seat_key`.
2. `activate_launch_identity` registers the agent row and makes the reservation live.
3. A `persona` field is written to the agent row. A write that does not update exactly one row
   raises `BindingRefused("persona_update_not_recorded")`.
4. `bind_parent` binds the OS parent of the control process as the host.

A launcher that execs the client in its own process sends `bind_parent`. The shell keeps its PID
and becomes the client.

### bind

`bind` ties a host process to the enrolled generation through `bind_managed_launch`. The host is
never taken from the request alone.

- Without `child_pid`, the host is the pane process of the reservation's own tmux session, read
  with `tmux display-message`. A failed read raises `BindingRefused("launch_pane_not_verified")`.
- With `child_pid`, that process must be a direct child of the control process's OS parent.
  Otherwise the bind raises `BindingRefused("launch_child_not_owned_by_controller")`.
- A reservation that is not pending or live for the given agent, token and project raises
  `BindingRefused("launch_control_generation_refused")`.

Binding the same host to the same generation again returns the existing `binding_id`. A `bind`
that carries `launch_id` also calls `ControlHost.after_bind` in the same transaction.

## MCP server adoption

An MCP server adopts the recorded identity in its own entry point. The order in `main()` is:

1. Open logs, including `open_identity_logs`.
2. Report the release through `pymcp.set_server_version`.
3. Name the database credential for pypostgres and call `init_identity`.
4. End with `run_recorded_service` and exit with its status.

### run_recorded_service

```python
def run_recorded_service(provider: str, *, service_name: str, serve: Callable[[], None],
                         source: str, atomic_write: Any | None = None,
                         scrub_environment: Iterable[str] = (),
                         parent_transport: bool = False) -> int:
```

The function removes each name in `scrub_environment` from the process environment, adopts the
recorded host through `bootstrap_parent_host`, runs `serve()`, and returns 0 after `serve()`
returns.

When adoption is refused, `serve()` never runs and the function returns 1. The refusal is written
to `ident.binding` and to stderr. Stdout stays the MCP transport. An exception raised by `serve()`
propagates unchanged.

After `serve()` returns, the function calls `close_binding_if_host_dead` for the adopted binding.
A server that stops while its client is still running leaves the binding open, so a reconnected
server attaches to it again.

| Argument | Meaning |
|---|---|
| `provider` | One of `claude`, `codex`, `gemini` or `grok`. It is a log label and never identity evidence. Any other value refuses `invalid_provider`. |
| `service_name` | The server's own name. Its attachment is recorded under this name. |
| `serve` | The callable that runs the transport until the client disconnects. |
| `source` | Text that names the entry point in the refusal record, for example `conduxon/server.py:main`. |
| `scrub_environment` | Variable names to remove before adoption. The servers pass `IDENTITY_CLAIM_VARIABLES`. |
| `parent_transport` | `False` when the client started this process directly. `True` when a launcher process that interposes its own pipes sits between them. |

`serve_recorded_host` is the same operation without the refusal report. It raises on refusal and
returns the adopted `binding_id`.

### bootstrap_parent_host resolution order

```python
def bootstrap_parent_host(project_path: str, provider: str = "codex", *,
                          atomic_write: Any | None = None,
                          parent_transport: bool = True,
                          service_name: str = "bootstrap") -> dict[str, Any]:
```

Each attempt runs in its own transaction with `lock_timeout` set to 10 seconds.

1. Recorded host in the parent chain. The module reads the open bindings recorded for this boot,
   PID namespace and effective UID, then walks this process's parent links inside its OS account,
   at most 64 hops. A parent that is a recorded host supplies the binding. Desktop apps resolve
   here.
2. Recorded host in the stdio chain. `pyprocess.inspect_stdio_client` attributes the MCP stdio to
   the client process. An open binding for a process in that chain supplies the binding.
3. Managed tmux seat. The module lists tmux panes, follows the process tree from the stdio client
   up to a pane, and reads the reservation whose `tmux_session` is that pane's session. The
   reservation must be `live`. The module binds the stdio client as the host of that generation.
   Managed seats resolve here.
4. No match. The attempt releases its transaction and retries every 0.1 seconds for 2.0 seconds.
   The function then raises `BindingRefused("no_launcher_recorded_identity")`.

A match attaches this process under `service_name` and returns the
[binding schema](#returned-binding-schema). Adoption never allocates a reservation. `project_path`
does not select identity.

Every process read is checked again before the result is used. The process must be owned by this
OS account, and its PID, start ticks and parent must be unchanged. A verification refusal is not
retried.

### auto_register

```python
def auto_register(
    seat: str | None = None,
    project_path: str | None = None,
    client_name: str | None = None,
    *,
    service_name: str = "connexon",
    state: ConnectionBindingState | None = None,
    parent_transport: bool = True,
    conn: Any | None = None,
    atomic_write: Any | None = None,
    connect_fn: Callable[[], Any] | None = None,
    log_target: str = "ident.binding",
    ready_timeout: float = 5.0,
    on_bound: Callable[[str], None] | None = None,
    verified_binding_effect: VerifiedBindingEffect | None = None,
) -> str | None:
```

A server calls `auto_register` once per MCP connection with one `ConnectionBindingState`. It
returns the agent id, or `None` on refusal with the caught exception in `state.last_refusal`.

1. A state that already holds `seat_id` returns it.
2. `state.generation` advances. This attempt owns that generation.
3. `resolve_current_process(service_name, internal_credential=True, ...)` finds the binding and
   attaches this process.
4. When `seat` is given, its canonical form must equal the canonical recorded agent id. A
   mismatch refuses `caller_process_seat_mismatch`.
5. A daemon thread opens `connect_fn()` and runs `LISTEN process_binding_events`.
6. The call waits `ready_timeout` seconds for the listener to confirm. No confirmation refuses
   `revocation_listener_not_confirmed`. A listener that failed refuses with its own exception.
7. `binding_is_open` confirms the binding was not closed between step 3 and step 6. A closed
   binding refuses `binding_closed_before_listener_confirmed`.
8. An optional `verified_binding_effect` runs only after those checks. A new transaction locks
   the same binding and reservation, compares the stored and retained generation digests, and
   locks the agent row. It passes the verified `agent_id`, recorded `persona` and `role`,
   `reservation_id`, `binding_id` and generation digest to the effect, never the lease token.
   A refused binding, a failed effect or a listener failure during the effect rolls it back.
   An effect requires `atomic_write` rather than a caller-owned `conn`.
9. The state receives `binding_id`, `reservation_id`, `launch_token`, `project_path`, `seat_id`
   and `bound_os_pid`. `on_bound(seat_id)` runs when given.

`project_path` is accepted and unused. `client_name` appears in log lines only. A missing
`connect_fn` refuses admission.

`service_name` selects how step 3 finds the host. The exact value `connexon` walks this process's
parent links to a recorded host. Every other value attributes the stdio client, reading this
process's own stdio when `parent_transport=False` and its OS parent's stdio when
`parent_transport=True`.

`get_process_seat_id` returns the seat in the state, or calls `auto_register`.

### verify_process_binding

```python
def verify_process_binding(
    state: ConnectionBindingState | None = None,
    *,
    service_name: str = "Connexon",
    log_target: str = "ident.binding",
) -> None:
```

A server calls this before each protected tool call. It reads memory only and makes no database
call. It raises `ValueError` when any of these holds:

- `state.revoked` is true.
- `state.seat_id` is not set.
- `state.bound_os_pid` is not this process.
- The listener thread is absent or dead.

`service_name` is display text in the refusal. The server applies its own authorization after
this check.

### Revocation listener

Closing a binding sends `pg_notify('process_binding_events', '<binding_id>')` inside the closing
transaction. The listener thread of each attached server receives it and sets `state.revoked`.

- A listener failure of any kind sets `state.revoked` and stores the exception in
  `state.last_refusal`.
- A revoked state stays revoked. The server refuses every protected call until the MCP server is
  reconnected. The new server process attaches to the binding when the binding is still open.
- Each listener thread carries the generation it started with. After `reset_binding_state` or a
  later `auto_register` attempt advances `state.generation`, an older thread stops and writes
  nothing to the state.
- Stopping a listener closes its connection and joins the thread for 1.0 second.

### Detach

```python
def detach_current_process(*, conn: Any | None = None, atomic_write: Any | None = None) -> None:
```

Sets `detached_at` on this process's attachment row. A server calls it when its transport ends.
The binding and the reservation stay as they are.

## Reservations and generations

`reserve_agent_instance` allocates a reservation before any client process exists. It holds the
seat lock, abandons expired pending rows, and applies the seat guard.

- A persistent seat has one pending or live reservation per project. A second launch raises
  `SeatAlreadyLive`. A live reservation whose generation proof returns `matches=False` is
  abandoned first, and the launch proceeds.
- A review or stage job passes `job_launch=True`, which skips the seat guard.
- A job that passes its `session_id` resumes its own reservation once the earlier holder is
  proven gone.
- Instance numbers increase per seat and are never reused. Instance 1 uses the seat key as its
  agent id. Later instances carry `-i<N>-` before the provider token.

The reservation starts `pending` with a lease of `lease_seconds`. `activate_launch_identity` or
`finalize_agent_instance` makes it `live`. `release_agent_instance` closes it.
`abandon_agent_instance` abandons a pending launch that never went live.

| Operation | Effect |
|---|---|
| `lock_generation` | Locks the exact reservation row `FOR UPDATE`. Raises `ActivationRefused` with `generation_mismatch`, `inactive_generation` or `expired_generation`. |
| `get_live_generation` | Reads `reservation_id`, `agent_id`, `project_path` and `generation_digest` of the agent's live reservation. It never returns the token. |
| `inspect_launch_generation` | Looks for the provider CLI of this generation in the reservation's tmux pane. |
| `inspect_live_generation` | Runs the same proof with the live reservation's own token, which stays inside the module. |
| `lock_receipt_generation` | Locks the generation a provider receipt claims. Raises `ReceiptGenerationRefused` on a mismatch. |
| `verify_launch_token`, `lookup_launch_token` | Answer which reservation a launch token belongs to. A token is a reservation lookup key and never MCP admission. |

Generation proof returns a mapping with `matches` and `reason`. `True` proves the generation is
running. `False` carries a reason the caller may treat as absence. `None` means the evidence was
unavailable and proves nothing.

Release, abandonment and shutdown close the reservation's open binding on the same connection as
the reservation change. The two commit or roll back together.

Set-based consumers compose the SQL fragments `generation_digest_sql`, `open_binding_sql`,
`live_reservation_sql` and `live_binding_sql` instead of restating the rules.

## Presence and reclamation

### Presence

An identity change that changes whether an agent is present records one joined or left event on
the project thread, in the same transaction. The record is one `thread_messages` row typed by its
`lifecycle_*` columns.

- `announce_presence` writes one event per transition. The newest recorded event decides whether
  the transition already happened.
- `record_departure` runs inside release, abandonment, shutdown and reclamation, before the agent
  row is set offline.
- `mark_agent_offline` records the departure and sets the agent offline and inactive. Archived
  and deregistered agents keep their lifecycle.
- A missing actor, mechanism or reason stays unknown. The module never guesses one.
- Reserved agents and agents with no project or with project `/system` are never announced.

The module reads three kinds of state on the same connection, each inside a savepoint:

| State | Source | When unreadable |
|---|---|---|
| Visibility switch | Setting `announce.presence.specialists` or `announce.presence.reviewers`, as the global override in `settings_overrides`, else the default in `settings_definitions` | `PRESENCE_ANNOUNCE_DEFAULTS` |
| Announcement text | Setting `template.presence.joined` or `template.presence.left`, which must pass the definition's validation pattern | `PRESENCE_JOINED_TEXT`, `PRESENCE_LEFT_TEXT` |
| Active session | The project's active `co_op_sessions` row | No session id |

A suppressed announcement is still stored, hidden. Each event queues a `thread.message.created`
notification on the `synapse_events` channel. The notification is suppressed under a test run
unless `allow_test_notify()` is active.

### Reclamation

| Operation | Effect |
|---|---|
| `close_binding_if_host_dead` | Releases the exact generation of a binding whose host is confirmed dead. A live host, another owner or a closed binding returns `False`. |
| `sweep_dead_process_bindings` | Applies that closure to every open binding of this OS account, one transaction per binding. |
| `reclaim_stale_reservations` | Sweeps dead hosts, abandons expired pending launches, and abandons live reservations whose presence is stale and whose generation proof returns `matches=False`. |
| `reap_tmux_dead_reservations` | Releases a project's live reservations whose tmux session is not in the caller's list of live sessions. `None` for that list preserves every reservation. |
| `shutdown_generation` | Closes the generation that owns a process when its MCP connection ends, unless generation proof returns `True` or `None`. |

Unknown evidence never counts as death. An inspection error other than "process not running"
propagates, and one failed binding or reservation defers only itself.

## Database tables

pyidentity issues no `CREATE`, `ALTER` or `DROP`. Synapse defines and migrates these objects.

| Object | Defined in MyelinDrite | pyidentity use |
|---|---|---|
| `agent_instance_reservations` | `synapse/src/data/schema.py`, provenance columns in `synapse/migrations/20261107_reservation_provenance.sql` | Reservation, token, activation, lifecycle and reclamation reads and writes |
| `agent_process_bindings` | `synapse/src/data/process_binding_schema.py` | Binding, adoption and closure |
| `agent_mcp_processes` | `synapse/src/data/process_binding_schema.py`, `release_version` in `synapse/migrations/20261113_mcp_process_release_version.sql` | Attachment, detach and the recorded release |
| `agents` | `synapse/src/data/schema.py` | Registration writes the identity columns. Presence and reclamation set status and lifecycle. |
| `thread_messages` | Synapse | Presence events |
| `settings_definitions`, `settings_overrides`, `co_op_sessions` | Synapse | Read only, for presence |
| Channel `process_binding_events` | No DDL | `NOTIFY` on binding closure, `LISTEN` in the revocation listener |
| Channel `synapse_events` | No DDL | `NOTIFY` for presence events |

pyidentity never writes `projects`. The host writes it through `ensure_project`.

A database without the provenance columns still reserves. The reservation is written without
them, and the log names the migration. A database without `agent_mcp_processes.release_version` attaches
normally and logs a warning that names the migration.

A change to these tables, their columns or a channel name changes this module's contract. The
disposable shapes in `tests/integration/test_identity_postgres.py` change with it.

## Logs

The module declares its pylogger targets and opens none. A declared target that the host never
opened drops its records.

| Target | Records | File under `open_identity_logs(log_name)` |
|---|---|---|
| `ident.binding` | Adoption, attachment, admission, listener, verification, detach, closure | `log_name` |
| `ident.generation` | Generation locks, reads and proof | `log_name` |
| `ident.seat` | Seat guard | `log_name` |
| `ident.reservations` | Reservation transitions | `log_name` |
| `ident.registration` | Agent row registration | `log_name` |
| `ident.activation` | Enrollment activation | `log_name` |
| `ident.labels` | Roster load and label resolution | `log_name` |
| `ident.control` | Control actions | `log_name` |
| `ident.lease` | Launch leases | `log_name` |
| `ident.presence` | Presence events | `log_name.presence` |
| `ident.reclamation` | Reclamation | `log_name.reclamation` |

The target names are pylogger targets, not file names. Each host passes its own log name, so the
logs folder at the project root holds `connexon.identity`, `conduxon.identity`, `memexon.identity`
and `synapse.identity`, each with its `.presence` and `.reclamation` siblings. File naming and
rotation belong to pylogger. See the
[logger contract](../../../docs/architecture/logger-contract.md).

A refusal with a fixed code is logged with its code and a plain sentence. Every other exception is
logged by class name only, because a driver or credential store message can carry a DSN or a
token. Lease tokens are never logged.

`refusal_report` builds the refusal record a server writes to its log and to stderr.

```python
def refusal_report(error: BaseException, *, operation: str, source: str,
                   project: str | None = None, provider: str | None = None,
                   binding_id: int | None = None) -> tuple[str, str]:
```

It returns the exception type name and a detail text. The detail names the operation, a category,
the reason, this process and its OS parent chain. The category is `identity`,
`unavailable_dependency`, `transport`, `timeout` or `unclassified`.

## Returned binding schema

`bootstrap_parent_host` and `resolve_current_process` return the binding row joined to its
reservation and agent.

| Field | Type | Meaning |
|---|---|---|
| `binding_id` | `int` | The binding row. |
| `reservation_id` | `int` | The reservation the binding belongs to. |
| `agent_id` | `str` | The agent the reservation names. |
| `project_path` | `str` | The reservation's canonical project path. |
| `state` | `str` | The reservation state, always `live`. |
| `role` | `str` | The agent's role. |
| `lifecycle` | `str \| None` | The agent's lifecycle. |
| `generation` | `str` | The generation digest. |
| `boot_id` | `str` | The boot the host was recorded on. |
| `pid_namespace` | `str` | The host's PID namespace. |
| `pid`, `start_ticks` | `int` | The host process and its kernel start time. |
| `ppid`, `parent_start_ticks` | `int` | The host's parent and that parent's start time. |
| `real_uid`, `effective_uid` | `int` | The host's OS account. |
| `creator_pid`, `creator_start_ticks` | `int` | The process that recorded the binding. |
| `origin` | `str` | `managed` or `unmanaged`. |
| `created_at`, `closed_at` | `datetime`, `None` | Binding timestamps. `closed_at` is null. |
| `mcp_processes` | `list[dict]` | Every attachment of the binding: `pid`, `start_ticks`, `ppid`, `real_uid`, `effective_uid`, `service_name`, `detached_at`. |
| `lease_token` | `str` | Only from `resolve_current_process(internal_credential=True)`. |

The row never carries `persona` or `generation_digest`.

`resolve_parent_service` returns a different, smaller shape: `binding_id`, `reservation_id`,
`agent_id`, `project_path`, `role`, `lifecycle`, `state`, `generation`, `service_pid`,
`service_start_ticks` and `service_name`, plus `persona` when `include_persona=True`.

## Refusals

| Type | Base | Raised for |
|---|---|---|
| `BindingRefused` | `ValueError` | A failed association. The message is a fixed code. |
| `ActivationRefused` | `ValueError` | A reservation that cannot enroll without changing its generation. |
| `ReceiptGenerationRefused` | `ValueError` | A provider receipt that does not match an active generation. |
| `SeatAlreadyLive` | `ValueError` | A pending or live launch already owns the seat in the project. |
| `ReservationLookupUnavailable` | `ValueError` | The reservation lookup of `resolve_trusted` failed. |
| `IdentityNotInitialized` | `ValueError` | An operation needed the configuration before `init_identity` ran. |
| `IdentityHostRequired` | `IdentityNotInitialized` | An operation needed host effects and none were configured. |

`BindingRefused` codes by area:

- Resolution and attachment: `no_recorded_process_binding`, `no_launcher_recorded_identity`,
  `process_owner_mismatch`, `process_changed`, `process_ancestry_changed`,
  `process_binding_mismatch`, `parent_generation_mismatch`, `reservation_generation_refused`,
  `ambiguous_process_binding`, `recorded_host_parent_cycle`, `recorded_host_parent_changed`,
  `recorded_host_parent_depth`, `invalid_service_name`, `service_already_bound`,
  `invalid_provider`.
- Managed tmux adoption: `ambiguous_managed_pane`, `ambiguous_managed_reservation`,
  `managed_enrollment_not_committed`, `managed_binding_not_visible`,
  `managed_process_inventory_invalid`, `managed_process_inventory_unavailable`,
  `managed_process_inventory_changed`, `managed_process_inventory_cycle`,
  `managed_process_inventory_depth`.
- Binding and control: `generation_already_bound`, `launch_control_generation_refused`,
  `launch_pane_not_verified`, `launch_child_not_owned_by_controller`,
  `unknown_control_action`, `unsupported_resolution_fields`, `invalid_include_persona`,
  `persona_update_not_recorded`.
- Recorded service lookup: `invalid_expected_project`, `invalid_expected_generation`,
  `service_transport_changed`, `project_binding_mismatch`, `reservation_generation_mismatch`.
- Generation reads: `ambiguous_live_generation`, `missing_agent_id`.

Admission in `auto_register` also records three plain reasons in `state.last_refusal`:
`caller_process_seat_mismatch`, `revocation_listener_not_confirmed` and
`binding_closed_before_listener_confirmed`.

## API reference

Every name below is exported by `pyidentity`. `conn` and `atomic_write` are described under
[Database access](#database-access) and default to `None` everywhere.

### Configuration: runtime.py

| Export | Signature or value | Notes |
|---|---|---|
| `init_identity` | See [init_identity](#init_identity) | Configures this process. Opens no connection. |
| `close_identity` | `() -> None` | Forgets the configuration. `pypostgres.close_hosts()` closes the identity host. |
| `open_identity_logs` | `(log_name: str, *, start: str, include_binding: bool = True) -> None` | See [open_identity_logs](#open_identity_logs). |
| `identity_transaction` | `() -> AbstractContextManager[Any]` | One transaction of the configured identity host. |
| `default_roster_globs` | `() -> tuple[str, ...]` | Globs for `*.md` agent definitions under `~/projects/cortex-plugins/*/agents`, `~/.claude/agents`, and `.claude/agents` one to three levels below `~/projects`. |
| `IDENTITY_LOG_TARGETS` | `tuple[str, ...]` | The eleven targets listed under [Logs](#logs). |
| `IdentityNotInitialized`, `IdentityHostRequired` | Exceptions | See [Refusals](#refusals). |

### Service entry: service_bootstrap.py, adoption.py

| Export | Signature | Notes |
|---|---|---|
| `run_recorded_service` | See [run_recorded_service](#run_recorded_service) | Returns an exit status. |
| `serve_recorded_host` | `(project_path: str, provider: str, *, serve: Callable[[], None], atomic_write=None, parent_transport: bool = True, scrub_environment: Iterable[str] = (), service_name: str = "bootstrap") -> int` | Raises on refusal. Returns the adopted `binding_id`. |
| `bootstrap_parent_host` | See [resolution order](#bootstrap_parent_host-resolution-order) | Returns the binding schema. |
| `refusal_report` | See [Logs](#logs) | Returns `(type name, detail)`. |

### Connection: connection.py

```python
@dataclass
class ConnectionBindingState:
    seat_id: str | None = None
    binding_id: int | None = None
    reservation_id: int | None = None
    launch_token: str | None = None
    project_path: str | None = None
    bound_os_pid: int | None = None
    revoked: bool = False
    listener_thread: threading.Thread | None = None
    listener_ready: threading.Event = field(default_factory=threading.Event)
    listener_stop: threading.Event = field(default_factory=threading.Event)
    last_refusal: BaseException | None = None
    listener_conn: Any | None = None
    generation: int = 0
```

`launch_token` holds the generation's lease token for the server's own calls. `generation` counts
admission attempts and resets.

| Export | Signature | Notes |
|---|---|---|
| `auto_register` | See [auto_register](#auto_register) | Returns the agent id or `None`. |
| `verify_process_binding` | See [verify_process_binding](#verify_process_binding) | Raises `ValueError` on refusal. |
| `get_process_seat_id` | `(state=None, *, service_name: str = "connexon", conn=None, atomic_write=None, connect_fn=None) -> str \| None` | The seat in the state, else `auto_register`. |
| `get_binding_state` | `() -> ConnectionBindingState` | The module's default state. |
| `reset_binding_state` | `(state: ConnectionBindingState \| None = None) -> None` | Stops the listener, advances `generation` and clears every field. |
| `canonicalize` | `(agent_id: str) -> str` | Strips, lowercases, replaces each run outside `a-z0-9` with one hyphen, and strips hyphens at both ends. |

### Resolution: resolver.py

| Export | Signature | Notes |
|---|---|---|
| `resolve_current_process` | `(service_name: str = "connexon", *, internal_credential: bool = False, parent_transport: bool = True, conn=None, atomic_write=None) -> dict[str, Any]` | Finds the recorded binding and attaches this process. Raises `BindingRefused("no_recorded_process_binding")` when none exists. |
| `binding_is_open` | `(binding_id: int, *, conn=None, atomic_write=None) -> bool` | True when the binding exists and `closed_at` is null. |
| `close_open_binding_for_reservation` | `(reservation_id: int, *, conn=None, atomic_write=None) -> None` | Closes the reservation's open binding and sends the revocation notice. |
| `detach_current_process` | `(*, conn=None, atomic_write=None) -> None` | See [Detach](#detach). |

### Binding: binding.py

| Export | Signature | Notes |
|---|---|---|
| `bind_managed_host` | `(host: ProcessIdentity, agent_id: str, lease_token: str, project_path: str, *, conn=None, atomic_write=None) -> int` | Binds a verified host to its exact generation. Returns `binding_id`. Raises `BindingRefused` or `ActivationRefused`. |
| `bind_managed_parent` | `(agent_id: str, lease_token: str, project_path: str, *, conn=None, atomic_write=None) -> int` | Binds this process's OS parent. |
| `bind_managed_launch` | `(agent_id: str, lease_token: str, project_path: str, *, child_pid: int \| None = None, conn=None, atomic_write=None) -> int` | See [bind](#bind). |
| `inspect_launch_process` | `(pid: int, agent_id: str, project_path: str, lease_token: str, *, conn=None, atomic_write=None) -> bool \| None` | Checks a candidate process against its recorded host without binding. `None` is inconclusive. |
| `resolve_parent_service` | `(service_name: str, *, expected_project: str \| None = None, expected_generation: str \| None = None, include_persona: bool = False, conn=None, atomic_write=None) -> dict[str, Any]` | Reads the recorded identity of this helper's OS parent. Creates no binding and no attachment. |

### Generation: generation.py, generation_proof.py

| Export | Signature | Notes |
|---|---|---|
| `lock_generation` | `(conn: Any, agent_id: str, lease_token: str, project_path: str) -> dict[str, Any]` | Returns the locked reservation row. |
| `lock_receipt_generation` | `(conn: Any, *, lease_token: str, agent_id: str, project_path: str, model_provider_prefix: str) -> dict[str, Any]` | Returns `reservation_id` and `generation_digest`. |
| `get_live_generation` | `(conn: Any, agent_id: str) -> dict[str, Any] \| None` | A read snapshot, not a lock. Two live rows raise `BindingRefused("ambiguous_live_generation")`. |
| `get_launch_boundary` | `(conn: Any, agent_id: str) -> datetime \| None` | `created_at` of the agent's newest reservation. |
| `canonical_project_path` | `(project_path: str) -> str` | The real path with no trailing slash. Empty stays empty and `desktop` is unchanged. |
| `generation_digest_sql` | `(alias: str = "") -> str` | The SQL expression for a generation digest. |
| `open_binding_sql` | `(binding: str = "b", reservation: str = "r") -> str` | A join condition: the binding is open and belongs to the reservation's current generation. |
| `live_reservation_sql` | `(agent: str, *, project: str \| None = None) -> str` | An `EXISTS` clause: the agent holds a live reservation. |
| `live_binding_sql` | `(agent: str, *, project: str \| None = None) -> str` | An `EXISTS` clause: the agent's live reservation has an open binding for its current generation. |
| `inspect_launch_generation` | `(agent_id: str, project_path: str, tmux_session: str, lease_token: str \| None = None, *, conn=None, atomic_write=None) -> dict[str, Any]` | Generation proof. |
| `inspect_live_generation` | `(agent_id: str, project_path: str, tmux_session: str, *, conn=None, atomic_write=None, lock: bool = False) -> dict[str, Any]` | Generation proof with the live reservation's own token. `lock=True` takes `FOR SHARE`. Adds `reservation_id`, `project_path` and `tmux_session`. |
| `ActivationRefused`, `ReceiptGenerationRefused` | Exceptions | See [Refusals](#refusals). |

The SQL helpers accept identifiers, column references or the `%s` placeholder. They never accept
caller text.

### Reservations: reservations.py, seat_guard.py, launch_tokens.py

| Export | Signature | Notes |
|---|---|---|
| `reserve_agent_instance` | `(seat_key: str, project_path: str, model_provider: str \| None = None, tmux_session: str \| None = None, session_id: str \| None = None, lease_seconds: int = 120, job_launch: bool = False, launched_by: str \| None = None, launch_mechanism: str \| None = None, launch_operation_id: str \| None = None, *, effects: ReservationEffects \| None = None, active_ttl_seconds: int \| None = None, caller: str \| None = None, conn=None, atomic_write=None) -> dict[str, Any]` | Needs host effects. |
| `finalize_agent_instance` | `(agent_id: str, lease_token: str \| None = None, *, conn=None, atomic_write=None) -> dict[str, Any] \| None` | Makes the pending, unexpired reservation live. |
| `release_agent_instance` | `(agent_id: str, lease_token: str \| None = None, *, provenance: dict[str, Any] \| None = None, default_outcome: str = "departed", conn=None, atomic_write=None) -> dict[str, Any] \| None` | Closes a pending or live reservation, records the departure and closes its binding. |
| `abandon_agent_instance` | `(agent_id: str, lease_token: str \| None = None, *, conn=None, atomic_write=None) -> bool` | Abandons a pending launch. |
| `shutdown_generation` | `(agent_id: str, lease_token: str \| None, *, conn=None, atomic_write=None) -> dict[str, Any] \| None` | See [Reclamation](#reclamation). |
| `get_agent_instance_reservation` | `(agent_id: str, include_abandoned: bool = False, *, conn=None, atomic_write=None) -> dict[str, Any] \| None` | The agent's latest reservation. |
| `record_tool_service` | `(agent_id: str, lease_token: str \| None = None, *, conn=None, atomic_write=None) -> bool` | Sets `first_tool_at` once on the live reservation and the agent row. |
| `record_relief_intent` | `(agent_id: str, *, initiated_by: str \| None, mechanism: str \| None, operation_id: str \| None = None, reason: str \| None = None, conn=None, atomic_write=None) -> dict[str, Any] \| None` | Records who asked a live or pending generation to stop. The departure event reads it. |
| `clear_relief_intent` | `(agent_id: str, *, conn=None, atomic_write=None) -> int` | Removes a relief intent whose relief did not complete. |
| `ReservationEffects` | Protocol | See [Host effects](#host-effects). |
| `require_available_seat` | `(conn: Any, seat_key: str, project_path: str, *, active_ttl_seconds: int \| None = None, caller: str \| None = None) -> None` | The seat guard. Raises `SeatAlreadyLive`. |
| `SeatAlreadyLive` | Exception | See [Refusals](#refusals). |
| `lookup_launch_token` | `(launch_token: str, *, conn=None, atomic_write=None) -> dict[str, Any] \| None` | The reservation row for a token, in any state, with `token_valid` and without the token. |
| `verify_launch_token` | `(launch_token: str, *, conn=None, atomic_write=None) -> dict[str, Any]` | `valid`, `reason`, `agent_id`, `reservation_id`, `seat_key`, `project_path`, `state`, `lease_expires_at`. Reasons: `missing_token`, `unknown_token`, `expired`, `closed`, `abandoned`. |

### Registration and activation: registration.py, registration_rules.py, activation.py

| Export | Signature | Notes |
|---|---|---|
| `register_agent_identity` | `(agent_id: str, project_path: str, model_provider: str \| None = None, display_name: str \| None = None, role: str \| None = None, tmux_session: str \| None = None, managed_by: str \| None = None, transport: str \| None = None, spawned_by: str \| None = None, lifecycle: str \| None = None, *, effects: RegistrationEffects \| None = None, running_version: str \| None = None, diverged_count: int \| None = None, conn=None, atomic_write=None) -> dict[str, Any]` | Inserts or refreshes the agent row. Needs host effects. |
| `RegistrationEffects` | Protocol | See [Host effects](#host-effects). |
| `activate_launch_identity` | `(agent_id: str, lease_token: str, project_path: str, role: str \| None = None, display_name: str \| None = None, model_provider: str \| None = None, tmux_session: str \| None = None, lifecycle: str \| None = None, *, effects: RegistrationEffects \| None = None, running_version: str \| None = None, diverged_count: int \| None = None, conn=None, atomic_write=None) -> dict[str, Any]` | Locks the generation, registers the agent and makes the reservation live in one transaction. |
| `inspect_launch_activation` | `(agent_id: str, lease_token: str, project_path: str, *, conn=None, atomic_write=None) -> dict[str, Any]` | Reads the activation outcome after a lost response. Changes nothing. |
| `validate_agent_id` | `(agent_id: str \| None) -> None` | Rejects a blank id. |
| `resolve_registration_role` | `(agent_id: str, role: str \| None) -> tuple[str, str \| None, str \| None]` | Returns the role to insert, the incoming role when it is self-registerable, and a warning text when the role was inferred. |
| `infer_governance_role_from_agent_id` | `(agent_id: str \| None) -> str \| None` | The role a persona-shaped id implies. |
| `is_generic_runtime_role_label` | `(agent_id: str \| None) -> bool` | True for an id of exactly `<runtime>-<generic role>`. |
| `raven_persona` | `(reviewer_id: str \| None) -> str \| None` | `huginn` or `muninn` when the id names exactly one of them as a whole token. |
| `is_raven_reviewer` | `(reviewer_id: str \| None) -> bool` | True when `raven_persona` returns a persona. |
| `reviewer_canonical_label` | `(agent_id: str \| None, project_path: str \| None) -> str \| None` | `<project-slug>:<persona>` for a raven reviewer seat. |

### Labels: labels.py

Label functions turn a claimed name into its canonical spelling. They address and display agents.
They never authenticate one.

| Export | Signature | Notes |
|---|---|---|
| `load_roster` | `(globs: Iterable[str]) -> frozenset[str]` | Stems of agent definition files whose frontmatter has a description. Stems under three characters are skipped. |
| `resolve` | `(claimed_id: str \| None, roster: frozenset[str] \| None = None, *, canonical_ids: bool \| None = None) -> str \| None` | Canonicalizes a claimed label and snaps it to a roster name. A generated seat id is canonicalized and never snapped. |
| `resolve_trusted` | `(claimed_id: str \| None, reservation_lookup: Callable[[str], Any] \| None = None, roster: frozenset[str] \| None = None, *, canonical_ids: bool \| None = None) -> str \| None` | Keeps an id that any reservation row carries. Otherwise calls `resolve`. A failed lookup raises `ReservationLookupUnavailable`. |
| `snap_to_roster` | `(canonical: str, roster: frozenset[str] \| None = None) -> str \| None` | Trims the suffix after a roster name that matches on whole segments. |
| `is_bare_provider_token` | `(agent_id: str \| None) -> bool` | True for exactly `codex`, `gemini`, `claude` or `grok`. |
| `is_bare_roster_name` | `(agent_id: str \| None, roster: frozenset[str] \| None = None) -> bool` | True for a roster name with no project qualifier. |
| `ReservationLookupUnavailable` | Exception | See [Refusals](#refusals). |

### Presence: presence.py

| Export | Signature or value | Notes |
|---|---|---|
| `announce_presence` | `(conn: Any, agent: dict[str, Any], joined: bool, provenance: dict[str, Any] \| None = None) -> None` | Records one joined or left event. |
| `record_departure` | `(conn: Any, agent_id: str, reservation: dict[str, Any] \| None = None, *, provenance: dict[str, Any] \| None = None, default_outcome: str = "departed") -> None` | Records a departure when the stored row says the agent is present. |
| `mark_agent_offline` | `(conn: Any, agent_id: str) -> int` | Returns the number of agent rows updated. |
| `locked_presence` | `(conn: Any, agent_id: str) -> dict[str, Any] \| None` | The agent row locked `FOR UPDATE`. |
| `stored_present` | `(agent: dict[str, Any] \| None) -> bool` | Whether the stored row says the agent is present. |
| `relief_provenance` | `(reservation: dict[str, Any] \| None, default_outcome: str) -> dict[str, Any]` | The departure record from the reservation's relief intent, else the default outcome. |
| `presence_announcement_enabled` | `(role: str \| None, conn: Any) -> bool` | Reviewers use the reviewers switch. Every other role uses the specialists switch. |
| `allow_test_notify` | `() -> Iterator[None]` | A context manager that lets the notification fire under a test run. |
| `PRESENCE_JOINED`, `PRESENCE_LEFT` | `"presence.joined"`, `"presence.left"` | Event ids. |
| `PRESENCE_JOINED_TEXT`, `PRESENCE_LEFT_TEXT` | `"Agent @{agent_id} has joined {project_path}."`, `"Agent @{agent_id} has left {project_path}."` | Default texts. |
| `PRESENCE_SPECIALISTS_KEY`, `PRESENCE_REVIEWERS_KEY` | `"announce.presence.specialists"`, `"announce.presence.reviewers"` | Setting keys. |
| `PRESENCE_ANNOUNCE_DEFAULTS` | `dict[str, bool]` | Specialists `True`, reviewers `False`. |

### Lifecycle and reclamation: host_lifecycle.py, reclamation.py

| Export | Signature | Notes |
|---|---|---|
| `close_binding_if_host_dead` | `(binding_id: int, *, conn=None, atomic_write=None) -> bool` | True when the generation was released. |
| `sweep_dead_process_bindings` | `(*, atomic_write=None) -> int` | The number released. |
| `reclaim_stale_reservations` | `(project_path: str \| None = None, *, active_ttl_seconds: int \| None = None, atomic_write=None) -> int` | The number abandoned. |
| `reap_tmux_dead_reservations` | `(project_path: str, tmux_sessions: Collection[str] \| None, *, atomic_write=None) -> int` | The number released. |

### Control and watch: control.py, watch.py

| Export | Signature | Notes |
|---|---|---|
| `handle_control` | See [Launcher establishment](#launcher-establishment) | Answers one launcher request. |
| `ControlHost` | Protocol | See [Host effects](#host-effects). |
| `watch_binding` | `(binding_id: int, *, emit: Callable[[str], None], connect_fn: Callable[[], Any] \| None = None, atomic_write=None) -> int` | Watches one binding. |

`watch_binding` issues `LISTEN` before its open check. It emits `READY` once subscribed with the
binding open, `REVOKED` when the binding is closed, and `LISTENER_DIED` when the listener fails or
its notification stream ends. It returns 0 after `REVOKED` and 1 after `LISTENER_DIED`.

### Leases: leases.py

A lease is one reserved seat instance for a headless launch. The host supplies the launcher
transport. The module owns the request, the cleanup of an incomplete answer, and the release.

```python
@dataclass(frozen=True)
class ReviewerLease:
    agent_id: str
    lease_token: str
    environment: dict[str, str]
```

`environment` is the launcher's launch environment, passed through unchanged. It is not identity
evidence.

| Export | Signature | Notes |
|---|---|---|
| `establish_lease` | `(repository: str, persona: str, role: str, model: str \| None, env: Mapping[str, str], *, transport: LeaseTransport \| None = None, provider: str = "codex", catalog_agent: str = "", mechanism: str = "Synapse automation") -> ReviewerLease` | Reserves a seat through the transport. An incomplete answer releases any instance it named, then refuses. |
| `release_lease` | `(lease: ReviewerLease, env: Mapping[str, str], *, transport: LeaseTransport \| None = None, mechanism: str = "Synapse automation") -> None` | Releases the exact lease. A refused release raises `RuntimeError`. |
| `LeaseTransport` | `Callable[[dict[str, Any], Mapping[str, str]], dict[str, Any]]` | Takes the request payload and the child environment and returns the parsed answer. |

### Environment claims: launcher_claim.py

A launcher or client environment can claim something about a seat. These names exist so a service
can remove those claims and so a caller can read one as a label. A claim is never authentication,
and no other pyidentity module reads one. `tests/test_launcher_claim_boundary.py` enforces that.

| Export | Signature or value | Notes |
|---|---|---|
| `IDENTITY_CLAIM_VARIABLES` | `("SYNAPSE_AGENT_ID", "SYNAPSE_LAUNCH_TOKEN", "SYNAPSE_ROLE", "SYNAPSE_PERSONA", "SYNAPSE_DISPLAY_NAME", "SYNAPSE_MODEL_PROVIDER", "SYNAPSE_PROJECT_PATH", "SYNAPSE_TMUX_SESSION")` | The variables a service removes before adoption. |
| `launcher_agent_id` | `() -> str \| None` | The `SYNAPSE_AGENT_ID` claim of this process, else of its OS parent. Blank values and unexpanded `${` placeholders count as absent. |
| `read_proc_environ` | `(pid: int) -> dict[str, str]` | The environment `/proc` reports for `pid`, values stripped. Empty when unreadable. The result can hold credentials and must not be logged or forwarded. |

## Verification

The unit tests are `tests/test_*.py`. `tests/integration/test_identity_postgres.py` runs against a
disposable PostgreSQL cluster as the cortex-pg suite `pyidentity-real` and skips everywhere else.

## Planned

- Codex inside VS Code has no enroll step.
- The MyelinDrite launcher setting that names the control entry is `ConnexonIdentityBootstrap`,
  and `Invoke-IdentityControl` runs under Connexon's virtual environment. Renaming the setting
  and moving the control entry off Connexon's environment is open work.
- A server does not reopen its revocation listener after a database outage. Each seat needs an
  MCP reconnect.
