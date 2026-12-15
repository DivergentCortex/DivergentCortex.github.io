# pydates

Canonical perimeter date and time canonicalization for fleet Python services.

## The Ingestion Rule

All date conversion and timezone normalization must occur once, at the system boundary during data ingestion. Once a date enters persistent storage or downstream event queues, it is canonical and must never be re-converted, re-calculated, or parsed again by API handlers, database views, or frontend layers.

Canonical representations:
- Persisted datetime: `YYYY-MM-DD HH:MM:SS` (local readable time; the in-memory ingestion intermediate is timezone-aware)
- Persisted date: `YYYY-MM-DD`

## Runtime Job Identity

`utc_job_timestamp() -> str` takes no arguments and returns the current UTC clock
as exactly `YYYYmmddHHMMSS`, for example `"20260102030405"`. It reads an aware UTC
clock on each call and omits subseconds. It does not convert an ingested or stored
date and is not a persistence format. Second resolution does not guarantee unique
IDs; callers retain their existing collision handling.

`utc_backup_timestamp() -> str` returns the current UTC clock as filename-safe
`YYYY-MM-DDTHH-MM-SS-mmm`, for example `"2026-11-01T19-08-16-789"`, with
milliseconds truncated. It is byte-identical to the TypeScript
`new Date().toISOString().replace(/[:.]/g, "-").slice(0, 23)`.

`ts/tsdates` mirrors both functions as `utcJobTimestamp()` and
`utcBackupTimestamp()`. Both languages run the shared fixed-clock
fixtures in `ts/tsdates/tests/job_clock_cases.json`.

## Runtime Epoch Clock and Reset Time

These three functions are a runtime clock in integer epoch milliseconds. They do
not convert an ingested or stored date and are not a persistence format.

`now_epoch_ms() -> int` returns the current time as epoch milliseconds, read on each call.

`elapsed_ms(start_epoch_ms, now_epoch_ms=None) -> int` returns now minus start in
milliseconds; negative when start is later. `now_epoch_ms` defaults to the current
clock and lets callers and tests supply a fixed instant.

`next_local_clock_epoch_ms(hour, minute, meridiem=None, now_epoch_ms=None) -> int`
returns the epoch milliseconds of the next local wall-clock `hour:minute` strictly
after now. A target at or before now rolls forward one calendar day on the local
wall clock, not by adding 24 hours, so a day that crosses a daylight-saving change
keeps the wall-clock time. `meridiem` is `"am"` or `"pm"` (case-insensitive) with
`hour` 1-12 (12am is 0, 12pm is 12), or `None` with `hour` 0-23. A non-integer
`hour` or `minute` or a non-string `meridiem` raises `TypeError`; an out-of-range
value or an unknown meridiem raises `ValueError`. Parsing provider text such as
`resets 3:30 pm` stays with the caller.

Both languages run the shared cases in `ts/tsdates/tests/reset_clock_cases.json`,
each with an explicit now and time zone.

## Loading Contract

Each consumer has one base-directory `_modules` link to the whole modules tree.
The launcher places `_modules/py` on `PYTHONPATH`; the entry point bootstraps once:

```python
from pypaths import add_module_path
add_module_path()

from pydates import coerce_date, normalize_ingestion_date, utc_job_timestamp
```

Library files import families directly without repeating the bootstrap.

## API Reference

### coerce_date(value: Any) -> datetime

Normalizes a supported value into a local-time aware `datetime.datetime`.
- `datetime`: read as local time if naive; converted to local time if offset-aware.
- `date`: local midnight of that day.
- `int | float`: UNIX epoch seconds.
- `str`: the grammar below.
- Raises `TypeError` for `None`, `bool`, any other type, text outside the grammar,
  an impossible calendar date and a year outside 0002 to 9998.

#### Input grammar

Surrounding ASCII whitespace is ignored. A date is one of `YYYY-MM-DD`, `YYYY/MM/DD`,
`M/D/YYYY`, `M-D-YYYY` (month first) or `YYYYMMDD`; month and day take one or two
digits outside the compact form. A time may follow after `T` or a space:
`HH:MM`, with optional `:SS` and a fraction of 1 to 9 digits, and an optional
offset `Z`, `+-HH`, `+-HHMM` or `+-HH:MM`. A value without an offset is local
wall-clock time: a time skipped by a clock change moves forward, a repeated time
takes its first occurrence. Every language accepts exactly this grammar.

### format_local_date(value: Any) -> str

Converts value via `coerce_date` and formats as `YYYY-MM-DD`.

### format_local_datetime(value: Any) -> str

Converts value via `coerce_date` and formats as `YYYY-MM-DD HH:MM:SS`.

### normalize_ingestion_date(value: Any) -> dict[str, Any]

Processes inbound values at the ingestion boundary and returns a standardized metadata envelope:

```python
{
    "original": value,
    "source_type": "string" | "datetime" | "date" | "epoch-seconds",
    "datetime": datetime_obj,
    "local_date": "YYYY-MM-DD",
    "local_datetime": "YYYY-MM-DD HH:MM:SS"
}
```

`source_type` is the successful input's classification: `string`, `datetime`,
`date` or `epoch-seconds`. Refused input raises before an envelope exists.

### shift_local_date(value: str, days: int) -> str

Returns the `YYYY-MM-DD` date `days` calendar days after `value`, with no clock
or time zone. Raises `TypeError` for text that is not a real `YYYY-MM-DD` date or
a `days` that is not an integer, and `ValueError` when the result leaves years
0001 to 9999.

## Cross-Language Parity

`pydates` is the reference. `ts/tsdates`, `js/jsdates`, `sh/shdates` and
`ps/psdates` accept the same input and return the same results; the cases they
all run are in `ts/tsdates/tests/date_cases.json`.
