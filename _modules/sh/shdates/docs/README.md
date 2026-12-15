# shdates

Canonical Bash date helpers, the same behavior as `py/pydates`. Source the family
entrypoint through the project's `_modules` link:

```bash
source "$PROJECT_ROOT/_modules/sh/shdates/index.sh"
day=$(format_local_date "$inbound") || return 1
```

Functions print their result to stdout and return 0. A refused input prints
nothing to stdout, writes an error to stderr and returns 1; a result out of range
returns 2.

## Functions

- `coerce_date VALUE`: whole epoch seconds.
- `format_local_date VALUE`: local `YYYY-MM-DD`.
- `format_local_datetime VALUE`: local `YYYY-MM-DD HH:MM:SS`.
- `normalize_ingestion_date VALUE`: `original=`, `source_type=`, `datetime=`,
  `local_date=` and `local_datetime=` lines. `source_type` is `string` or
  `epoch-seconds`.
- `shift_local_date YYYY-MM-DD DAYS`: calendar arithmetic only.
- `utc_job_timestamp`, `utc_backup_timestamp`: UTC text for runtime job names.
- `now_epoch_ms`, `elapsed_ms START [NOW]`: runtime epoch milliseconds.
- `next_local_clock_epoch_ms HOUR MINUTE [MERIDIEM] [NOW]`: epoch milliseconds of
  the next local `HOUR:MINUTE`.
- `local_date_stamp`: today's local `YYYYMMDD` for log file names.
- `local_log_clock`: one clock read as `HH:MM:SS.fff MM-DD-YYYY`, the two CMTrace
  fields.

`VALUE` is a date string in the grammar of the
[dates contract](../CONTRACT.md), or a number of epoch seconds written `@N`. Bare
digits other than a compact `YYYYMMDD` date are refused.

## Requirements and Verification

GNU `date` is required. The family has no logger dependency. The tests also need
`jq` to read the shared fixtures: `bash sh/shdates/tests/test_dates.sh`.
