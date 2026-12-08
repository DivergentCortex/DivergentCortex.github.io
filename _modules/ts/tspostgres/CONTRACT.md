# Database Connection Technical Contract (TypeScript PostgreSQL)

The shared technical contract for the canonical database engine modules is
[database-contract.md](../../docs/architecture/database-contract.md). Fleet policy belongs to
`cortex-toolbox:database-standards`, `postgres-standards`, `secrets-standards`,
`module-standards` and `logging-standards`.

`ts/tspostgres` implements the PostgreSQL connection supply of that contract natively for Node:
callers pass only a stored service/purpose name, the credential is resolved through
[tssecrets](../tssecrets/CONTRACT.md) in-process, pools are bounded and process-scoped, and no DSN,
parameter value, SQL text or driver message is logged or returned. The API, the differences from
`py/pypostgres` and the tests are in [README.md](README.md); the tests state what is implemented, and
this contract does not certify service adoption or running uptake.
