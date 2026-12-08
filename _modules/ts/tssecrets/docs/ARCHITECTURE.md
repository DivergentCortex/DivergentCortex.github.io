# tssecrets architecture

`credentials.ts` is the public orchestration: validate the name (`naming.ts`), audit the attempt
(`audit.ts`), call the backend, audit the outcome, return or throw. It holds the `Secret` handle,
which keeps only the name, its metadata and a backend reference; the value exists only in the
string `reveal()` returns.

`backend.ts` is the backend contract. `secretservice.ts` implements it against the freedesktop
Secret Service. Each operation runs through one helper that opens a `DbusConnection`
(`dbus-connection.ts`), resolves the default collection with `ReadAlias("default")`, runs the
operation and closes the connection in a `finally`. Operations that move a value also open an
encrypted session: `session-crypto.ts` performs the Diffie-Hellman exchange and derives the AES key
(`OpenSession`), decrypts what `GetSecret` returns, and encrypts what `CreateItem` receives.

`dbus-connection.ts` wraps `dbus-next` at message level. dbus-next leaves a pending call unsettled
when its socket fails, so every call is raced against the connection's error and one deadline for
the whole operation; either becomes `BackendUnavailable`. The session bus address comes from
`tsprocess` `sessionBusEnvironment`.

`audit.ts` writes one record per outcome to the `tssecrets` tslogger target. Its fields are the
credential name, outcome, caller, duration and an exception class; nothing in its signature takes a
value. `errors.ts` is the `VaultError` hierarchy; messages carry names and error-class names only.

Dependency direction: `errors` and `naming` import nothing from the package; `session-crypto` and
`dbus-connection` import `errors`; `secretservice` imports those; `credentials` imports the rest;
`index` re-exports.
