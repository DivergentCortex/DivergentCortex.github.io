# tspostgres

Native Node counterpart of the `py/pypostgres` connection supply: a service names one stored
credential, and receives pooled transactional connections, an atomic write, a direct LISTEN
connection and the identity host `tsidentity` consumes. The credential is a **name**
(`<service>/<purpose>`); the DSN is resolved through [`tssecrets`](../tssecrets/README.md) inside the
connecting call, handed to node-postgres and dropped. No function returns a DSN and none accepts one.

Fleet policy is `cortex-toolbox:database-standards`, `postgres-standards`, `secrets-standards` and
`module-standards`. The technical contract is [CONTRACT.md](CONTRACT.md); architecture is
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Default connection

```ts
import { initConnection, getConn, atomicWrite, connect, closeHosts } from "@modules/tspostgres";

initConnection("synapse/palimpsest-reader-dsn", { settings: { poolMax: 2, connectTimeoutMs: 3000 } }); // opens nothing
const result = await getConn((conn) => conn.query("SELECT $1::int AS n", [1]));      // { rows: [{ n: 1 }], rowCount: 1 }
await atomicWrite(async (conn) => { await conn.query("..."); });                       // one BEGIN/COMMIT, nested calls join it
const listener = await connect();                                                      // unpooled autocommit client for LISTEN
await closeHosts();                                                                    // at shutdown, bounded
```

| Export | Signature |
|---|---|
| `initConnection` | `(secretName, { settings? }) => void`. Names the default connection. Opens nothing. Same name again is a no-op; a different name replaces the default. |
| `getConn` | `(work: (conn) => Promise<T>) => Promise<T>`. The open `atomicWrite` connection, else a leased transactional one: commit when `work` resolves, rollback when it throws. |
| `atomicWrite` | `(work) => Promise<T>`. One transaction; a nested `atomicWrite` or `getConn` in the same async context joins it. The outermost block alone commits or rolls back. Typed as tsidentity's `AtomicWrite`. |
| `connect` | `() => Promise<ListenerClient>`. A direct autocommit node-postgres client, never pooled. The caller closes it; repeated `end()` is safe. Typed as tsidentity's `ConnectFn`. |
| `defaultConnectionHost` | `() => ConnectionHost`. Throws `DatabaseConfigurationError` before `initConnection`. |
| `getConnectionHost` | `(secretName, { settings? }) => ConnectionHost`. One host per name until `closeHosts`. Settings apply when the host is first created. |
| `getIdentityHost` | `(secretName, { settings? }) => IdentityHost`. One dedicated identity pool per name until `closeHosts`. |
| `closeHosts` | `() => Promise<void>`. Closes and forgets every shared host, each bounded by its lease timeout. Every host is closed even when one fails. |

`getConn`, `atomicWrite` and `connect` return a rejected promise, never throw synchronously.

`ConnectionHost`: `connection(work)`, `atomicWrite`, `currentConnection()`, `connect`, `connectFn`
(the same function as `connect`), `close()`. `IdentityHost`: `atomicWrite`, `currentConnection()`,
`connect`, `connectFn`, `close()`. `atomicWrite` and `connect` are properties, so they can be passed
unbound (`initIdentity({ atomicWrite: host.atomicWrite })`).

A connection is `{ query(text, values?) => Promise<{ rows, rowCount }> }`; rows are objects keyed by
the SQL column name with no case conversion. Placeholders are positional (`$1`).

## Identity host

`getIdentityHost(name)` supplies the two contexts `tsidentity` takes and owns no identity policy.
`atomicWrite` leases one pooled connection and runs one transaction; every database or pool fault
inside it, including a lease timeout, becomes `IdentityHostError` carrying the SQLSTATE only, so the
admission boundary records its refusal and stops the listener. An error thrown by the caller's own
work passes through unchanged. `connect` opens the dedicated LISTEN connection. The identity pool
never serves application queries and query pools never serve identity contexts.

## Settings

`PostgresSettings`, overridable per host and read from `TSPOSTGRES_*` when not overridden:

| Field | Default | Variable | Meaning |
|---|---|---|---|
| `poolMin` | 0 | `TSPOSTGRES_POOL_MIN` | Floor the idle reaper keeps. Connections are created on lease, never up front. |
| `poolMax` | 5 | `TSPOSTGRES_POOL_MAX` | Connections at once. |
| `poolTimeoutSeconds` | 10 | `TSPOSTGRES_POOL_TIMEOUT_S` | A lease waits this long, then fails with `DatabaseConnectError`. |
| `statementTimeoutMs` | 15000 | `TSPOSTGRES_STATEMENT_TIMEOUT_MS` | Server-side `statement_timeout` on every pooled connection. |
| `connectTimeoutMs` | 5000 | `TSPOSTGRES_CONNECT_TIMEOUT_MS` | One physical connection attempt, so an unreachable database never stalls. |
| `poolMaxIdleSeconds` | 60 | `TSPOSTGRES_POOL_MAX_IDLE_S` | An idle connection above `poolMin` is closed after this. |

Out-of-range or non-numeric values throw `DatabaseConfigurationError`.

## Errors

Every failure carries a fixed public message and the SQLSTATE when the server gave one; driver
text, host names, addresses and row values never reach an error or a log line.

| Class | When |
|---|---|
| `DatabaseError` | Base; also any unclassified driver failure (`sqlstate` kept). |
| `DatabaseConfigurationError` | Bad settings or a host argument that is not a `service/purpose` name. |
| `DatabaseConnectError` | Credential unavailable, DSN unusable, database unreachable, pool timeout or closed pool, SQLSTATE class `08`. |
| `StatementTimeout` | SQLSTATE `57014`. |
| `ReadOnlyViolation` | SQLSTATE `25006`, `42501`. |
| `InvalidStatement` | SQLSTATE `42601`, `42P02`. |
| `IdentityHostError` | Identity host `atomicWrite` faults. |

Known limit: `sqlstateOf` accepts any five-character `[0-9A-Z]` driver `code`, so a Node socket error
whose native code has exactly five letters (`EPIPE`, `EBUSY`, `EINTR`) is reported as a
`DatabaseError` (code `INTERNAL`) carrying that string as its `sqlstate`, not as a
`DatabaseConnectError`. Longer native codes (`ECONNREFUSED`, `ETIMEDOUT`) classify as
`DatabaseConnectError` with no SQLSTATE. No value or host text is exposed either way.

## Logging

The library declares the `tspostgres` target and never opens a file; the host opens it
(`initLog(path, false, "tspostgres")`). Records name the credential (`secret_name=...`), the
operation, the exception class and the SQLSTATE or native code (`ECONNREFUSED`), never a DSN, SQL,
parameter or driver message.

## Differences from pypostgres

- The `Database` / `init_db` query layer (read-only snapshots, `Page` completeness, row limits) is
  not ported; only the connection supply is.
- A bounded pool of this module replaces `psycopg_pool`, which has no Node twin. It creates on
  lease; `poolMin` is the floor the idle reaper keeps, and it does not refill in the background.
- `connect()` returns a client the caller closes, instead of a context manager.
- Work is a callback, because JavaScript has no context-manager protocol; nested joining follows the
  async context (`AsyncLocalStorage`).
- No pytest-style scratch-schema guard: that guard is specific to Python's test runner.
- Errors from a caller's SQL inside `atomicWrite` are sanitized `DatabaseError`s, not raw driver errors.
- Open pools keep the process alive: call `closeHosts()` at shutdown. An idle connection above
  `poolMin` is closed by the reaper after `poolMaxIdleSeconds`.

## Build, test, consume

```
npm install && npm test    # builds src/ to the tracked dist/, then node --test tests/*.test.mjs
```

The suite covers the pool (fake clients), DSN forms, error classification, settings, name-only
failure paths with a sentinel proving no error or log line carries a credential or host, and real
connections opened by stored name against a disposable server. `tests/disposable-postgres.mjs`
starts a throwaway PostgreSQL (its own data directory, trust auth on loopback, a free port); the
suite stores the credential `tspostgres/selftest` in the real Secret Service for the run and removes
it after, so the whole path (D-Bus reveal, DSN, pool, driver) runs for real while no fleet database
is touched. It proves rows keyed by column name, commit and rollback with the caller's own error
rethrown, nested joining and an inner failure rolling everything back, sanitized SQLSTATEs
(duplicate key, division by zero), the statement timeout, the lease timeout, identity host errors,
LISTEN/NOTIFY delivered only after commit, a server-terminated pooled connection replaced, the
default connection and a bounded `closeHosts`. They skip with a stated reason when the Secret
Service or the server binaries are unavailable.

Opening one physical connection costs about 0.4 s (credential reveal over D-Bus plus the connect), so
size lease timeouts for it. Consumers load `dist/` through the package `exports` map, through the
project's `@modules/tspostgres` alias or a vendored `npm pack` tarball installed under
`@modules/tspostgres`; sibling families are imported as `../../<family>/dist/index.js`. Runtime
dependencies: `pg` and `pg-connection-string`.
