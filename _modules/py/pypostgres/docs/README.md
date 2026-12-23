# pypostgres

Synchronous PostgreSQL connections for running services.
Applications own their SQL and schemas. Agent-side administration, DDL,
migrations and audits stay on the governed database MCP tools.

## Acceptance status

Cleared for service adoption: both ravens passed the PostgreSQL surface
(modules changelog slot 2026.11.10.1917). Real-PostgreSQL proof runs through
the cortex-pg `pg_test` suites `pypostgres-contract` and `pypostgres-real`.
Each consumer retires its own local psycopg connector on its own task.

## Loading

The consumer's project-base _modules link points at the whole modules tree.
Its launcher supplies _modules/py on PYTHONPATH. Bootstrap once at entry:

```python
from pypaths import add_module_path
add_module_path()

from pypostgres import close_db, get_db, init_db
```

Initialize pylogger using the consumer's project paths before opening
pypostgres. The consumer owns its log target and shutdown. Dependencies are in
../requirements.txt.

## Lifecycle

`init_db(secret_name, *, read_only=True, name="default", settings=None) -> Database`
opens one instance per process/name. Duplicate initialization fails. PostgreSQL is the
only engine in this module; there is no backend selector and no SQLite path.

`settings` is a `PostgresSettings` that applies to that instance's pool size,
statement timeout, row cap, page limit and idle limit only, so one process can hold
a read instance on the defaults beside a write instance whose statement timeout is
minutes. It is checked against the bounds in Configuration; an invalid one raises
`DatabaseConfigurationError` before any pool opens. Without it the instance reads the
`PYPOSTGRES_*` variables once, with the same checks and the same errors as before.

Supply only a stored service/purpose name. pypostgres calls pysecrets on each
physical connection creation. Callers never pass a DSN or password. Use a
reader-role credential unless write access is explicitly required. A credential
backend failure is not a database failure: before opening a pool or connection,
pypostgres resolves the stored name and lets `pysecrets.VaultError` (for example
`BackendUnavailable` or `CredentialNotFound`) propagate unchanged. Other
setup failures remain `DatabaseConnectError`.

`get_db(name="default") -> Database` returns the registered instance.
`close_db(name="default") -> None` closes and removes it; an absent name is
harmless. Call close_db at shutdown. Closed instances refuse further queries.

## Queries

SQL is trusted application source. Supply values separately as a sequence or
mapping using %s or %(key)s. Drivers enforce one statement. pypostgres does not
parse or sanitize SQL syntax.

- `query(statement_name, sql, params=()) -> list[dict[str, object]]` preserves
  SQL column names and raises RowLimitExceeded if max_rows is exceeded.
- `query_page(statement_name, sql, params=(), *, limit=None) -> Page` carries
  rows plus SQL-computed returned, available and complete. Metadata and rows
  share one read-only snapshot. Python rejects inconsistent metadata rather
  than synthesizing public counts.
- `execute(statement_name, sql, params=()) -> int` commits and returns driver
  rowcount. Read-only instances refuse writes before borrowing a connection.

Each operation above owns its transaction. For several writer statements:

```python
with database.transaction("apply-plan") as cursor:
    cursor.execute("claim", "SELECT id FROM jobs WHERE id=%s FOR UPDATE", (job_id,))
    claim = cursor.fetchone()
    cursor.execute("event", "INSERT INTO events(job_id) VALUES (%s)", (job_id,))
```

`transaction(statement_name, *, read_only=False) -> ContextManager[TransactionCursor]`
leases one connection, commits on clean exit and rolls back on errors, including
caller errors and cancellation. After rollback, a caller's own non-driver exception
is re-raised unchanged; database and driver failures retain sanitized messages.
The default requires a writer instance.
Use read_only=True on either instance type for a read-only REPEATABLE READ
snapshot on one lease. Verify-then-execute statements within that scope use the
same connection. Driver failures are sanitized immediately; a caught statement
or bind failure still prevents commit. A commit failure can have an uncertain
outcome: callers must reconcile using their application identifiers, not
blindly retry.

The scoped cursor provides `execute(statement_name, sql, params=()) -> None`,
`fetchone() -> dict[str, object] | None`, `fetchall() -> list[dict[str, object]]`
and `rowcount: int` (the driver count). `statusmessage: str | None` exposes the
native PostgreSQL command tag after execution. `bind(sql, params=()) -> str`
returns PostgreSQL ClientCursor.mogrify output on the same connection without
execution. This is driver-adapted SQL, not server parsing or authorization. It
is never logged by pypostgres; callers own its handling and must not put it in
logs. Continue to pass values separately to execute after classification.
`DatabaseError.sqlstate: str | None` preserves PostgreSQL driver SQLSTATE
separately from the fixed pyerrors public message and classification. Status,
bind and result access expire when the scope ends. Each execute buffers at most
max_rows plus an overflow probe, rejecting excess rows rather than truncating.
Fetches consume that buffer; another execute discards unread rows. Each
statement logs its name, parameter count, row count and duration. The cursor
expires at scope exit and exposes no public driver connection. Do not nest
Database calls inside it: they borrow separate leases, not this transaction.

PostgreSQL supports FOR UPDATE and transactional DDL. Backend/Cursor remains
the internal adapter seam, not a public query path. Duplicate column names
raise DuplicateColumnError. Page source must be deterministic within its
snapshot and ordered when page membership matters. An existing source LIMIT
belongs to that dataset. Terminators are not stripped.
_pypostgres_limit is reserved for metadata binding.

## Identity host interfaces

pypostgres supplies the two database contexts pyidentity uses: one transactional connection with
dictionary rows, and one direct autocommit connection for the revocation LISTEN thread. Both use
one stored service/purpose name, and pypostgres resolves it through pysecrets only when it creates
a physical connection.

`get_identity_host(secret_name, *, settings=None) -> IdentityHost` returns the process's identity
host for one stored name and opens it on first use. `settings` apply when the host is first
opened. pyidentity calls it with the name and settings given to `pyidentity.init_identity`, for
every operation whose caller passes neither `conn` nor `atomic_write`. A service does not call it
itself. `close_hosts()` closes every shared host at shutdown.

`identity_host(secret_name, *, settings=None) -> IdentityHost` opens a host that the caller owns
and closes.

A service that names a default connection with `init_connection(secret_name, *, settings=None)`
can pass that connection's module-level `atomic_write` and `connect` to pyidentity instead.
Connexon, Conduxon and Memexon do this, so admission, detach and the revocation listener use the
same credential and pool settings as the service's own queries.

```python
import pyidentity

from pypostgres import atomic_write, connect, init_connection

init_connection("service/purpose")
pyidentity.init_identity("service/purpose", active_ttl_seconds=300)

state = pyidentity.ConnectionBindingState()
seat = pyidentity.auto_register(
    service_name="conduxon",
    state=state,
    atomic_write=atomic_write,
    connect_fn=connect,
    parent_transport=False,
)
# protected work: pyidentity.verify_process_binding(state) per call
```

An `IdentityHost` has these members:

- `atomic_write()` leases one connection from a dedicated identity pool, opens
  one transaction and yields the live psycopg connection with dictionary rows.
  Clean exit commits; an exception rolls back. pyidentity runs SET LOCAL,
  SELECT FOR UPDATE and the attachment INSERT inside this transaction.
  Dictionary rows are required because pyidentity addresses result columns by
  name.
- Transaction composition: an `atomic_write()` opened while the same host
  already has one open in the calling context joins that transaction instead
  of leasing another connection. Only the outermost block commits or rolls
  back, so related writes made through separate calls succeed or fail
  together, and an exception from a joined block reaches the outer block
  unchanged. A host application that wraps several identity operations and
  its own writes in one unit opens the outer `atomic_write()` itself.
- `current_connection() -> Connection | None` returns that open transaction's
  connection in the calling context, or None. Host data-access code nested in
  an identity operation reads it rather than opening its own connection.
  Contexts are isolated per thread and per asyncio task, and two hosts never
  share a transaction.
- `connect_fn()` creates one direct, unpooled autocommit connection for a
  LISTEN thread. The listener owns it for the connection lifetime; pyidentity's
  stop path may also close it to interrupt notifies(), and a repeated close is
  safe. A dead listener is replaced only by a fresh admission.
- The identity pool is separate from the `init_db` query pools, so long query
  leases cannot starve admission and identity dictionary rows cannot
  contaminate tuple-row query cursors. `close()` closes the pool once at
  shutdown.
- atomic_write failures surface as `IdentityHostError`, which is both a
  `DatabaseError` and a `RuntimeError`. pyidentity's admission boundary catches
  it, records `last_refusal`, stops the listener and returns None, so a failed
  admission never leaves a live LISTEN connection. Exceptions from connect_fn
  are handled by pyidentity's own listener boundary.

## Configuration

init_db, the identity host and the default connection load these once through pyconfig
and validate them through pyvalidate, unless the caller passes its own `PostgresSettings`:

| Variable | Default | Bounds |
| --- | --- | --- |
| PYPOSTGRES_POOL_MIN | 0 | Integer, zero through pool_max |
| PYPOSTGRES_POOL_MAX | 5 | Positive integer |
| PYPOSTGRES_POOL_TIMEOUT_S | 10 seconds | Finite, strictly positive |
| PYPOSTGRES_POOL_MAX_IDLE_S | 60 seconds | Finite, strictly positive |
| PYPOSTGRES_STATEMENT_TIMEOUT_MS | 15000 ms | Integer, 1 through signed 32-bit maximum |
| PYPOSTGRES_MAX_ROWS | 10000 rows | Positive integer |
| PYPOSTGRES_PAGE_LIMIT | 500 rows | Positive integer |

Default page size is min(page_limit, max_rows); explicit limits must be within
1 through max_rows. The default pool_min is zero, so a process holds no idle pool
connection (a server that needs a warm pool passes its own settings, or
init_identity(settings=...) for the identity pool). The idle rules in this
paragraph apply to all three pools: the `init_db` pool, the identity pool and
the default connection's pool. With pool_min greater than zero, the pool retains idle
connections up to pool_min and releases connections beyond it after
pool_max_idle_seconds. Every connection carries an application_name of
`<process>-<pid>-<role>`, cut to 63 characters, so pg_stat_activity names its
owner. The process name is read from `/proc/self/comm`. The role is `identity`
for the identity pool and `listen` for every direct LISTEN connection:
`IdentityHost.connect_fn()`, the default connection's `connect()` and
`ConnectionHost.connect_fn()`, and async connections. Every other connection
carries `pool`, including the default connection's pool. A
launcher-set PGAPPNAME is kept unchanged. With pool_min=0, the adapter physically closes every returned
lease, including error exits, and creates replacements for later callers while
retaining the pool_max concurrency bound. That close on return applies to the
`init_db` pool and the identity pool. The default connection's pool, which carries a
server's ordinary queries, returns each lease open for reuse and relies on
pool_max_idle_seconds to close it, so a busy server does not reconnect for every
query and an idle one drops to no pooled connection after that interval. Lock waits inside identity
admissions are bounded by pyidentity's own SET LOCAL lock_timeout, and other
statements by statement_timeout_ms.

## Diagnostics and verification

Use non-secret statement identifiers. pylogger records parameter counts,
duration_ms, row counts and pyerrors-classified failures. SQL text, bound
values, DSNs and raw exception messages are not recorded or raised publicly.
Driver memory and debugger-local capture are outside this guarantee.

Cortex-PG's registered pypostgres-contract suite runs the driver-free files in
tests/. Its pypostgres-real suite runs the disposable-cluster tests in
tests/integration/test_postgres.py, including the pyidentity admission round
trip, revocation refusal and nested atomic_write composition on a one-connection
pool. Its fixture replaces only pysecrets storage with
an in-memory backend seeded from non-secret trust-socket settings; actual
lookup/reveal and pools still run. No vault entry changes.

[Architecture](ARCHITECTURE.md), [file index](INDEX.md),
[history](CHANGELOG.md), [shared technical contract](CONTRACT.md).
