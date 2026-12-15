# Process Identity Contract

This contract states the rules every implementation of Synapse agent identity keeps.
`cortex-toolbox:project-synapse-identity` owns fleet identity policy, and
`cortex-toolbox:logging-standards` owns operational-record requirements.

| Implementation | Scope | Reference |
|---|---|---|
| `py/pyidentity` | The full design: configuration, launcher control, reservations, bindings, adoption, admission, revocation, presence and reclamation | [pyidentity](../../py/pyidentity/docs/README.md) |
| `ts/tsidentity` | Startup adoption of a recorded identity (including managed tmux seats), dead-host binding closure, admission of a process to an existing binding, release recording, the configured identity host, revocation and per-call verification | [tsidentity](../../ts/tsidentity/docs/README.md) |

## Authority

The Synapse database is the record. Three tables hold it: `agent_instance_reservations`,
`agent_process_bindings` and `agent_mcp_processes`. An identity module never mints an identity
outside those tables and never accepts one from an environment variable, a tool argument or a
client name.

## Establishment

1. A launcher establishes identity before the client starts. It enrolls a reservation and binds
   the client's host process through the control entry of the Synapse host.
2. Each MCP server adopts the recorded identity in its own process. It attaches to the open
   binding of its client, or it refuses and does not serve.
3. Adoption and admission never allocate a reservation.

## Process evidence

- Evidence is read from Linux procfs: PID, start ticks, parent, real and effective UID, boot id
  and PID namespace.
- Every process in a resolved chain belongs to the caller's OS account and is read again before
  the result is used.
- The reservation must be `live`, and the SHA-256 digest of its lease token must equal the
  binding's `generation_digest` in a constant-time comparison.
- A PID supplied by a request grants nothing by itself.

## Per-connection admission

1. Identity is resolved once per MCP connection. The resolution attaches the server process in
   `agent_mcp_processes` under its service name.
2. The server opens a dedicated connection and runs `LISTEN process_binding_events`.
3. After the listener confirms, the server checks that the binding is still open. This closes the
   window between resolution and subscription.
4. Each protected call runs an in-memory check with no database call.

## Revocation

- Closing a binding sends `pg_notify('process_binding_events', '<binding_id>')` inside the closing
  transaction.
- The check refuses when the binding was revoked, when no seat is set, when the OS PID differs
  from the bound PID, or when the listener is not running.
- A listener failure of any kind marks the connection revoked.
- A revoked connection is not repaired in place. Reconnecting the MCP server starts a new process
  that attaches to the binding when the binding is still open.

## Database dependency

- An identity module owns no pool, DSN or credential.
- Each database operation runs on a caller-supplied connection or inside one caller-supplied
  transaction. pyidentity can also open its transaction on the pypostgres identity host named at
  `init_identity`.
- The revocation listener runs on a caller-supplied direct autocommit connection.
- `pypostgres` supplies both for Python hosts. See
  [pypostgres](../../py/pypostgres/docs/README.md#identity-host-interfaces).

## Returned data

Public binding data never carries `lease_token`, `persona` or `generation_digest`. The digest is
returned as `generation`. `lease_token` is returned only to a caller that asks for the internal
credential.

## Logging

- Admission, attachment, listener and revocation events use the target `ident.binding`. The host
  opens the target. A declared target that was never opened drops its records in pylogger.
- A refusal with a fixed code is logged with its code. Every other exception is logged by class
  name only, so a driver message that carries a DSN or token never reaches a log.

## Listener lifecycle

- Stopping a listener closes its connection and waits 1.0 second for it to end. A failed close and
  a listener still running after the wait are logged at Warning. A cleanup failure never replaces
  the refusal that caused the stop.
- The connection state carries a generation counter that advances on every admission attempt and
  every reset. A listener carries the generation it started with. Once the counter has moved on it
  stops and writes nothing to the state.

## TypeScript implementation

`tsidentity` implements the establishment, admission, revocation and verification rules above with
the same refusal codes and state fields. Names are the camelCase of the Python names, and keyword
arguments become one options object. The host connection is node-postgres shaped. It adopts a
managed tmux seat when no recorded host is found, closes a dead host's binding after the served
process returns, and, when `initIdentity` names a stored credential, takes its transaction wrapper
and LISTEN connect function from the `tspostgres` identity host. Its refusal report carries the
real parent chain and the credential-store category. The runtime differences are listed in
[tsidentity ARCHITECTURE](../../ts/tsidentity/docs/ARCHITECTURE.md).
