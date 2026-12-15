# tsdates architecture

`dates.ts` owns ingestion parsing, normalization and calendar shifting, a mirror
of pydates `dates`. It imports nothing, so browser bundles use it directly.
`cmtrace.ts` owns local CMTrace serialization and compact log date stamps.
`jobclock.ts` owns the UTC runtime clocks `utcJobTimestamp` (YYYYmmddHHMMSS) and
`utcBackupTimestamp` (YYYY-MM-DDTHH-MM-SS-mmm), mirrors of pydates, which are
runtime identity text and never stored-date conversion.
`resetclock.ts` owns the runtime epoch clock `nowEpochMs`, `elapsedMs` and
`nextLocalClockEpochMs`, mirrors of pydates `reset_clock`; it returns epoch
milliseconds for scheduling, rolls a passed target by local calendar day, and
never converts stored dates.
`index.ts` only exports those APIs. Strict NodeNext compilation emits JS and
`.d.ts` under `dist/` without changing ingestion semantics.

Logging format functions take Date inputs and perform all serialization inside
this canonical family. They do not convert stored data or introduce UTC offsets.
The compatibility fixture first passed against the logger's original formatter;
fixed expected bytes continue guarding the contract after logger migration.
