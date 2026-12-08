# Secrets Module Technical Contract (TypeScript)

The shared technical contract for every secrets implementation is
[secrets-contract.md](../../docs/architecture/secrets-contract.md). `cortex-toolbox:secrets-standards`
owns fleet credential policy, `cortex-toolbox:module-standards` owns consumption and
`cortex-toolbox:logging-standards` owns operational records.

`ts/tssecrets` implements that contract natively for Node: the same store, the same names, the same
handle guarantees, with the differences listed in [README.md](README.md#differences-from-pysecrets)
and the TypeScript section of the shared contract. The API, behavior and tests of this module state
what is implemented; this contract does not certify service adoption or running uptake.
