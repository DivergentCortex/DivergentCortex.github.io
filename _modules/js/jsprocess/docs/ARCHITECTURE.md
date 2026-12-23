# jsprocess Architecture

## Role

`jsprocess` is the canonical JavaScript process family. It launches explicit
argv without a shell, supplies an explicit environment, enforces one deadline
and one combined stdout/stderr byte ceiling, and returns nonzero exits to the
caller. POSIX only.

## Components

- `process.js`: `runCommand`, `waitFor`, the error classes and the default
  output ceiling.
- `index.js`: CommonJS entry re-exporting `process.js`.
- `tests/process.test.js`: launch, output, timeout, stdin and readiness cases.

## Execution

`runCommand` starts the command in its own process group. A deadline, combined
output overflow or launch failure terminates the group, and the promise returns
`{returncode, stdout, stderr, signal}` rather than rejecting. A nonzero exit is a
result, not an exception. `stdin`, when supplied, is written and closed under the
same deadline; a child that exits without reading it is not an error. Error
messages are fixed text and never carry argv or captured output. Nothing retries.

`waitFor` polls a sync or async probe until it returns truthy. The deadline stops
new attempts; a probe already running may finish after it. A falsy result is
retried on the interval; a probe exception propagates.

## Boundaries

The family does not inherit the host environment implicitly, does not expose
shell strings, and does not read configuration, credentials or dates. Its
output shape differs from `pyprocess`'s `run_command` migration fields; parity is
separate work. Tests execute the built module; downstream adoption requires its
own evidence.
