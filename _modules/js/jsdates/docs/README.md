# jsdates

Canonical JavaScript date parsing and ingestion normalization, a mirror of
`pydates`. `index.js` exports the whole family; `dates.js` alone carries the
ingestion helpers.

## API

Ingestion helpers, with the same input grammar, range and results as `pydates`
(`py/pydates/docs/README.md`, Input grammar):

- `coerceDate(value)`: a `Date`, epoch seconds or text in the grammar. Throws
  `TypeError` for anything else, an impossible calendar date and a year outside
  0002 to 9998.
- `formatLocalDate(value)`, `formatLocalDateTime(value)`: local `YYYY-MM-DD` and
  `YYYY-MM-DD HH:MM:SS`.
- `normalizeIngestionDate(value)`: `original`, `sourceType` (`string`,
  `datetime` or `epoch-seconds`), `datetime`, `localDate`, `localDateTime`.
- `shiftLocalDate(value, days)`: calendar arithmetic on `YYYY-MM-DD` text.
  Throws `TypeError` for bad input and `RangeError` outside years 0001 to 9999.

Runtime clocks, not stored-date conversion:

- `utcJobTimestamp()`: current UTC as `YYYYmmddHHMMSS`.
- `utcBackupTimestamp()`: current UTC as `YYYY-MM-DDTHH-MM-SS-mmm`.
- `nowEpochMs()`, `elapsedMs(startEpochMs, nowEpochMs?)`,
  `nextLocalClockEpochMs(hour, minute, meridiem?, nowEpochMs?)`: epoch
  milliseconds; the arguments and errors are those of `ts/tsdates`.

## Consumption

```javascript
const { normalizeIngestionDate, formatLocalDateTime } = require("./_modules/js/jsdates");
```

The module has no logger, configuration, credential or process dependency.
Collected timestamps normalize once at ingestion; downstream consumers do not
re-interpret the stored values.

## Verification

Run `npm test`. The tests read the fixtures in `ts/tsdates/tests/`, which every
language runs.
