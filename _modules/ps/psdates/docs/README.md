# psdates

Canonical PowerShell date helpers, the same behavior as `py/pydates`. Import the
family through the project's `_modules` link:

```powershell
Import-Module (Join-Path $ProjectRoot '_modules/ps/psdates')
$day = Format-LocalDate $inbound
```

Convert once, at ingestion. A stored date is never converted again.

## Functions

| Function | pydates | Returns |
| :--- | :--- | :--- |
| `ConvertTo-LocalDateTime VALUE` | `coerce_date` | local `[DateTimeOffset]` |
| `Format-LocalDate VALUE` | `format_local_date` | `YYYY-MM-DD` |
| `Format-LocalDateTime VALUE` | `format_local_datetime` | `YYYY-MM-DD HH:MM:SS` |
| `ConvertTo-IngestionDate VALUE` | `normalize_ingestion_date` | `original`, `source_type`, `datetime`, `local_date`, `local_datetime` |
| `Add-LocalDateDay DATE DAYS` | `shift_local_date` | `YYYY-MM-DD`, calendar arithmetic only |
| `Get-UtcJobTimestamp` | `utc_job_timestamp` | UTC `YYYYmmddHHMMSS` |
| `Get-UtcBackupTimestamp` | `utc_backup_timestamp` | UTC `YYYY-MM-DDTHH-MM-SS-mmm` |
| `Get-EpochMillisecond` | `now_epoch_ms` | epoch milliseconds |
| `Get-ElapsedMillisecond START [NOW]` | `elapsed_ms` | now minus start |
| `Get-NextLocalClockEpochMillisecond HOUR MINUTE [MERIDIEM] [NOW]` | `next_local_clock_epoch_ms` | epoch milliseconds of the next local `HOUR:MINUTE` |

`VALUE` is a `[DateTime]`, `[DateTimeOffset]`, `DateOnly`, a number of epoch
seconds or a date string. A `DateTime` of unspecified kind is local wall clock.
The accepted input, range and clock-change rules are the
[dates contract](../CONTRACT.md).

## Errors

Errors are non-terminating; `-ErrorAction Stop` makes them catchable. A refused
value is an `ArgumentException`. A result or clock part out of range is an
`ArgumentOutOfRangeException`. Nothing is written to the output stream.

## Requirements and Verification

The manifest declares PowerShell 5.1; the tests run on PowerShell 7 with Pester 5:
`Invoke-Pester ps/psdates/tests/psdates.Tests.ps1`.
