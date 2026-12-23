# psdates Architecture

## Role

`psdates` is the PowerShell translation of `py/pydates`. It writes no log
records; the logger sits above the dates family.

## Components

- `dates.ps1`: input grammar, local conversion, formatting, ingestion envelope
  and calendar shift.
- `jobclock.ps1`: UTC job and backup timestamps.
- `resetclock.ps1`: epoch milliseconds and the next local reset time.
- `psdates.psm1`, `psdates.psd1`: entrypoint and manifest.
- `tests/fixtures.ps1`: reads the shared fixtures with date text kept as text.

## Local Conversion

A wall-clock time with no offset is resolved against `[TimeZoneInfo]::Local`: a
time skipped by a clock change uses the offset in force before it, so it moves
forward, and a repeated time uses the larger offset, so it takes its first
occurrence. An offset is applied to the ticks because `DateTimeOffset` caps
offsets at 14 hours and the grammar allows up to 23:59.
