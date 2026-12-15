# First-party ownership

This directory is Divergent Cortex fleet source code, not vendor code or an
external dependency. It has no external upstream implementation.

Author changes here and test them here. Consumers use one project-base _modules
link to the whole modules repository and bare-name Python imports after their
entry-point bootstrap. Packaging materializes the whole link. A packaged copy
is not an authoring location; fix the canonical source.

pypostgres owns PostgreSQL runtime connection lifecycle, pooling, parameterized
execution, SQL-keyed results and the pyidentity atomic_write/connect_fn host
interfaces. SQLite is a separate module (pysqlite); this family holds no SQLite
code or engine dispatch. Agents keep migrations, DDL and audits on governed
database MCP tools. Credential retrieval belongs to pysecrets, config to
pyconfig, validation to pyvalidate, public errors to pyerrors and recording to
pylogger.

The package is cleared for service adoption. See
[acceptance status and proof](docs/README.md).
