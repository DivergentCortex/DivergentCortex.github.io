# shdates Architecture

## Role

`shdates` is the Bash translation of `py/pydates`. It also provides the log day
stamp and CMTrace clock used by `shlogger`.

## Components

- `dates.sh`: input grammar, local conversion, formatting, ingestion lines,
  calendar shift and the log-clock helpers.
- `jobclock.sh`: UTC job and backup timestamps.
- `resetclock.sh`: epoch milliseconds and the next local reset time.
- `index.sh`: sources the three files.
- `tests/test_dates.sh`: runs the shared date and reset-clock fixtures.

## Conversion

Text is matched against one regular expression and computed from its parts with
integer calendar arithmetic; GNU `date -d` never reads free text. It supplies only
the local offset at an instant and the formatting of an epoch value. A wall-clock
time with no offset takes the earlier matching instant, or moves forward when a
clock change skipped it.

`local_date_stamp` and `local_log_clock` read the current local clock only.
`local_log_clock` reads time and date in one `date` call so the CMTrace fields
share a clock instant.

## Boundaries

The family performs ingestion-time normalization only. It does not re-convert
stored values downstream and does not initialize a logger.
