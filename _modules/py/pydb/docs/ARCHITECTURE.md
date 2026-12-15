# pydb architecture

runtime owns the process-local init/get/close registry and loads the selected
adapter lazily. Database owns instrumented operations over Backend/Cursor,
implemented by PostgreSQL and SQLite. statements binds metadata SQL; rows
projects tuples under their original column names. Page carries SQL metadata.
Settings and failures consume pyconfig, pyvalidate and pyerrors directly.
TransactionCursor adds a scoped dictionary buffer over that same adapter
cursor. Database owns its lease lifetime; the adapter owns commit/rollback.
Shared error classification sanitizes statement failures before caller catch
blocks, while a failed-scope flag prevents a swallowed error from committing.

PostgreSQL uses psycopg_pool.ConnectionPool. SecretConnection resolves its
stored service/purpose name through pysecrets on physical connection creation.
It sanitizes failures before pool workers can log them. The pool retains the
name, not a revealed DSN. The driver necessarily retains connection state.
PostgresCursor forces prepared execution, including parameterless SQL, to
refuse multiple statements without introducing a SQL parser.

SQLite opens a fixed pool_max set of connections over an owner-supplied URI
when pool_min is positive. At zero it validates connectivity, closes the probe,
and creates exclusive connections on demand under the same capacity condition.
Both engines physically close each returned zero-minimum lease. PostgreSQL
closes before pool return, so even queued clients receive a new connection.
Read-only caller transactions use the same snapshot semantics as pages.
Scoped bind uses psycopg ClientCursor.mogrify without execution or logging;
SQLite refuses this unsupported operation. Native statusmessage is exposed on
the scoped cursor (None on SQLite); driver SQLSTATE survives the canonical
DatabaseError classification with no raw exception message.
A Condition protects exclusive leases and wakes borrowers during shutdown.
No lease starts after close. Idle connections close immediately; active leases
close on return. Shutdown waits up to pool_timeout_seconds. A failed rollback
closes the backend to further borrowing rather than reusing contaminated state.
busy_timeout and a progress deadline bound lock waits and execution.

A page uses two statements in one read-only snapshot: PostgreSQL REPEATABLE
READ or SQLite BEGIN. One source CTE and one limited page CTE compute available,
returned and complete. The row statement executes the original source with a
bounded fetch. This preserves duplicate column names so rows can reject them;
SQLite wrappers would otherwise silently rename duplicates.

Python checks fetched count against SQL returned and rejects inconsistent
metadata. It never replaces the public completeness fields. A plain query
probes max_rows plus one and raises on overflow. Applications must supply
deterministic SQL and ordering where page membership matters.

Database methods call pylogger directly for statement identifiers, parameter
counts, duration_ms, outcomes and safe classified errors. They do not log SQL
or values. Each operation commits on success and rolls back on failure.
The consumer initializes logging and owns startup/shutdown and runtime adoption.

The registered suites include a concurrent commit between actual page
statements. They must execute through the authorized engine runners; test
source and fake fixtures are not real-engine proof.

[API and acceptance state](README.md), [index](INDEX.md),
[source history](CHANGELOG.md).
