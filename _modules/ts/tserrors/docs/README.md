# tserrors

Canonical public errors and diagnostic reports for TypeScript, the same codes,
messages and statuses as [pyerrors](../../../py/pyerrors/docs/README.md). It
loads no logger, framework or credential backend and needs no setup.

## Loading

```ts
import { InvalidParameterError, publicError } from "@modules/tserrors";
import { initLog, logError } from "@modules/tslogger";

initLog(errorLogPath);
try {
  throw new InvalidParameterError();
} catch (error) {
  logError(error, { context: { operation: "validate" } });
  const payload = publicError(error);
}
```

`dist/index.js` is the package export. It is built from `src/` and tracked.

## API

- `ErrorCode`, `ERROR_DEFINITIONS`, `isErrorCode`: the closed registry. Each
  definition is frozen `{ code, message, status }`.
- `CortexError(code?)` and `InvalidParameterError`, `AuthenticationError`,
  `PermissionDeniedError`, `NotFoundError`, `ConflictError`,
  `DependencyUnavailableError`, `OperationTimeoutError`,
  `ResourceExhaustedError`. A code outside the registry throws `RangeError`.
- `classifyError(error)`: the fixed definition. A value that is not an `Error`,
  and a cancellation (`AbortError`, `ABORT_ERR`), throws `TypeError`.
- `publicError(error)`: `{ error: { code, message } }` and nothing else.
- `toReport(error)`: frozen `{ definition, exceptionType, frames }`, frames
  outermost first as `{ filename, function, line }`.
- `DOMAIN_CODE`: a domain family sets this symbol on its error class to name the
  registry code of its instances.

## Classification order

1. A `CortexError` uses its own code.
2. A class marked with `DOMAIN_CODE`: tsprocess `ProcessTimeout` is `timeout`
   and `ProcessError` is `dependency_unavailable`; tssecrets `VaultError` is
   `dependency_unavailable`.
3. A `TimeoutError` DOMException is `timeout`.
4. System error codes: `ETIMEDOUT` is `timeout`; `EACCES` and `EPERM` are
   `forbidden`; `ENOENT` is `not_found`; `ECONNREFUSED`, `ECONNRESET`,
   `ECONNABORTED`, `EPIPE`, `ESHUTDOWN` and `ERR_SQLITE_ERROR` are
   `dependency_unavailable`.
5. Everything else is `internal_error`.

## Frames

A JavaScript error captures its stack when it is constructed, so an error that
was never thrown still has frames. The stack header repeats the message; when
the message no longer matches the header, the report carries no frames, so
message text cannot enter a report.

## Verification

From `ts/tserrors/`: `npm test`.

See [the technical contract](../../../docs/architecture/errors-contract.md) and
[change history](CHANGELOG.md).
