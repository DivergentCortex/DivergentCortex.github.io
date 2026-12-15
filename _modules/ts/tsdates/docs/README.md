# tsdates

Canonical TypeScript date parsing and ingestion normalization.
`index.ts` and the compiled `dist/index.js` export the same family API.

Ingestion exports mirror `pydates`, with the same input grammar, range and
results (`py/pydates/docs/README.md`, Input grammar):

- `coerceDate(value): Date`: a `Date`, epoch seconds or text in the grammar.
  Throws `TypeError` for anything else, an impossible calendar date and a year
  outside 0002 to 9998.
- `formatLocalDate(value)`, `formatLocalDateTime(value)`: local `YYYY-MM-DD` and
  `YYYY-MM-DD HH:MM:SS`.
- `normalizeIngestionDate(value)`: `original`, `sourceType` (`string`,
  `datetime` or `epoch-seconds`), `datetime`, `localDate`, `localDateTime`.
- `shiftLocalDate(value, days)`: calendar arithmetic on `YYYY-MM-DD` text.
  Throws `TypeError` for bad input and `RangeError` outside years 0001 to 9999.

Collected timestamps normalize once at ingestion; downstream consumers do not
reinterpret stored dates. `tests/date_cases.json` holds the cases every language
runs.

Logging exports:

- `formatCmtraceTime(date: Date): [string, string]`: local HH:mm:ss.fff and
  MM-dd-yyyy, exactly matching tslogger's pre-migration output with no UTC suffix.
- `formatLocalDateStamp(date: Date): string`: local YYYYMMDD for filenames.
- Invalid Date inputs throw TypeError.

Runtime job clock (mirrors `pydates.utc_job_timestamp`):

- `utcJobTimestamp(): string`: current UTC as compact `YYYYmmddHHMMSS`
  (14 ASCII digits, second resolution). It is runtime identity text for job ids
  and filename-safe names such as backup files, not stored-date conversion. Calls
  within one second may return the same value. It takes no input and throws nothing.
- `utcBackupTimestamp(): string`: current UTC as filename-safe
  `YYYY-MM-DDTHH-MM-SS-mmm` (milliseconds truncated), byte-identical to
  `new Date().toISOString().replace(/[:.]/g, "-").slice(0, 23)` and to
  `pydates.utc_backup_timestamp`. Consumer: Axon backup file names.
- Shared fixed-clock fixtures live in `tests/job_clock_cases.json`; both
  `tests/jobclock.test.mjs` and `py/pydates/tests/test_job_clock_parity.py` run them.

Runtime epoch clock and reset time (mirrors `pydates.reset_clock`).
Integer epoch milliseconds for runtime scheduling; not stored-date conversion:

- `nowEpochMs(): number`: current time, read on each call.
- `elapsedMs(startEpochMs, nowEpochMs?): number`: now minus start in
  milliseconds, negative when start is later. `nowEpochMs` defaults to the
  current clock and lets callers and tests supply a fixed instant.
- `nextLocalClockEpochMs(hour, minute, meridiem?, nowEpochMs?): number`: epoch
  milliseconds of the next local wall-clock `hour:minute` strictly after now. A
  target at or before now rolls forward one calendar day on the local wall clock,
  not by adding 24 hours. `meridiem` is `"am"` or `"pm"` (case-insensitive) with
  `hour` 1-12 (12am is 0, 12pm is 12), or null/undefined with `hour` 0-23. A
  non-integer `hour` or `minute` or a non-string `meridiem` throws `TypeError`;
  an out-of-range value or an unknown meridiem throws `RangeError`. Parsing
  provider text such as `resets 3:30 pm` stays with the caller. Consumer:
  MyelinDrite.
- Shared cases with an explicit now and time zone live in
  `tests/reset_clock_cases.json`; both `tests/resetclock.test.mjs` and
  `py/pydates/tests/test_reset_clock.py` run them.

Run `npm ci && npm test`. The date cases name their time zone. The CMTrace
compatibility test compares against prebuilt tslogger and fixed byte strings.

Consumers import `_modules/ts/tsdates/dist/index.js` with adjacent declarations.
A rootDir=src consumer must not compile external date source. The repository ships
these artifacts; build them before rebuilding the logger from source.
