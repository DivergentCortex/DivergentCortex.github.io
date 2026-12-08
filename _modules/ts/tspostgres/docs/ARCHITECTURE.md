# tspostgres architecture

`runtime.ts` is the process-local registry: one `ConnectionHost` and one `IdentityHost` per stored
name, created on first use, and the default connection named by `initConnection`. Nothing in it
opens a connection.

Both hosts compose `pooled-host.ts`, which owns one `ClientPool` (`pool.ts`) and the factory for
unpooled LISTEN connections. The pool retains the stored name and a create function, never a
DSN. Its create function is `connectSecretClient` (`secret-client.ts`): reveal the credential
through `tssecrets`, turn the text into client options (`dsn.ts`, both libpq forms, the caller's
application name and `-c statement_timeout` merged with the stored options), connect with the
connect timeout, and reduce every failure to `DatabaseConnectError` with the exception class and
SQLSTATE or native code in the log.

`pool.ts` creates on lease up to `poolMax`, queues waiters up to the lease timeout, hands a released
connection to the oldest waiter, discards a connection that errors or ends, reaps idle connections
above `poolMin` after `poolMaxIdleSeconds`, and closes within a bound. It raises only the internal
`PoolTimeout` and `PoolClosed`, which `pooled-host.ts` translates and logs with the secret name.

`transaction.ts` runs one transaction on a lease: `BEGIN`, the caller's work on a `ClientConnection`
(the only wrapper over the driver client; every driver failure becomes a sanitized `DatabaseError`),
then `COMMIT`. A failing work rolls back and rethrows the caller's original error; a failing
`ROLLBACK` is logged by class and closes the connection without replacing that error.

`connection-host.ts` and `identity-host.ts` differ in how they present the transaction. Both keep the
open connection in an `AsyncLocalStorage`, so a nested call in the same async context joins the outer
transaction. The identity host additionally maps every `DatabaseError` out of `atomicWrite` to
`IdentityHostError`. `errors.ts` holds the hierarchy and `classifyError`, which reads a five-character
code as a SQLSTATE only when it carries a digit, so Node system codes such as `EPIPE` classify as
connection failures; `settings.ts` ingests
`TSPOSTGRES_*` through `tsconfig`; `types.ts` declares the connection shapes structurally identical to
the `tsidentity` host contract, so neither package imports the other.
