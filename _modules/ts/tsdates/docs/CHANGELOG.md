# Tsdates Changelog

Changes to the `tsdates` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2205] - pydates: an ambiguous reset time resolves to its earlier instant
pydates: an ambiguous reset time resolves to its earlier instant

next_local_clock_epoch_ms set no fold on the target, so during the repeated fall-back hour it inherited the fold of the current instant and picked the later occurrence. It now sets fold=0, matching tsdates, jsdates and shdates, with two shared cases in reset_clock_cases.json.

## [2026.12.13.2202] - jsdates mirrors pydates, with job and reset clocks and tests
### jsdates mirrors pydates, with job and reset clocks and tests

- jsdates reads numbers as epoch seconds, accepts the pydates grammar and range, and adds index.js, the job clock and the reset clock. normalizeDate, parseDate, ingestDate, startOfLocalWeek, spanDays and fmtIsoShort are removed.
- jsdates has tests over the fixtures every language runs; jslogger gains an `npm test` script, its browser test works on Node 22 and its cleanup tests pass Date objects.
- tsdates and pydates docs describe the shared range and exports.

## [2026.12.13.2201] - pydates and tsdates share one input grammar, range and shift
### pydates and tsdates share one input grammar, range and shift

- Both accept years 0002 to 9998 only, because zone conversion overflows at the edges. pydates trims ASCII whitespace only.
- tsdates reads numbers as epoch seconds, accepts exactly the pydates grammar with no `new Date(string)` fallback, no day-month swap and no rollover of impossible dates, and adds shiftLocalDate.
- tsdates removes normalizeDate, parseDate, ingestDate and utcIsoTimestamp. normalizeIngestionDate returns `datetime` and source types string, datetime and epoch-seconds.
- The tsdates tests run `tests/date_cases.json`, the cases pydates runs.

## [2026.12.13.2199] - fix(pydates): one fixed input grammar, one name per operation
### fix(pydates): one fixed input grammar, one name per operation

coerce_date accepts one documented grammar in place of whatever datetime.fromisoformat takes on the running interpreter, and reports an out-of-range number as TypeError. normalize_date, parse_date and ingest_date are removed. shift_local_date is added. The cases every language runs are in ts/tsdates/tests/date_cases.json. PowerShell is held to the same behavior as the other languages in py/INDEX.md and docs/ARCHITECTURE.md.

## [2026.12.13.2188] - TypeScript families build incrementally, so tests no longer rewrite live dist files
TypeScript families build incrementally, so tests no longer rewrite live dist files

tspaths, tsconfig, tsdates, tslogger, tsprocess, tsidentity, tsmcp, tssecrets and tspostgres set incremental in tsconfig.json. A build or test with no source change writes nothing into dist/, which running consumers load and development servers watch. The tspaths and jspaths shared-case suites also check that no registry is read unless the caller passes one.

## [2026.11.29.2164] - Restore the TypeScript module tree after an npm install moved it aside
Restore the TypeScript module tree after an npm install moved it aside

An npm install in a consuming project, myelindrite's synapse/daemon, closed over that package's node_modules/@modules symlink into this repository's ts directory and renamed every entry in ts/ to hidden .<name>-<suffix> paths while creating empty placeholders for the packages it meant to install. The install then failed, leaving the tracked tree looking deleted.

Every moved entry was renamed back to its tracked name and the empty placeholders were archived; git status is clean and no content was lost. The consuming project removed the inert file: dependencies that armed the install; its module wiring now needs a real-copy install before any npm install runs there again.

## [2026.11.02.1567] - 2026-11-02
tsdates adds utcIsoTimestamp(), a UTC ISO 8601 "now" instant export (jobclock.ts already covered filename-safe and compact variants, not this one); no Python mirror exists yet. tsconfig adds getRawEnvironment(), a full-environment snapshot export mirroring pyconfig.get_raw_environment: a plain copy of process.env with no filtering or logging. tsprocess adds spawnManaged()/ManagedProcess: a streamed child-process wrapper that exposes the PID as soon as the OS spawn succeeds, takes an explicit env (never inherits ambient process.env unless the caller passes it), streams stdout/stderr to caller-supplied callbacks, and terminates gracefully (SIGTERM, a configurable grace period, then SIGKILL); a detached option (default true on POSIX, matching the originally hardcoded behavior) lets a caller keep a short-lived child out of its own process group so termination signals reach only that child, never a group. Mirrors pyprocess's spawn_managed contract, without its output-limit and multi-mode cleanup options since no current caller needs them. Built because myelindrite's Proving Grounds review-dispatch adapters (base.ts/codex.ts) needed all three capabilities and had been working around their absence with native code and gap comments; consumed there in the same change. Tests: tsdates 45 pass, tsconfig 14 pass, tsprocess 54 pass (10 new, covering pid exposure, stdout/stderr streaming, env isolation, spawn-failure rejection, cwd, timeout and cancel termination, SIGTERM-resistant SIGKILL escalation, the detached:false scope, and idempotent result re-await).

## [2026.11.01.1537] - 2026-11-01
tsdates: task #2926 manifest parity. ts/tsdates/package.json and package-lock.json (top-level version and packages[""].version) set from 2026.11.1-1488 to 2026.11.1-1535, the npm form of slot 2026.11.01.1535. No source or behavior change.

## [2026.11.01.1488] - 2026-11-01
tsdates: task #2925 version finalization at the DOCUMENTATION stage. ts/tsdates/package.json and package-lock.json (root version and packages[""].version) move from 2026.10.25-568 to the npm form 2026.11.1-1488 of this slot, covering the tsdates reset-clock API (nowEpochMs, elapsedMs, nextLocalClockEpochMs; entries 2026.11.01.1478 to 1480, py/INDEX.md note 1487) that passed Huginn and Muninn review. pydates ships no native manifest (no pyproject.toml in py/pydates), so its version is carried by the changelog slots alone. No source or behavior change.

## [2026.11.01.1480] - 2026-11-01
tsdates: task #2925 part 3, the TypeScript mirror of pydates reset_clock. New ts/tsdates/resetclock.ts adds nowEpochMs(), elapsedMs(startEpochMs, nowEpochMs?) and nextLocalClockEpochMs(hour, minute, meridiem?, nowEpochMs?), exported from index.ts; tracked dist/ rebuilt (resetclock.js and .d.ts), additive only, no package-scope or module-format change. Behavior matches pydates: next local wall-clock hour:minute strictly after now, a passed target rolls one calendar day on the local wall clock (setDate), 12am=0 and 12pm=12, TypeError for non-integer hour/minute or non-string meridiem, RangeError for out-of-range values or an unknown meridiem. tests/resetclock.test.mjs runs the shared tests/reset_clock_cases.json with the time zone set per case. Verified: cd ts/tsdates && npm test, 38 tests, 38 pass, 0 fail, including the nine shared next-local cases, three elapsed cases and nine invalid-input cases that py/pydates tests also pass. README, INDEX and ARCHITECTURE updated. The first write of resetclock.ts was refused by Axon Math Guard; the guard scope was corrected (Axon task 3071, changelog 2907) and the write then landed without a bypass. Consumer: MyelinDrite #2832, which stays untouched.

## [2026.11.01.1479] - 2026-11-01
pydates: task #2925 part 2. pydates __init__ now exports now_epoch_ms, elapsed_ms and next_local_clock_epoch_ms. New py/pydates/tests/test_reset_clock.py runs the shared ts/tsdates/tests/reset_clock_cases.json (nine next-local cases across Etc/GMT+8 and America/Los_Angeles including same-day, rollover, equal-to-now, 12am, seconds ignored and the fall-back day; three elapsed cases; nine invalid-input cases) plus bool rejection and clock-default checks; the time zone is set per case with TZ and tzset. py/pydates docs README, INDEX and ARCHITECTURE document the API and the validation errors. Verified from the modules root: PYTHONPATH=py pytest -q py/pydates/tests 49 passed, ruff check py/pydates clean. The tsdates mirror (resetclock.ts, index export, dist, README) is pending an exact-path math guard exemption routed through the Axon advisor; tests/resetclock.test.mjs is already in place.

## [2026.11.01.1478] - 2026-11-01
pydates: task #2925 part 1 (Python first). New py/pydates/reset_clock.py adds now_epoch_ms(), elapsed_ms(start_epoch_ms, now_epoch_ms=None) and next_local_clock_epoch_ms(hour, minute, meridiem=None, now_epoch_ms=None), the runtime epoch clock and local reset-time arithmetic MyelinDrite #2832 needs in place of inline Date.now()/setHours/setDate in job-manager.ts. next_local_clock_epoch_ms returns the next local wall-clock hour:minute strictly after now, rolling one calendar day forward on the local wall clock (not +24h); meridiem am/pm converts 12h to 24h (12am=0, 12pm=12). Invalid input raises TypeError (non-integer hour/minute, non-string meridiem) or ValueError (out of range, unknown meridiem). Runtime clock only; stored-date and ingestion contracts unchanged. Shared fixture ts/tsdates/tests/reset_clock_cases.json (next_local, elapsed, invalid) added for the py and ts tests that follow; __init__ export wiring and tests land in the next entries. Design on the modules thread, message 58435.

## [2026.11.01.1455] - 2026-11-01
pydates/tsdates docs: README, INDEX and ARCHITECTURE now document utc_job_timestamp/utc_backup_timestamp and their TS mirrors; removed the stale "parity is separate from task 2926" sentence; INDEX lists the parity test, jobclock.ts, jobclock tests and shared fixtures. Task #2926 review notes 5-7.

## [2026.11.01.1454] - 2026-11-01
pydates/tsdates: add utc_backup_timestamp() / utcBackupTimestamp(), a filename-safe UTC timestamp YYYY-MM-DDTHH-MM-SS-mmm with truncated milliseconds, byte-identical to new Date().toISOString().replace(/[:.]/g,'-').slice(0,23). Additive exports beside utc_job_timestamp/utcJobTimestamp (unchanged). tests/job_clock_cases.json gains a backup field including ms=000 and nonzero-ms cases; run by tsdates tests/jobclock.test.mjs and pydates tests/test_job_clock_parity.py. tsdates dist/ rebuilt; README documents the API. Task #2926 R1 (consumer: Axon #3039).

## [2026.11.01.1453] - 2026-11-01
tsdates: add utcJobTimestamp(), the TypeScript mirror of pydates.utc_job_timestamp (compact UTC YYYYmmddHHMMSS runtime job-id / filename timestamp). Additive export from jobclock.ts via index.ts, tracked dist/ rebuilt, no package-scope or module-format change. Shared fixed-clock fixtures in tests/job_clock_cases.json are run by tests/jobclock.test.mjs and py/pydates/tests/test_job_clock_parity.py (identical strings in both languages). tsdates README documents the API. Task #2926 (consumers: MyelinDrite #2832, Axon #3039).

## [2026.10.30.1340] - 2026-10-30
Task #2979 R2: tsdates names its shared technical contract CONTRACT.md.

## [2026.10.30.1339] - 2026-10-30
Task #2979 R2: restore tsdates contract link after the master rename.

## [2026.10.25.602] - 2026-10-25
Index canonical TypeScript date documentation (#2718).

## [2026.10.25.601] - 2026-10-25
Record the separate ingestion and log-date serialization boundaries (#2718).

## [2026.10.25.600] - 2026-10-25
Document canonical date/log formatting APIs, fixed-byte compatibility evidence and prebuilt consumer entry (#2718).

## [2026.10.25.576] - 2026-10-25
chore(2708): Synchronize ts/tsdates/package-lock.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.575] - 2026-10-25
chore(2708): Synchronize ts/tsdates/package.json with documentation release 2026.10.25.568 using npm form 2026.10.25-568. Preserve dependencies and behavior; this entry records release-metadata custody only.

## [2026.10.25.570] - 2026-10-25
Keep the touched tsdates regression stdout-free; the test runner reports its result (#2718).

## [2026.10.25.555] - 2026-10-25
Include both built date smoke tests and direct cross-family compatibility tests in the tsdates suite (#2718).

## [2026.10.25.554] - 2026-10-25
Archive the replaced cross-family test and stale compiled copies after preserving its assertions in tests/cmtrace.test.mjs (#2718).

## [2026.10.25.553] - 2026-10-25
Run the cross-family CMTrace compatibility regression against built JS from a stable, untranspiled test location (#2718).

## [2026.10.25.552] - 2026-10-25
Pin byte-identical CMTrace formatting against the pre-migration logger and fixed edge-case output, including invalid-date rejection (#2718).

## [2026.10.25.551] - 2026-10-25
Make the existing tsdates smoke test load under its strict NodeNext build (#2718).

## [2026.10.25.550] - 2026-10-25
Compile strict tsdates source and tests with declaration output under dist/ (#2718).

## [2026.10.25.549] - 2026-10-25
Declare prebuilt tsdates runtime/declaration exports and a reproducible Pacific-time regression test command (#2718).

## [2026.10.25.548] - 2026-10-25
Export tsdates log formatting through NodeNext-compatible explicit JS specifiers (#2718).

## [2026.10.25.547] - 2026-10-25
Add canonical local CMTrace time/date and compact filename date-stamp formatting to tsdates, matching existing tslogger bytes (#2718).

## [2026.10.25.427] - 2026-10-25
docs(2708): Correct tsdates ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(tsdates): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `tsdates` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, dates.ts, index.ts, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `ts/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
