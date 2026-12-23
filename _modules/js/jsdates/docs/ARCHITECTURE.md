# jsdates Architecture

## Role

`jsdates` is the JavaScript date family. It performs one parsing and
normalization pass at ingestion and returns local readable strings; it has no
logger, configuration, credential or process dependency.

## Components

- `dates.js`: the input grammar, `coerceDate`, formatting, ingestion
  normalization and `shiftLocalDate`. Mirrors pydates `dates`.
- `jobclock.js`: `utcJobTimestamp` and `utcBackupTimestamp`, runtime identity
  text.
- `resetclock.js`: the runtime epoch clock and `nextLocalClockEpochMs`, which
  rolls a passed target by local calendar day.
- `index.js`: exports the three.
- `docs/architecture`: link to the shared technical contracts.

## Boundaries

`pydates` is the reference: every language accepts the same input and returns
the same results. A bare number is epoch seconds; the runtime clocks return
epoch milliseconds. `calendarDate` refuses a date the calendar does not have, so
no input rolls over into another day. The family does not convert stored dates
again downstream and does not write log records.
