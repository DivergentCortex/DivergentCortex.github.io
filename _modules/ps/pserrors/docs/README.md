# pserrors

Canonical public errors and diagnostic reports for PowerShell 5.1 and later,
the same codes, messages and statuses as
[pyerrors](../../../py/pyerrors/docs/README.md). It loads no logger.

## Loading

```powershell
Import-Module (Join-Path $ProjectRoot '_modules/ps/pserrors')
Import-Module (Join-Path $ProjectRoot '_modules/ps/DivergentCortex.Witness')

try {
    Get-Item -LiteralPath $recordPath -ErrorAction Stop
}
catch {
    Write-Log -Message (Get-CortexErrorLogMessage $_ @('operation')) -Severity Error
    $payload = ConvertTo-PublicError $_
}
```

## API

- `[DivergentCortex.Errors.CortexError]` and `InvalidParameterError`,
  `AuthenticationError`, `PermissionDeniedError`, `NotFoundError`,
  `ConflictError`, `DependencyUnavailableError`, `OperationTimeoutError`,
  `ResourceExhaustedError` in the same namespace.
- `Get-CortexErrorDefinition [-Code]`: one definition, or all of them.
- `Resolve-CortexError`: the definition of an exception or error record.
- `ConvertTo-PublicError`: the envelope with code and fixed message only.
- `Get-CortexErrorReport`: definition, exception_type and script frames,
  outermost first. Frames come from an error record; an exception object has
  none.
- `Get-CortexErrorLogMessage`: the `Operation failed; report=<JSON>` text with
  context values `[omitted]`. The caller passes it to `Write-Log`, so the
  record carries the caller's own name and line.

A value that is not an exception, and a cancellation (a stopped pipeline or a
canceled operation), writes a non-terminating `ArgumentException`.

## Classification

`TimeoutException` and a canceled task carrying one are `timeout`;
`UnauthorizedAccessException` is `forbidden`; missing file, directory and item
exceptions are `not_found`; socket timeouts are `timeout`; refused, reset,
aborted and shut down sockets are `dependency_unavailable`; everything else is
`internal_error`. Error records and method invocation wrappers are unwrapped
first.

## Verification

Run `ps/pserrors/tests/pserrors.Tests.ps1` (Pester 5) through the sanctioned
script runner.

See [the technical contract](../../../docs/architecture/errors-contract.md) and
[change history](CHANGELOG.md).
