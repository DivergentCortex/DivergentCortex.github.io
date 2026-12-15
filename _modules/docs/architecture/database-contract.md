# Database Connection Technical Contract

Fleet policy belongs to `cortex-toolbox:database-standards`,
`cortex-toolbox:api-standards`, `cortex-toolbox:module-standards`,
`cortex-toolbox:secrets-standards` and `cortex-toolbox:logging-standards`.
This document specifies the required behavior of the canonical database engine
modules. Their OWNERSHIP and README files carry current implementation and
service-adoption state.

PostgreSQL and SQLite are two separate canonical Python
modules, `pypostgres` and `pysqlite`. One database engine, one canonical module.
Each owns its API, tests, documentation, lifecycle and independent acceptance,
and neither holds up the other. Consumers import the module for the engine they
actually use.

- `pypostgres` owns PostgreSQL connections, pooling, transactions, pysecrets
  credential resolution and LISTEN connections.
- `pysqlite` owns SQLite connections, transactions, file handling and
  concurrency.

Common functionality may be shared internally where justified. The current
choice is duplication of the engine-neutral query contracts so that neither
module depends on the other; each module's README names its own layout.

The database modules serve running services. They are not an agent-side
database administration, DDL, migration or audit path. Those operations remain
on governed database MCP tools.

A completed implementation owns one process-scoped pool per named connection,
opened at service startup and closed at shutdown. PostgreSQL uses psycopg's
supported pool, not a local imitation. SQLite lifecycle has an explicit bounded
concurrency and cleanup contract. Engine implementations do not cross modules.

pypostgres resolves PostgreSQL connection credentials directly through
pysecrets. Callers pass only a stored service/purpose name, never a DSN or
password. SQLite takes an owner-supplied file path and does not need a
credential. No raw environment fallback, parameter value, SQL text or driver
exception value is logged or returned as a public failure. Settings ingestion
goes through pyconfig; repeated bounds and coercion checks go through
pyvalidate. Errors reuse pyerrors codes and fixed public messages. Each
operational function records its own intent/outcome/error through pylogger.

Queries carry values as driver parameters. Application-authored SQL remains
trusted source, not a request-controlled query language. Drivers enforce single
statements. Read-only operation fails closed at the public operation boundary
and at the actual role/connection. Reader-role denial is proven on a real
backend, not inferred from a fake that refused execute.

SQL column names remain the result dictionary names without case conversion or
alias mapping. Duplicate names fail rather than silently discard data. A capped
query carries honest returned/available/complete metadata computed by SQL;
Python transports it and may reject inconsistent results but never replaces the
fields with locally calculated values. Original row columns contain no injected
count column. Metadata and page rows share one requested snapshot. Source
queries must be deterministic within that snapshot and supply ordering when
paging needs it.

A query without a Page result must raise on overflow rather than silently
truncate. Timeouts, pool limits and row bounds are explicit. No retry or
fallback success value masks an execution failure.

pyidentity owns no pool and no credential. It runs each operation on a
caller-supplied connection or `atomic_write`, and otherwise on the pypostgres
identity host named at `init_identity`. `pypostgres.IdentityHost` supplies
`atomic_write`, which leases one transactional connection with dictionary rows,
and `connect_fn`, which opens a direct autocommit LISTEN connection. Both use
the same stored service/purpose name. pyidentity owns identity policy. See
[pypostgres](../../py/pypostgres/docs/README.md#identity-host-interfaces).

Tests separate pure contract fixtures, real-driver API compatibility and actual
disposable-database behavior. A denied test remains unverified; another runner
or reconstructed payload never bypasses the denial. SQL semantics verified by
MCP alone do not establish a Python module's runtime path. No production DSN is
used for acceptance. Service adoption and process reload require their own
running-uptake proof.

## TypeScript implementation

`ts/tspostgres` ([README](../../ts/tspostgres/README.md)) implements the PostgreSQL connection supply
of this contract natively for Node: callers pass only a stored service/purpose name; the credential
is resolved through `ts/tssecrets` in-process and the DSN never returns to a caller; pools are
bounded and process-scoped (`initConnection`, `getConnectionHost`, `getIdentityHost`, `closeHosts`);
timeouts are explicit (lease, statement, connect); every driver failure reaches callers as a
`DatabaseError` with a fixed message and the SQLSTATE only, and no DSN, SQL text, parameter value or
driver message is logged. `tsidentity` owns no pool and no credential and takes `getIdentityHost`'s
`atomicWrite` and `connect`. The `Database`/`init_db` query layer (read-only snapshots, `Page`
completeness) is not ported. A bounded pool of the module replaces `psycopg_pool`, which has no Node
twin. Its tests run against a disposable server, never a fleet database.

Current implementation and open acceptance:
[pypostgres](../../py/pypostgres/docs/README.md) and
[pysqlite](../../py/pysqlite/docs/README.md). pysqlite's native proof is
blocked on the operator's choice of authorized runner.
