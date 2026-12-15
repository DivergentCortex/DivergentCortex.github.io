# Dates Module Technical Contract

Fleet policy belongs to `cortex-toolbox:module-standards` and
`cortex-toolbox:database-standards`; log-time policy belongs to
`cortex-toolbox:logging-standards`. This contract specifies date-family input,
output and runtime-clock semantics that implement those standards. `py/pydates`
is the reference; `ts/tsdates`, `js/jsdates`, `sh/shdates` and `ps/psdates` are
direct translations that accept the same input and return the same results.

## Input

A supported value is the language's date-time type, a number of epoch seconds or
a date string. A shell value is always a string, so `shdates` takes a number as
`@N`.

A date string is `YYYY-MM-DD`, `YYYY/MM/DD`, `M/D/YYYY`, `M-D-YYYY` (month first)
or `YYYYMMDD`. Month and day take one or two digits outside the compact form. A
time may follow after `T` or a space: `HH:MM`, optional `:SS` and a fraction of
1 to 9 digits, and an optional offset `Z`, `+-HH`, `+-HHMM` or `+-HH:MM` with
hours to 23 and minutes to 59. Digits are ASCII and surrounding ASCII whitespace
is ignored.

A value without an offset is local wall-clock time: a time skipped by a clock
change moves forward and a repeated time takes its first occurrence. Text outside
the grammar, an impossible calendar date, a year outside 0002 to 9998 and any
other type are refused.

## Operations

| Operation | pydates | tsdates, jsdates | shdates | psdates |
| :--- | :--- | :--- | :--- | :--- |
| Local date-time | `coerce_date` | `coerceDate` | `coerce_date` | `ConvertTo-LocalDateTime` |
| Local date | `format_local_date` | `formatLocalDate` | `format_local_date` | `Format-LocalDate` |
| Local datetime | `format_local_datetime` | `formatLocalDateTime` | `format_local_datetime` | `Format-LocalDateTime` |
| Ingestion envelope | `normalize_ingestion_date` | `normalizeIngestionDate` | `normalize_ingestion_date` | `ConvertTo-IngestionDate` |
| Calendar shift | `shift_local_date` | `shiftLocalDate` | `shift_local_date` | `Add-LocalDateDay` |
| UTC job clock | `utc_job_timestamp` | `utcJobTimestamp` | `utc_job_timestamp` | `Get-UtcJobTimestamp` |
| UTC backup clock | `utc_backup_timestamp` | `utcBackupTimestamp` | `utc_backup_timestamp` | `Get-UtcBackupTimestamp` |
| Epoch clock | `now_epoch_ms` | `nowEpochMs` | `now_epoch_ms` | `Get-EpochMillisecond` |
| Elapsed time | `elapsed_ms` | `elapsedMs` | `elapsed_ms` | `Get-ElapsedMillisecond` |
| Next local clock time | `next_local_clock_epoch_ms` | `nextLocalClockEpochMs` | `next_local_clock_epoch_ms` | `Get-NextLocalClockEpochMillisecond` |

A refused input and an out-of-range result are `TypeError` and `ValueError` in
Python, `TypeError` and `RangeError` in TypeScript and JavaScript, return codes 1
and 2 in Bash, and `ArgumentException` and `ArgumentOutOfRangeException` in
PowerShell. All five run the cases in `ts/tsdates/tests/date_cases.json` and
`reset_clock_cases.json`.

## Purpose

The dates family exists to remove repeated date-handling drift across projects.
It should make time-related code predictable, readable, and easy to troubleshoot.

## Why Dates Are A Standard

Every codebase needs date parsing, date formatting, duration math, and age checks.
If each repo handles those differently, bugs appear in retention, logging, scheduling, and cleanup.
A shared dates contract reduces that drift.

## Collection Target Rule

All date interpretation, conversion, and calculation for collected data must happen once, at the collection target or ingestion layer.

That means:
- parse incoming date values as they enter the collection target
- normalize them at the collection target
- convert them to the project's chosen canonical time representation at the collection target
- persist or hand off the normalized result downstream
- do not repeat date conversion later in the pipeline unless a truly new inbound value is introduced
- do not touch the collected date value again after the collection target has normalized it

The intent is that downstream layers should consume already-normalized date values and should not need to re-interpret the same date data again.

## Canonical Output Contract

The canonical persisted datetime representation is local readable time in this exact shape:
- `YYYY-MM-DD HH:MM:SS`

The canonical persisted date-only representation is:
- `YYYY-MM-DD`

Hard rules:
- do not persist epoch values as the canonical collected timestamp
- do not persist UTC strings as the canonical collected timestamp
- do not persist fractional seconds in the canonical collected timestamp unless the project has an explicit exception documented here first
- if inbound data arrives as UTC, offset-bearing ISO, epoch, or another foreign format, convert it once at ingestion and persist the local readable result

## Runtime Job Identity Clock

The Python-first `pydates.utc_job_timestamp()` returns the current aware UTC
clock in `YYYYmmddHHMMSS` form for runtime job identifiers. It takes no date input
and performs no stored-date conversion. It has second resolution and does not
guarantee uniqueness. This is not a canonical persisted timestamp format; the
local ingestion output contract above is unchanged. See the
[pydates API](../../py/pydates/docs/README.md#runtime-job-identity).

## Runtime Backup Filename Clock

`pydates.utc_backup_timestamp()` and `tsdates.utcBackupTimestamp()` return the
current UTC clock as `YYYY-MM-DDTHH-MM-SS-mmm`, a filename-safe form with
truncated (not rounded) milliseconds. The TypeScript output is byte-identical to
`new Date().toISOString().replace(/[:.]/g, '-').slice(0, 23)`. Both take no
input, perform no stored-date conversion, and do not guarantee uniqueness. Like
the job identity clock, this is not a persisted timestamp format. Python,
TypeScript, JavaScript and PowerShell run the fixed-clock cases in
`ts/tsdates/tests/job_clock_cases.json`.
