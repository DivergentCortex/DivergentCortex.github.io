# Pydates Changelog

Changes to the `pydates` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2208] - dates docs: drop aspirational and stale text from the contract and pydates architecture
dates docs: drop aspirational and stale text from the contract and pydates architecture

The dates contract no longer lists helpers that do not exist, and pydates architecture describes the one-grammar parser. The Bash index names the three shdates files.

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

## [2026.12.13.2200] - fix(dates): pass Date objects to the date helpers and document the Python grammar
### fix(dates): pass Date objects to the date helpers and document the Python grammar

jslogger hands jsdates Date objects, never millisecond numbers, because a number means epoch seconds in the dates family. The pydates README states the accepted input grammar, shift_local_date and the parity rule.

## [2026.12.13.2199] - fix(pydates): one fixed input grammar, one name per operation
### fix(pydates): one fixed input grammar, one name per operation

coerce_date accepts one documented grammar in place of whatever datetime.fromisoformat takes on the running interpreter, and reports an out-of-range number as TypeError. normalize_date, parse_date and ingest_date are removed. shift_local_date is added. The cases every language runs are in ts/tsdates/tests/date_cases.json. PowerShell is held to the same behavior as the other languages in py/INDEX.md and docs/ARCHITECTURE.md.

## [2026.11.09.1877] - docs: reconcile Python family references with implementation
docs: reconcile Python family references with implementation

pyconfig ARCHITECTURE now states get_runtime_context returns a fresh mutable dictionary; its README limits JS parity to jsconfig's four exports and states shconfig's SH-prefixed precedence. pydates README and ARCHITECTURE distinguish the persisted local readable string from the timezone-aware in-memory intermediate and document source_type accurately for successful inputs. pylogger README and ARCHITECTURE now describe init_log's loose .archives/YYYYMMDD rotation instead of the daily ZIP that only cleanup_logs uses, fix the size-rotation path, replace the log-and-rethrow example with an owning boundary, and scope parity claims; INDEX maps cleanup.py and archive.py to their real outputs. pyprocess README documents the wait_for admission deadline and marks shprocess contract-only.

## [2026.11.01.1479] - 2026-11-01
pydates: task #2925 part 2. pydates __init__ now exports now_epoch_ms, elapsed_ms and next_local_clock_epoch_ms. New py/pydates/tests/test_reset_clock.py runs the shared ts/tsdates/tests/reset_clock_cases.json (nine next-local cases across Etc/GMT+8 and America/Los_Angeles including same-day, rollover, equal-to-now, 12am, seconds ignored and the fall-back day; three elapsed cases; nine invalid-input cases) plus bool rejection and clock-default checks; the time zone is set per case with TZ and tzset. py/pydates docs README, INDEX and ARCHITECTURE document the API and the validation errors. Verified from the modules root: PYTHONPATH=py pytest -q py/pydates/tests 49 passed, ruff check py/pydates clean. The tsdates mirror (resetclock.ts, index export, dist, README) is pending an exact-path math guard exemption routed through the Axon advisor; tests/resetclock.test.mjs is already in place.

## [2026.11.01.1478] - 2026-11-01
pydates: task #2925 part 1 (Python first). New py/pydates/reset_clock.py adds now_epoch_ms(), elapsed_ms(start_epoch_ms, now_epoch_ms=None) and next_local_clock_epoch_ms(hour, minute, meridiem=None, now_epoch_ms=None), the runtime epoch clock and local reset-time arithmetic MyelinDrite #2832 needs in place of inline Date.now()/setHours/setDate in job-manager.ts. next_local_clock_epoch_ms returns the next local wall-clock hour:minute strictly after now, rolling one calendar day forward on the local wall clock (not +24h); meridiem am/pm converts 12h to 24h (12am=0, 12pm=12). Invalid input raises TypeError (non-integer hour/minute, non-string meridiem) or ValueError (out of range, unknown meridiem). Runtime clock only; stored-date and ingestion contracts unchanged. Shared fixture ts/tsdates/tests/reset_clock_cases.json (next_local, elapsed, invalid) added for the py and ts tests that follow; __init__ export wiring and tests land in the next entries. Design on the modules thread, message 58435.

## [2026.11.01.1472] - 2026-11-01
Task #3057 rework (Muninn REWORK, operator 30720): the new cross-language test harnesses no longer count up directories to find the shared fixtures. py/pylogger/tests/test_redaction_parity.py, py/pydates/tests/test_job_clock_parity.py and py/pyprocess/tests/test_session_bus.py (same class, fixed in the same build) used Path(__file__).resolve().parents[3]; sh/shlogger/tests/test_redaction.sh used ../../../ and ps/DivergentCortex.Witness/tests/Redaction.Tests.ps1 chained Split-Path -Parent. All five now take the modules root from MODULES_ROOT when set, else the directory the suite is run from (the documented way to run the suites), read through pyconfig.get_env plus pypaths.resolve_path in Python, ${MODULES_ROOT:-$PWD} in shell and $env:MODULES_ROOT or Get-Location in PowerShell; sh and ps fail with a clear message when the shared cases file is not found. TypeScript tests keep reading their sibling fixture via import.meta.url. Verified from the modules root: the three pytest files 41 passed, ruff clean, test_redaction.sh 25 PASS, Redaction.Tests.ps1 23 PASS. Not changed (other seat, pre-existing): py/pyprocess/tests/test_stdio_peer.py:20 still uses parents[2].

## [2026.11.01.1455] - 2026-11-01
pydates/tsdates docs: README, INDEX and ARCHITECTURE now document utc_job_timestamp/utc_backup_timestamp and their TS mirrors; removed the stale "parity is separate from task 2926" sentence; INDEX lists the parity test, jobclock.ts, jobclock tests and shared fixtures. Task #2926 review notes 5-7.

## [2026.11.01.1454] - 2026-11-01
pydates/tsdates: add utc_backup_timestamp() / utcBackupTimestamp(), a filename-safe UTC timestamp YYYY-MM-DDTHH-MM-SS-mmm with truncated milliseconds, byte-identical to new Date().toISOString().replace(/[:.]/g,'-').slice(0,23). Additive exports beside utc_job_timestamp/utcJobTimestamp (unchanged). tests/job_clock_cases.json gains a backup field including ms=000 and nonzero-ms cases; run by tsdates tests/jobclock.test.mjs and pydates tests/test_job_clock_parity.py. tsdates dist/ rebuilt; README documents the API. Task #2926 R1 (consumer: Axon #3039).

## [2026.11.01.1453] - 2026-11-01
tsdates: add utcJobTimestamp(), the TypeScript mirror of pydates.utc_job_timestamp (compact UTC YYYYmmddHHMMSS runtime job-id / filename timestamp). Additive export from jobclock.ts via index.ts, tracked dist/ rebuilt, no package-scope or module-format change. Shared fixed-clock fixtures in tests/job_clock_cases.json are run by tests/jobclock.test.mjs and py/pydates/tests/test_job_clock_parity.py (identical strings in both languages). tsdates README documents the API. Task #2926 (consumers: MyelinDrite #2832, Axon #3039).

## [2026.10.30.1426] - 2026-10-30
Toolbox task #2979 (Doctor DM 78443), Mentor, docs-only link and authority repair. The retired DOCTRINE.md and *-doctrine.md references now point to the live CONTRACT.md bindings and docs/architecture/*-contract.md, all of which resolve on disk.
- py/pysecrets/docs/INDEX.md: CONTRACT.md as the secrets technical contract; fleet credential policy is owned by cortex-toolbox:secrets-standards.
- py/pydates/docs/ARCHITECTURE.md and INDEX.md: dates-contract.md and CONTRACT.md.
- py/pydb/docs/INDEX.md: CONTRACT.md.
- py/pymcp/docs/ARCHITECTURE.md and INDEX.md: CONTRACT.md as the MCP technical contract.
- py/pylogger/docs/ARCHITECTURE.md and INDEX.md: logger-contract.md and CONTRACT.md.
No implementation, limit or historical CHANGELOG/proposal text changed.

## [2026.10.30.1316] - 2026-10-30
Task #2979 R2: pydates exposes its canonical technical contract through CONTRACT.md.

## [2026.10.30.1315] - 2026-10-30
Task #2979 R2: repair pydates contract binding to dates-contract.md.

## [2026.10.29.1255] - 2026-10-29
Task 2926: align the dates file map with the runtime clock and corrected entry-point loading reference.

## [2026.10.29.1253] - 2026-10-29
Task 2926: index the runtime UTC clock implementation and deterministic tests.

## [2026.10.29.1252] - 2026-10-29
Task 2926: separate runtime UTC clock architecture from ingestion and correct stale import-time local-offset documentation against existing dates.py.

## [2026.10.29.1251] - 2026-10-29
Task 2926: document the zero-argument UTC job clock, exact format and collision limits without changing persisted local dates; correct the one-link entry-point loading example.

## [2026.10.29.1248] - 2026-10-29
Task 2926: add deterministic UTC selection, compact padding, leap-day, subsecond, year-rollover and repeated-second job-clock regressions.

## [2026.10.29.1247] - 2026-10-29
Task 2926: publish utc_job_timestamp on the pydates package export surface while retaining all ingestion exports.

## [2026.10.29.1246] - 2026-10-29
Task 2926: add utc_job_timestamp as an explicit aware-UTC current clock in compact YYYYmmddHHMMSS form for runtime job identifiers, separate from local date ingestion.

## [2026.10.25.529] - 2026-10-25
docs(1944 H): Align Python's ingestion-envelope provenance example with its documented UNIX-seconds input contract.

## [2026.10.25.497] - 2026-10-25
test(1944 H): Assert numeric provenance names seconds and preserves a known January 2026 instant for integer and float inputs.

## [2026.10.25.496] - 2026-10-25
fix(1944 H): Correct Python numeric-date provenance to epoch-seconds; preserve the documented seconds-based conversion behavior.

## [2026.10.25.412] - 2026-10-25
docs(2708): Correct pydates ownership consumption to the whole-repository link.

## [2026.10.25.335] - 2026-10-25
fix(1944): Make the timezone helper's current-instant fallback timezone-aware without changing its host-local conversion.

## [2026.10.25.334] - 2026-10-25
fix(1944): Resolve the host timezone offset for each input instant rather than caching the import-time offset. Apply the correction across aware, epoch, naive parsed, date-only and timestamp-object inputs; repair the timezone return annotation.

## [2026.10.25.333] - 2026-10-25
test(1944): Add seasonal-offset and type-annotation regressions for pydates, covering aware, epoch, parsed-naive and date-only ingestion inputs.

## [2026.09.26.003] - 2026-09-26
### chore(pydates): Remove a stale export suppression

What changed:
- Removed the no-longer-applicable pydates wildcard export suppression.

Why:
- The package re-export is intentional and should pass static analysis without stale exemptions.


## [2026.09.26.002] - 2026-09-26
### docs(pydates): Complete canonical documentation suite and loading contracts

What changed:
- Created docs/README.md detailing API signatures, parameter behavior, and the two-step pypaths loading contract.
- Created docs/ARCHITECTURE.md covering the single-pass perimeter ingestion rule and local timezone handling.
- Created docs/INDEX.md mapping files across the family.
- Linked root README.md and DOCTRINE.md to canonical documents.

Why:
- Fulfill Operator Directives 21996, 21998, and 22004 for canonical Python module standardization.


## [2026.09.05.001] - 2026-09-05

### chore(pydates): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `pydates` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: OWNERSHIP.md, __init__.py, __pycache__/, dates.py

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `py/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
