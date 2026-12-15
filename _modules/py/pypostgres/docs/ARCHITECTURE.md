# pypostgres architecture

runtime owns the process-local init/get/close registry and loads the adapter
lazily. Database owns instrumented operations over Backend/Cursor, implemented
by the PostgreSQL adapter. statements binds page metadata with PostgreSQL
markers. rows projects tuples under their original column names. Page carries
SQL metadata. Settings and failures consume pyconfig, pyvalidate and pyerrors
directly. TransactionCursor adds a scoped dictionary buffer over that same
adapter cursor. Database owns its lease lifetime; the adapter owns
commit/rollback. Shared error classification sanitizes statement failures
before caller catch blocks, while a failed-scope flag prevents a swallowed
error from committing.

PostgreSQL uses psycopg_pool.ConnectionPool. SecretConnection resolves its
stored service/purpose name through pysecrets on physical connection creation.
It sanitizes failures before pool workers can log them. The pool retains the
name, not a revealed DSN. The driver necessarily retains connection state.
PostgresCursor forces prepared execution, including parameterless SQL, to
refuse multiple statements without introducing a SQL parser. Read-only caller
transactions request REPEATABLE READ with a READ ONLY connection. Scoped bind
uses psycopg ClientCursor.mogrify without execution or logging. Native
statusmessage is exposed on the scoped cursor, and driver SQLSTATE survives the
canonical DatabaseError classification with no raw exception message. On the
query pool, with pool_min=0, every returned lease is physically closed before
pool return, including when other clients are queued.

identity.py owns a second, dedicated pool and the direct listener factory.
atomic_write leases autocommit pool connections and wraps each lease in one
explicit psycopg transaction; connections carry dict_row because pyidentity
addresses result columns by name. Each host keeps one ContextVar holding the
connection of the transaction it has open in the calling context: a nested
atomic_write yields that connection without leasing, the outermost scope alone
commits or rolls back, and current_connection() exposes it to host code nested
inside the operation. A lease returns to the identity pool open at any
pool_min: atomic_write never closes it, so the pool keeps the connection idle
until max_idle and consecutive atomic_write calls reuse one backend. connect_fn creates an unpooled autocommit
connection per LISTEN thread. The listener owns that connection for the
connection lifetime, so it never holds a pool slot; pyidentity's stop path may
close it before the context exits, and repeated close is safe. The identity
pool never serves application queries and query pools never serve identity
contexts, so long query leases cannot starve admission. Identity failures
surface as IdentityHostError, a DatabaseError and RuntimeError; pyidentity's
admission boundary catches it, records last_refusal, stops the listener and
returns None, so a failed admission does not escape with a live LISTEN
connection. pyidentity owns admission, readiness and revocation semantics.

A page uses two statements in one read-only snapshot. One source CTE and one
limited page CTE compute available, returned and complete. The row statement
executes the original source with a bounded fetch. This preserves duplicate
column names so rows can reject them. Python checks fetched count against SQL
returned and rejects inconsistent metadata. It never replaces the public
completeness fields. A plain query probes max_rows plus one and raises on
overflow. Applications must supply deterministic SQL and ordering where page
membership matters.

Database methods call pylogger directly for statement identifiers, parameter
counts, duration_ms, outcomes and safe classified errors. They do not log SQL
or values. pypostgres logs identity lease intent and outcome on its own target
at debug with no SQL, bound values, DSN or exception message. Identity semantic
events stay on pyidentity's ident.binding target. The consumer initializes
logging and owns startup/shutdown and runtime adoption.

SQLite is a separate canonical module (pysqlite). No SQLite code, dialect enum
or engine-dispatch branch exists here. The registered suites execute through
Cortex-PG's authorized runners; test source and fake fixtures are not
real-engine proof.

[API and acceptance state](README.md), [index](INDEX.md),
[source history](CHANGELOG.md).
