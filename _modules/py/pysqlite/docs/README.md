# pysqlite

Synchronous SQLite connections for running services over owner-supplied files.
Applications own their SQL and schemas. Agent-side administration, DDL,
migrations and audits stay on the governed database MCP tools.

## Acceptance status

Candidate. The source, documentation and
driver-free suite are built; native SQLite execution is blocked on the operator's
choice of authorized runner. The module is not cleared for service adoption until both raven PASSes
and that native proof exist. No production service has been migrated.

## Loading

The consumer's project-base _modules link points at the whole modules tree.
Its launcher supplies _modules/py on PYTHONPATH. Bootstrap once at entry:

```python
from pypaths import add_module_path
add_module_path()

from pysqlite import close_db, get_db, init_db
```

Initialize pylogger using the consumer's project paths before opening
pysqlite. The consumer owns its log target and shutdown. SQLite uses the
standard-library driver; this module declares no third-party dependency.

## Lifecycle

`init_db(path, *, read_only=True, name="default", create=False) -> Database`
opens one instance per process/name. Duplicate initialization fails. PostgreSQL
is a separate module (pypostgres); this family holds no PostgreSQL code and no
engine selector.

Supply a path from the consuming project's paths module. Readers open the file
with mode=ro and PRAGMA query_only. Writers require read_only=False. Creating a
missing file also requires create=True; a read-only creation is refused. A
missing file is never created implicitly.

`get_db(name="default") -> Database` returns the registered instance.
`close_db(name="default") -> None` closes and removes it; an absent name is
harmless. Call close_db at shutdown. Closed instances refuse further queries.

## Queries

SQL is trusted application source. Supply values separately as a sequence or
mapping using ? or :key. Drivers enforce one statement. pysqlite does not parse
or sanitize SQL syntax.

- `query(statement_name, sql, params=()) -> list[dict[str, object]]` preserves
  SQL column names and raises RowLimitExceeded if max_rows is exceeded.
- `query_page(statement_name, sql, params=(), *, limit=None) -> Page` carries
  rows plus SQL-computed returned, available and complete. Metadata and rows
  share one read snapshot. Python rejects inconsistent metadata rather than
  synthesizing public counts.
- `execute(statement_name, sql, params=()) -> int` commits and returns driver
  rowcount. Read-only instances refuse writes before borrowing a connection.

Each operation above owns its transaction. For several writer statements:

```python
with database.transaction("apply-plan") as cursor:
    cursor.execute("claim", "UPDATE jobs SET state = ? WHERE id = ?", ("claimed", job_id))
    cursor.execute("event", "INSERT INTO events(job_id) VALUES (?)", (job_id,))
```

`transaction(statement_name, *, read_only=False) -> ContextManager[TransactionCursor]`
leases one connection, commits on clean exit and rolls back on errors, including
caller errors and cancellation. The default requires a writer instance.
Use read_only=True on either instance type for a read-only snapshot on one
lease. Verify-then-execute statements within that scope use the same
connection. Driver failures are sanitized immediately; a caught statement
failure still prevents commit. A commit failure can have an uncertain
outcome: callers must reconcile using their application identifiers, not
blindly retry.

An exception the caller's own code raises inside the scope rolls the scope back
and leaves `transaction()` as `DatabaseError` with no cause attached, whatever
its type: the module reports nothing about the body but its `error_type` in the
log. `KeyboardInterrupt` and other `BaseException` cancellations roll back and
propagate unchanged. `pypostgres` follows the same rule. A caller that must
branch on its own exception type catches it inside the scope and decides there.

A writer scope (`execute`, and `transaction` without `read_only=True`) opens
with `BEGIN IMMEDIATE`: it takes the database write lock before its first
statement and waits for it within `min(busy_ms, statement_timeout_ms)`, so a
scope that reads and then writes cannot fail at once with SQLITE_BUSY because
another connection committed in between. A reader scope keeps the deferred
`BEGIN` and one read snapshot.

The scoped cursor provides `execute(statement_name, sql, params=()) -> None`,
`fetchone() -> dict[str, object] | None`, `fetchall() -> list[dict[str, object]]`
and `rowcount: int` (the driver count). Result access expires when the scope
ends.
Each execute buffers at most max_rows plus an overflow probe, rejecting excess
rows rather than truncating. Fetches consume that buffer; another execute
discards unread rows. Each statement logs its name, parameter count, row count
and duration. The cursor expires at scope exit and exposes no public driver
connection. Do not nest Database calls inside it: they borrow separate leases,
not this transaction.

SQLite supports transactional DDL and holds a database writer lock for a whole
writer scope, not a PostgreSQL-style row lock. Backend/Cursor remains the internal
adapter seam, not a public query path. Duplicate column names raise
DuplicateColumnError. Page source must be deterministic within its snapshot and
ordered when page membership matters. An existing source LIMIT belongs to that
dataset. Terminators are not stripped. _pysqlite_limit is reserved for metadata
binding.

## Configuration

init_db loads these once through pyconfig and validates them through
pyvalidate:

| Variable | Default | Bounds |
| --- | --- | --- |
| PYSQLITE_POOL_MIN | 1 | Integer, zero through pool_max |
| PYSQLITE_POOL_MAX | 5 | Positive integer |
| PYSQLITE_POOL_TIMEOUT_S | 10 seconds | Finite, strictly positive |
| PYSQLITE_STATEMENT_TIMEOUT_MS | 15000 ms | Integer, 1 through signed 32-bit maximum |
| PYSQLITE_MAX_ROWS | 10000 rows | Positive integer |
| PYSQLITE_PAGE_LIMIT | 500 rows | Positive integer |
| PYSQLITE_BUSY_MS | 5000 ms | Integer, zero through signed 32-bit maximum |

Default page size is min(page_limit, max_rows); explicit limits must be within
1 through max_rows. With pool_min greater than zero, SQLite opens pool_max
exclusive leases. With pool_min=0, the adapter physically closes every returned
lease, including error exits, and creates replacements for later callers while
retaining the pool_max concurrency bound. SQLite validates the file at open
without retaining an idle connection in that mode. Lock waits use
min(busy_ms, statement_timeout_ms), and query execution has a progress-handler
deadline. pysqlite does not change the SQLite journal mode. A lease whose
rollback failed quarantines the backend rather than reusing contaminated state.

## Diagnostics and verification

Use non-secret statement identifiers. pylogger records parameter counts,
duration_ms, row counts and pyerrors-classified failures. SQL text, bound
values, file contents and raw exception messages are not recorded or raised
publicly. Driver memory and debugger-local capture are outside this guarantee.

A service at the default info gate sees what changed. Info or success records
name the database: `init_db` (success), a completed write, a committed
transaction, and `close_db` removing a registry entry. Backend-level records
name the file instead: the backend opening and closing (info), a failed
connection setup and a rollback failure that closes the backend to new leases
(error). Error records name the database for a duplicate or read-only-create
`init_db` and for a failed query, page, write, transaction or backend close.
Rejected `init_db` arguments log an error without a name, and `get_db` on an
unregistered name raises `DatabaseConnectError` without a record.
Per-statement started and completed records (queries, pages, writes and the
statements inside a transaction) are debug and appear only when `CMLOG_LEVEL` or
`init_log(level=...)` enables debug.

Cortex-PG's pysqlite-contract suite runs the driver-free files in tests/. The
native 14-function suite in tests/integration/test_sqlite.py ships unrun:
the operator owns the authorized SQLite runner decision, and Axon refuses
SQL-bearing scripts. No native proof exists yet.

[Architecture](ARCHITECTURE.md), [file index](INDEX.md),
[history](CHANGELOG.md), [shared technical contract](CONTRACT.md).
