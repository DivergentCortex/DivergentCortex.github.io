# tssecrets

Native Node counterpart of `py/pysecrets`. It reads and writes the same Secret Service
(gnome-keyring) store by `<service>/<purpose>` name and returns a revealable `Secret` handle that
never holds, logs or returns a value except through `reveal()`.

Fleet credential policy is `cortex-toolbox:secrets-standards`; the technical contract is
[CONTRACT.md](CONTRACT.md); architecture is [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## API

```ts
import {
  getSecret, setSecret, listSecrets, removeSecret, Secret,
  VaultError, BackendUnavailable, CollectionLocked, CredentialNotFound, InvalidCredentialName,
} from "@modules/tssecrets";

const handle = await getSecret("synapse/palimpsest-reader-dsn"); // throws CredentialNotFound, never a null handle
const value = await handle.reveal();                              // the one materialization point; re-fetches every call
```

| Export | Signature | Notes |
|---|---|---|
| `getSecret` | `(name: string) => Promise<Secret>` | Always throws `CredentialNotFound` when no credential exists. |
| `setSecret` | `(name, value: string, metadata?: Record<string,string>) => Promise<void>` | Replaces an existing item. |
| `listSecrets` | `() => Promise<SecretEntry[]>` | Names and `{ name, rotated }`. Never a value. |
| `removeSecret` | `(name: string) => Promise<void>` | Throws `CredentialNotFound` when absent. |
| `Secret` | `name`, `metadata` (a copy), `reveal(): Promise<string>` | Frozen; `toString`, `toJSON`, `util.inspect` and template strings print `<Secret NAME REDACTED>`. |
| `validateName`, `NAME_PATTERN` | pysecrets policy | Exactly one `/`, one to three lowercase alphanumeric-hyphen tokens per side, 64 characters at most. |
| `setBackend` | `(backend \| null) => void` | Test seam and alternate store; `null` restores the Secret Service backend. |
| `SecretServiceBackend` | `new (options?: { timeoutMs? })` | The default backend. One whole operation, connection included, is bounded by `timeoutMs` (default 10000). |

Every function is async because the Secret Service is reached over D-Bus. Errors are
`VaultError` subclasses: `BackendUnavailable` (no session bus, no Secret Service, timeout),
`CollectionLocked`, `CredentialNotFound`, `InvalidCredentialName`, `AuditWriteFailed`. A message
carries the credential name and a D-Bus error name or class name, never a value or an error text.

## What it reads

The default collection of the user session, items with the attributes `application=cortex-fleet`
and `name=<service/purpose>`: the same items `pysecrets set` writes and `py/pysecrets` reads. The
session bus address is `DBUS_SESSION_BUS_ADDRESS` when set, else `unix:path=<XDG_RUNTIME_DIR or
/run/user/<uid>>/bus` (`tsprocess` `sessionBusEnvironment`), so a client that strips the user
session variables still reaches the keyring. `process.env` is never written.

Values move over the bus only inside the `dh-ietf1024-sha256-aes128-cbc-pkcs7` Secret Service
session (Diffie-Hellman, HKDF-SHA256, AES-128-CBC). No `plain` session exists and there is no
fallback to a weaker path. The module never calls `Unlock`: a locked collection throws
`CollectionLocked` at once instead of waiting on a prompt.

## Logging

tssecrets declares the `tssecrets` target with `tslogger` and never opens a file. The host opens it
(`initLog(path, false, "tssecrets")`, or a `configureLogging` target resolver); until then the
records are dropped. Each operation writes `event`, `name`, `outcome`, `caller` (the first stack
frame outside this package), `duration_ms` and, on failure, the exception class. Events:
`lookup_attempt`, `lookup_hit`, `lookup_miss`, `reveal`, `set`, `remove`, `name_rejected`.

## Differences from pysecrets

- Async API (`await getSecret(name)`, `await secret.reveal()`).
- JavaScript has no operator hook for `==`, so `secret == other` cannot be refused; a `Secret` is
  frozen and exposes no property that holds a value.
- A JavaScript string cannot be zeroed. `reveal()` returns a plain string and zeroes only the byte
  buffer it was decoded from.
- No CLI, and no `exec`. Python-launched non-Python processes keep using `pysecrets exec`.
- Each operation opens and closes its own session-bus connection; nothing is kept between calls.
- `Secret.metadata` is `{ name, rotated }`, what pysecrets' listing carries.

## Build, test, consume

```
npm install && npm test    # builds src/ to the tracked dist/, then node --test tests/*.test.mjs
```

The suite covers the naming policy, the Diffie-Hellman session against a server-side peer, handle
redaction on every stringification path, the audit log (a value sentinel must not appear), and
live tests against the real Secret Service: an existing credential is revealed by name without
printing it, a throwaway `tssecrets/selftest` item is set, revealed, rotated and removed, and an
unreachable bus fails fast as `BackendUnavailable`. The live tests skip with a stated reason when
no Secret Service is reachable.

Consumers load `dist/` through the package `exports` map: through the project's `@modules/tssecrets`
alias to `_modules/ts/tssecrets`, or as a vendored `npm pack` tarball installed under
`@modules/tssecrets`. Sibling families are imported as `../../<family>/dist/index.js`, which resolves
in both layouts.

## Dependency

`dbus-next` 0.10.2, used at message level only (no introspection, no proxy objects). `npm audit`
reports advisories in its optional `usocket` chain and in `xml2js`; the optional chain is not
installed and `xml2js` parses introspection XML, which this module never requests.
