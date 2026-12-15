# Telemetry Envelope v1

Status: retained cross-CLI telemetry proposal for Claude, Codex, Gemini and
Grok. This document and its schema preserve design requirements, not proof of
an implemented or approved live pipeline. Its council provenance and transition
constraints remain intact. Cortex Toolbox `logging-standards` owns fleet log
policy; [logger-contract.md](logger-contract.md) describes module APIs and source
gaps. Human/file logs stay CMTrace; telemetry is a structured sibling stream.
This proposal grants no deployment, database-write or logger-rewrite authority.

Council source: Synapse session 42, position 4317. Operator steering: event envelope versioning first. Constraints: zero data loss, strict unanimity on state-machine table changes.

Machine schema: `docs/architecture/telemetry-envelope-v1.schema.json`.

## Two version integers

| Field | Meaning |
| --- | --- |
| `envelope_version` | Wrapper contract. Integer, monotonic, never rewritten on a stored record. |
| `payload_schema_version` | Schema of `payload` for that `event_type`. A new payload shape does not fork the wrapper. |

This document is envelope_version 1.

## Envelope v1 required fields

| Field | Type | Rule |
| --- | --- | --- |
| `envelope_version` | int | Equals 1 for this contract. |
| `event_id` | ULID string | Unique per event. |
| `produced_at` | RFC 3339 UTC (`Z` suffix only) | Producer clock. Immutable on the envelope. Not the canonical collected datetime. |
| `producer.cli` | string | One of: `claude`, `codex`, `gemini`, `grok`. |
| `producer.session_id` | string | Session that emitted the event. |
| `producer.agent_id` | string | Emitting agent identity. |
| `correlation_id` | string | Ties a conversation or job. |
| `causation_id` | string or null | Parent `event_id`, or null for a root event. |
| `event_type` | string | Dotted name, example `session.started`. |
| `payload_schema_version` | int | Version of `payload` for that `event_type`. |
| `payload` | object | Event body. |

Unknown fields: readers ignore them (forward compatible).
Missing required fields: do not drop. Store the raw bytes in dead-letter.

## Timestamp split

Two clocks, two names, two stores:

- Envelope `produced_at`: producer UTC with a trailing `Z`. Stays on the envelope. Never rewritten. Never converted in place. The schema requires both `format: date-time` and the `Z` pattern. Validators must assert format.
- Canonical collected datetime: `YYYY-MM-DD HH:MM:SS` local, per the [dates technical contract](dates-contract.md) and the fleet's `cortex-toolbox:module-standards`. This is not an envelope field. If a collected-data store ingests the event, the dates family converts `produced_at` once at the collection target and persists the local result on the ingestion record only.

The one permitted conversion is performed by the canonical dates family that exists in this repo: `pydates`, `jsdates`, `tsdates`, and `shdates`. There is no PowerShell dates module in `ps/`. No API, frontend, SQL view, or telemetry reader re-converts.

## Compat

- Additive envelope fields do not bump a breaking version.
- Removing or renaming a required field is breaking.
- Breaking envelope changes require dual-read and dual-write until all four CLI families vote unanimous CALL.
- Stored events are immutable. Never rewrite `envelope_version` in place.

## Durability

The v1 zero-loss store is SQLite. JSONL is a debug dump only. It is not a conforming store because an append-only file cannot enforce `event_id` uniqueness or survive a crash with a unique index.

Required SQLite tables, same database file:

- `events`: accepted raw envelope plus current state. `UNIQUE(event_id)`.
- `retry`: inbound bytes that have not yet committed to `events`. `UNIQUE(event_id)`. Duplicate ingest while still in retry is a no-op that returns in-flight.
- `dead_letter`: inbound bytes that failed parse or exhausted retry.

Durable means a `COMMIT` of the transaction that writes the row. A write that has not committed is not durable. Do not ack it.

Write path:

1. `COMMIT` the raw input into `retry` before returning from the ingest call. If that commit fails, return failure to the producer. Do not ack. The producer still holds the event.
2. Move retry to `events` (or to `dead_letter`) in a later transaction. `COMMIT` before any terminal result (ack, hold, dead-letter).
3. Parse only after the row is in `events` or `dead_letter`.

A process crash after `retry` commit and before `events` commit is not data loss. On restart, drain `retry`.

CMTrace `LOG[...]` must not contain envelope JSON. A `]` closes the CMTrace message.

## Idempotency

`event_id` uniqueness is a SQLite `UNIQUE` constraint on `events.event_id`. The insert and the state write happen in the same transaction.

Producer retry after a durable `events` insert but before ack is duplicate delivery. The receiver sees the unique violation, reads the existing row, and returns that recorded state. It does not insert a second row. It does not apply a second transition.

State updates are `UPDATE ... WHERE event_id = ? AND state = ?`. Zero rows updated means the transition was already applied or the from-state does not match. Return recorded state.

Transitions are keyed by `(event_id, from_state, event_type, envelope_version)`.

## State machine

States: `received`, `accepted`, `held`, `dead_letter`, `applied`, `acked`.

Transitions are keyed by `(event_id, from_state, event_type, envelope_version)`.
Unknown key: hold. Do not drop. Do not invent a transition. Duplicate `event_id`: return recorded state.

| from | event_type | to |
| --- | --- | --- |
| (none) | `envelope.received` | `received` |
| `received` | `envelope.accepted` | `accepted` |
| `received` | `envelope.rejected` | `dead_letter` |
| `received` | `envelope.held` | `held` |
| `held` | `envelope.accepted` | `accepted` |
| `held` | `envelope.rejected` | `dead_letter` |
| `accepted` | `envelope.applied` | `applied` |
| `applied` | `envelope.acked` | `acked` |
| `dead_letter` | `envelope.replayed` | `received` |

Table changes require the same unanimity rule as phase transitions.

## What this is not

- Not a seventh canonical module family yet. Spec first, code after council CALL on this document.
- Not a logger rewrite. Do not change pylogger, tslogger, jslogger, shlogger, or Witness to emit this envelope until a later task says so.

