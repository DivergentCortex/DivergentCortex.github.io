# jserrors

Canonical public errors and diagnostic reports for CommonJS JavaScript, the
same codes, messages and statuses as
[pyerrors](../../../py/pyerrors/docs/README.md). It loads no logger, framework
or credential backend and needs no setup.

## Loading

```js
const { InvalidParameterError, publicError } = require("../_modules/js/jserrors");
const { init_log, logError } = require("../_modules/js/jslogger");

init_log(errorLogPath);
try {
  throw new InvalidParameterError();
} catch (error) {
  logError(error, { context: { operation: "validate" } });
  const payload = publicError(error);
}
```

The `require` path is written relative to the importing file and reaches the
project's one `_modules` link.

## API and behavior

The exports are those of [tserrors](../../../ts/tserrors/docs/README.md):
`ErrorCode`, `ERROR_DEFINITIONS`, `isErrorCode`, `CortexError` and its eight
named subclasses, `classifyError`, `publicError`, `toReport` and `DOMAIN_CODE`.
Classification order, system error codes, domain marks, frame order and the
fail-closed rule for a changed message are the same. jsprocess marks
`ProcessTimeout` as `timeout`, `ProcessOutputLimit` as `resource_exhausted`
and `ProcessError` as `dependency_unavailable`.

## Verification

From `js/jserrors/`: `npm test`.

See [the technical contract](../../../docs/architecture/errors-contract.md) and
[change history](CHANGELOG.md).
