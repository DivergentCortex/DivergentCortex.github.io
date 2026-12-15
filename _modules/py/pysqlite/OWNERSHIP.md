# First-party ownership

This directory is Divergent Cortex fleet source code, not vendor code or an
external dependency. It has no external upstream implementation.

Author changes here and test them here. Consumers use one project-base _modules
link to the whole modules repository and bare-name Python imports after their
entry-point bootstrap. Packaging materializes the whole link. A packaged copy
is not an authoring location; fix the canonical source.

pysqlite owns SQLite runtime connection lifecycle, exclusive file leases,
parameterized execution and SQL-keyed results. PostgreSQL is a separate module
(pypostgres); this family holds no PostgreSQL code or engine dispatch. Agents
keep migrations, DDL and audits on governed database MCP tools. Config belongs
to pyconfig, validation to pyvalidate, public errors to pyerrors and recording
to pylogger. SQLite needs no credential store.

The package is not yet approved for service adoption: native SQLite proof is
blocked on the operator's choice of authorized runner. See [status and proof boundaries](docs/README.md).
