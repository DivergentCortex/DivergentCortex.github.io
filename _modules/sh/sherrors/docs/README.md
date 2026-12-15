# sherrors

Canonical public errors and diagnostic reports for Bash, the same codes,
messages and statuses as [pyerrors](../../../py/pyerrors/docs/README.md). It
needs Bash 4 or newer, loads no logger and needs no setup.

## Loading

```bash
source "$PROJECT_ROOT/_modules/sh/sherrors/index.sh"
public_error NotFoundError
```

Sourcing `_modules/sh/shlogger/index.sh` also loads it and adds `log_error`:

```bash
init_log "myapp.ops"
fetch_record || log_error $? "" operation
```

## Naming a failure

Bash has no exception objects. A failure is named by one value:

- a registry code, such as `not_found`;
- an error class name, such as `NotFoundError`;
- an exit status from 1 to 255: 124 is `timeout`, 126 is `forbidden`, 127 is
  `not_found`, 141 is `dependency_unavailable` and any other status is
  `internal_error`.

A success (0), a cancellation (130, 143) and any other value return 2 with one
line on stderr.

## Functions

- `classify_error VALUE`: prints the registry code.
- `error_message VALUE`, `error_status VALUE`: the fixed message and the
  advisory HTTP status.
- `public_error VALUE`: `{"error":{"code":"...","message":"..."}}`.
- `error_report VALUE [KEY...]`: code, exception_type, stack frames outermost
  first and context field names with every value `[omitted]`. An exit status
  has the exception_type `ExitStatus`. A `KEY` written as `name=value` keeps
  the name.
- `log_error VALUE [TARGET] [KEY...]` (shlogger): writes
  `Operation failed; report=<JSON>` at error severity, attributed to the
  calling line. An empty `TARGET` is the default target.

## Verification

From the modules root, run `sh/sherrors/tests/test_errors.sh` through the
sanctioned script runner.

See [the technical contract](../../../docs/architecture/errors-contract.md) and
[change history](CHANGELOG.md).
