# pydb

Synchronous PostgreSQL and SQLite connections for running services.
Applications own their SQL and schemas. Agent-side administration, DDL,
migrations and audits stay on the governed database MCP tools.

## Acceptance status

Candidate, not cleared for service adoption. Current contract and
real-engine suites require the approved runners and independent review.
Native SQLite
execution is still held for the operator's authorized runner decision.
No production service has been migrated or restarted.

## Loading

The consumer's project-base _modules link points at the whole modules tree.
Its launcher supplies _modules/py on PYTHONPATH. Bootstrap once at entry:

```python
from pypaths import add_module_path
add_module_path()

from pydb import close_db, get_db, init_db
```

Initialize pylogger using the consumer's project paths before opening pydb.
The consumer owns its log target and shutdown. PostgreSQL dependencies are in
../requirements.txt; SQLite use does not import psycopg or psycopg-pool.

## Lifecycle

`init_db(backend, *, secret_name=None, path=None, read_only=True,
name="default", create=False) -> Database` opens one instance per process/name.
backend is "postgres" or "sqlite". Duplicate initialization fails.

For PostgreSQL, supply only a stored service/purpose name. pydb calls pysecrets
on each physical connection creation. Callers never pass a DSN or password.
Use a reader-role credential unless write access is explicitly required.

For SQLite, supply a path from the consuming project's paths module.
Readers use mode=ro and query_only. Writers require read_only=False; creation
also requires create=True. Missing files are otherwise refused.
SQLite secret_name, PostgreSQL path and read-only creation are invalid.

`get_db(name="default") -> Database` returns the registered instance.
`close_db(name="default") -> None` closes and removes it; an absent name is
harmless. Call close_db at shutdown. Closed instances refuse further queries.

## Queries

SQL is trusted application source. Supply values separately as a sequence or
mapping: PostgreSQL uses %s or %(key)s; SQLite uses ? or :key.
Drivers enforce one statement. pydb does not parse or sanitize SQL syntax.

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
caller errors and cancellation. The default requires a writer instance.
Use read_only=True on either instance type for a read-only snapshot on one
lease: PostgreSQL REPEATABLE READ with READ ONLY, SQLite BEGIN with query_only.
Verify-then-execute statements within that scope use the same connection.
Driver failures are sanitized immediately; a caught statement or bind failure
still prevents commit.
A commit failure can have an uncertain outcome: callers must reconcile using
their application identifiers, not blindly retry.

The scoped cursor provides `execute(statement_name, sql, params=()) -> None`,
`fetchone() -> dict[str, object] | None`, `fetchall() -> list[dict[str, object]]`
and `rowcount: int` (the driver count). `statusmessage: str | None` exposes the
native PostgreSQL command tag after execution; SQLite returns None because its
driver has no equivalent. `bind(sql, params=()) -> str` returns PostgreSQL
ClientCursor.mogrify output on the same connection without execution. This is
driver-adapted SQL, not server parsing or authorization. It is never logged by
pydb; callers own its handling and must not put it in logs. Continue to pass
values separately to execute after classification. SQLite bind raises
InvalidStatement because sqlite3 has no native mogrify equivalent.
`DatabaseError.sqlstate: str | None` preserves PostgreSQL driver SQLSTATE
separately from the fixed pyerrors public message/classification. It is None
for SQLite and failures with no server code. Status, bind and result access
expire when the scope ends. Each execute buffers at most max_rows
plus an overflow probe, rejecting excess rows rather than truncating. Fetches
consume that buffer; another execute discards unread rows. Each statement logs
its name, parameter count, row count and duration. The cursor expires at scope
exit and exposes no public driver connection. Do not nest Database calls
inside it: they borrow separate leases, not this transaction.

PostgreSQL supports FOR UPDATE and transactional DDL. SQLite supports
transactional DDL and holds a database writer lock after a write, not a
PostgreSQL-style row lock. Its configured progress deadline covers the lease.
Backend/Cursor remains the internal adapter seam, not a public query path.
Duplicate column names raise DuplicateColumnError. Page source must be
deterministic within its snapshot and ordered when page membership matters.
An existing source LIMIT belongs to that dataset. Terminators are not stripped.
_pydb_limit is reserved for metadata binding.

## Configuration

init_db loads these once through pyconfig and validates them through pyvalidate:

| Variable | Default | Bounds |
| --- | --- | --- |
| PYDB_POOL_MIN | 1 | Integer, zero through pool_max |
| PYDB_POOL_MAX | 5 | Positive integer |
| PYDB_POOL_TIMEOUT_S | 10 seconds | Finite, strictly positive |
| PYDB_STATEMENT_TIMEOUT_MS | 15000 ms | Integer, 1 through signed 32-bit maximum |
| PYDB_MAX_ROWS | 10000 rows | Positive integer |
| PYDB_PAGE_LIMIT | 500 rows | Positive integer |
| PYDB_SQLITE_BUSY_MS | 5000 ms | Integer, zero through signed 32-bit maximum |

Default page size is min(page_limit, max_rows); explicit limits must be within
1 through max_rows. With pool_min greater than zero, SQLite opens pool_max
exclusive leases. With pool_min=0, both adapters physically close every returned
lease, including error exits, and create replacements for later callers while
retaining the pool_max concurrency bound. SQLite validates the file at open
without retaining an idle connection in that mode. PostgreSQL uses a zero-minimum
pool but explicitly closes returns, including when other clients are queued.
Lock waits use min(sqlite_busy_ms, statement_timeout_ms),
and query execution has a progress-handler deadline. pydb does not change
SQLite journal mode.

## Diagnostics and verification

Use non-secret statement identifiers. pylogger records parameter counts,
duration_ms, row counts and pyerrors-classified failures. SQL text, bound
values, DSNs and raw exception messages are not recorded or raised publicly.
Driver memory and debugger-local capture are outside this guarantee.

Cortex-PG's registered pydb-postgres suite runs the real disposable-cluster
tests. Its fixture replaces only pysecrets storage with an in-memory backend
seeded from non-secret trust-socket settings; actual lookup/reveal and pools
still run. No vault entry changes. pydb-contract runs the four contract files
in tests/. tests/integration/test_sqlite.py needs its separately approved
SQLite runner. Fake proof alone is not adapter acceptance.

Axon's database-execution restrictions remain intact.

[Architecture](ARCHITECTURE.md), [file index](INDEX.md),
[history](CHANGELOG.md), [shared technical contract](../CONTRACT.md).
