# pyerrors

Canonical public errors and diagnostic reports for Python. Classification imports
no logger, framework, credential backend or database driver and needs no setup.

## Loading

The consumer has one project-base `_modules` link to the whole modules tree.
Its launcher places `_modules/py` on `PYTHONPATH`. Bootstrap once at entry:

```python
from pypaths import add_module_path
add_module_path()

from pyerrors import InvalidParameterError, classify_error, public_error
from pylogger import init_log, log_error

# The application paths module supplies error_log_path.
init_log(error_log_path)
try:
    raise InvalidParameterError()
except Exception as error:
    definition = classify_error(error)
    log_error(error, context={"operation": "validate"})
    payload = public_error(error)
```

The caller owns propagation or transport after handling. This module installs no
global hook, retries nothing and never catches process-control BaseExceptions.
Framework response construction and exception-handler registration belong to the
framework owner, not this family. There is no FastAPI dependency.

## Public API

- `ErrorCode`: closed string enum. `ERROR_DEFINITIONS` is a read-only mapping to
  frozen `ErrorDefinition(code, message, status)` values. Status is advisory HTTP
  metadata; the definition itself has no transport behavior.
- `CortexError(code=None)`: explicit application failure. Default internal error.
  Only registry codes are accepted; arbitrary public messages are not accepted.
- Named subclasses: `InvalidParameterError`, `AuthenticationError`,
  `PermissionDeniedError`, `NotFoundError`, `ConflictError`,
  `DependencyUnavailableError`, `OperationTimeoutError`, `ResourceExhaustedError`.
  Use `CortexError(ErrorCode.METHOD_NOT_ALLOWED)` for the remaining public code.
- `classify_error(error: Exception) -> ErrorDefinition`: returns fixed registry
  metadata. Explicit Cortex errors take priority. Standard timeout, permission,
  missing-file and connection failures map to their respective codes.
- Already-loaded pyprocess types map to timeout, resource exhaustion or dependency
  unavailability. Already-loaded `pysecrets.errors.VaultError` and `sqlite3.Error`
  map to dependency unavailability. Identity checks use the actual loaded types,
  never an exception class name. No library is imported just to classify it.
- Unknown errors, including ordinary TypeError, ValueError, KeyError and
  ExceptionGroup, are internal errors. A programming defect is not automatically
  a bad client parameter. Raise an explicit application error at the boundary.
- `public_error(error) -> PublicErrorEnvelope`: exactly
  `{"error":{"code":"<registry code>","message":"<registry message>"}}`.
  The returned dict is a new value. It never carries status, exception detail,
  args, notes, cause, headers, SQL, locals or diagnostic context.
- `to_report(error) -> ErrorReport`: frozen definition, exception_type and tuple
  of frozen `ErrorFrame(filename, function, line)` values from the outer traceback.
  Unraised exceptions have no frames. Source lines, locals and chained exception
  values are never read. Reports are diagnostics, not public response payloads.

## Codes

| Code | Status |
| --- | --- |
| invalid_parameter | 422 |
| unauthenticated | 401 |
| forbidden | 403 |
| not_found | 404 |
| method_not_allowed | 405 |
| conflict | 409 |
| dependency_unavailable | 503 |
| timeout | 504 |
| resource_exhausted | 503 |
| internal_error | 500 |

Exact public messages live only in `codes.py`.

## Logging and sanitization

`from pylogger import log_error` records `Operation failed; report=<JSON>` at
error severity through the existing named-target CMTrace path. The JSON carries
code, exception_type, frames and context. Every context value is `[omitted]`;
keys must be non-secret identifiers. Source filenames and function/class names
are diagnostic metadata and must not contain secrets. No exception string or
representation is evaluated. Only the outer traceback is recorded.

Sanitization is an allowlist of fixed public values, not a heuristic redactor.
It does not make arbitrary strings safe. Existing `log()` and the stdlib handler
still accept trusted caller text and may include raw exception diagnostics.
Use `log_error` for the safe frames-only path. Logging requires `init_log` for
the chosen target; a missing target raises rather than silently dropping data.
Classification remains usable when logging is unavailable.

## Verification

From the modules root, run the verified non-database suites:

```sh
PYTHONPATH=py pytest -q py/pyerrors/tests/test_errors.py py/pyerrors/tests/test_import_contract.py py/pyerrors/tests/test_vault_classification.py py/pylogger/tests
ruff check py/pyerrors py/pylogger/error_recording.py
```

The import contract runs its probe in a bounded fresh child through pyprocess,
so the suite is independent of collection order. Vault tests construct exception
objects only; no credential lookup or backend connection occurs.

`tests/test_sqlite_classification.py` preserves the SQLite exception case with no
SQL or connection. It remains unexecuted pending an Axon policy decision;
its exclusion above is explicit and is not a passing test. Existing consumers require their owner to adopt these
exports and reload process-loaded code. This family does not activate a service.

## Release identity

This source family extends pylogger. Its controlling
history is [the module changelog](CHANGELOG.md), whose Axon-allocated identifiers
come from the [repository changelog](../../../docs/CHANGELOG.md). This family
ships no native package manifest; no package-version field needs synchronization.

Consumers of the public serializer and pylogger recording API must adopt these
exports through their owning project. Visage notification remains under the
recorded operator hold; this release does not establish downstream adoption.

See [architecture](ARCHITECTURE.md), [file index](INDEX.md) and [history](CHANGELOG.md).
