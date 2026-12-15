# pyidentity Architecture

The reference for hosts and callers is [README.md](README.md). This file records how the package
is divided and the rules every module in it keeps.

## Flow

```
Launcher                         Synapse database                 MCP server process
--------                         ----------------                 ------------------
control: enroll   ------------>  reservation (pending, live)
                                 agent row
control: bind     ------------>  process binding (open)
start the client
                                                                  init_identity
                                                                  run_recorded_service
                                 attachment row  <--------------    bootstrap_parent_host
                                                                  serve()
                                 attachment row  <--------------    auto_register
                                 LISTEN process_binding_events <--    revocation listener
                                                                    verify_process_binding per call
release or host death  ------->  binding closed, NOTIFY  ------->  state.revoked, calls refused
```

## Modules

| Module | Responsibility | Log target |
|---|---|---|
| `runtime.py` | Process configuration, the configured identity host, log opening | `ident.binding` |
| `service_bootstrap.py` | Server entry: adopt, serve, close a dead host's binding, refusal report | `ident.binding` |
| `adoption.py` | Recorded host lookup with bounded retry, managed tmux seat adoption | `ident.binding` |
| `resolver.py` | Process evidence checks, binding lookup, attachment, detach, closure notice | `ident.binding` |
| `connection.py` | Connection state, admission, revocation listener, per-call verification | `ident.binding` |
| `binding.py` | Host binding, launch inspection, recorded service lookup | `ident.binding` |
| `host_lifecycle.py` | Closure of bindings whose host is dead | `ident.binding` |
| `watch.py` | Revocation watch for one binding | `ident.binding` |
| `generation.py` | Generation locks, reads and SQL fragments | `ident.generation` |
| `generation_proof.py` | Evidence that a generation's provider CLI runs in its tmux pane | `ident.generation` |
| `seat_guard.py` | One pending or live launch per persistent seat | `ident.seat` |
| `reservations.py` | Reservation allocation and transitions | `ident.reservations` |
| `launch_tokens.py` | Launch token lookup | none |
| `reclamation.py` | Reclamation of expired and dead reservations | `ident.reclamation` |
| `registration.py` | Agent row registration | `ident.registration` |
| `registration_rules.py` | Pure role, label and id rules | none |
| `activation.py` | Registration and activation in one transaction | `ident.activation` |
| `labels.py` | Label resolution against the agent roster | `ident.labels` |
| `control.py` | Launcher control actions | `ident.control` |
| `leases.py` | Launch leases for headless seats | `ident.lease` |
| `presence.py` | Joined and left events | `ident.presence` |
| `launcher_claim.py` | Environment claim names and readers | none |
| `errors.py` | `BindingRefused` and the plain wording of each refusal code | none |

## Invariants

1. The database is the record. A process has an identity only when an open binding for a live
   generation names it or one of its recorded hosts.
2. Adoption and admission never allocate. They attach to what a launcher recorded, or refuse.
3. Process evidence comes from the kernel. Each process is read from procfs, must belong to this
   OS account, and is read again before the result is used. A request PID alone grants nothing.
4. A generation is checked by digest. The SHA-256 digest of the reservation's lease token is
   compared with the binding's `generation_digest` in constant time.
5. One connection per operation. An operation runs on the caller's `conn` or opens exactly one
   transaction, and every nested step receives that connection. Operations that take only
   `atomic_write` use one transaction per attempt, binding or reservation by design.
6. Verification is in memory. `verify_process_binding` makes no database call.
7. Revocation fails closed. A dead listener, a failed listener connection, a changed PID or a
   received notice refuses every protected call.
8. Unknown is not dead. Inconclusive process or tmux evidence never releases a reservation.
9. No secret reaches a log. Exceptions without a fixed code are logged by class name, and lease
   tokens are never returned by read operations or logged.
10. Environment claims are not identity. Only `launcher_claim.py` names them, and
    `tests/test_launcher_claim_boundary.py` fails when another module does.
11. The module owns no schema, pool or credential.
