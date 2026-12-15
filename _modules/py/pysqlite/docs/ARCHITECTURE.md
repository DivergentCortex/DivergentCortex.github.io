# pysqlite architecture

runtime owns the process-local init/get/close registry and loads the adapter
lazily. Database owns instrumented operations over Backend/Cursor, implemented
by the SQLite adapter. statements binds page metadata with SQLite markers.
rows projects tuples under their original column names. Page carries SQL
metadata. Settings and failures consume pyconfig, pyvalidate and pyerrors
directly. TransactionCursor adds a scoped dictionary buffer over that same
adapter cursor. Database owns its lease lifetime; the adapter owns
commit/rollback. Shared error classification sanitizes statement failures
before caller catch blocks, while a failed-scope flag prevents a swallowed
error from committing.

SQLiteBackend opens a fixed pool_max set of sqlite3 connections over an
owner-supplied URI when pool_min is positive. The URI uses mode=ro for readers
and mode=rw or rwc for writers, and every lease sets PRAGMA query_only and
busy_timeout. At pool_min=0 it validates connectivity, closes the probe, and
creates exclusive connections on demand under the same capacity condition.
Every returned zero-minimum lease is physically closed. A Condition protects
exclusive leases and wakes borrowers during shutdown. Lock waits are bounded by
min(busy_ms, statement_timeout_ms), and a progress handler enforces the
statement deadline. A reader lease begins with a deferred BEGIN, which pins both
page statements to one read snapshot; a writer lease begins with BEGIN
IMMEDIATE, which takes the write lock before the first statement so a scope that
reads and then writes waits for the lock within busy_timeout instead of failing
at once with SQLITE_BUSY. A failed rollback quarantines the backend so
contaminated state is never reused, and records an error naming the file. Close
waits for active leases within pool_timeout_seconds.

Driver sqlite3 errors are masked to the SQLite primary result code and
classified as ReadOnlyViolation (READONLY, AUTH, PERM), StatementTimeout
(INTERRUPT, BUSY, LOCKED) or DatabaseError. The adapter cursor exposes only
description, rowcount, execute and fetchmany: SQLite has no mogrify or command
tag, so the scoped cursor has no bind or statusmessage, and DatabaseError
carries no sqlstate.

A page uses two statements in one read snapshot. One source CTE and one limited
page CTE compute available, returned and complete. The row statement executes
the original source with a bounded fetch. This preserves duplicate column names
so rows can reject them. Python checks fetched count against SQL returned and
rejects inconsistent metadata. It never replaces the public completeness
fields. A plain query probes max_rows plus one and raises on overflow.
Applications must supply deterministic SQL and ordering where page membership
matters.

Database methods call pylogger directly for statement identifiers, parameter
counts, duration_ms, outcomes and safe classified errors. They do not log SQL
or values. The consumer initializes logging and owns startup/shutdown and
runtime adoption.

PostgreSQL is a separate canonical module (pypostgres). No PostgreSQL code,
dialect enum or engine-dispatch branch exists here. Native SQLite execution is
blocked on the operator's choice of authorized runner; the pure-fake suite is not engine proof.

[API and acceptance state](README.md), [index](INDEX.md),
[source history](CHANGELOG.md).
