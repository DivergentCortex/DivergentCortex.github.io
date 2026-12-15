# Shdates Changelog

Changes to the `shdates` family. History for this module before 2026-09-05 lives in
`modules/docs/CHANGELOG.md`, which tracks the modules repository as a whole.

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2207] - dates docs: the contract and family docs state the one behavior of every language
dates docs: the contract and family docs state the one behavior of every language

The dates contract lists the shared input grammar, the clock-change and range rules, the per-language names of every operation and how each language reports a refusal. shdates docs describe its current functions, psdates has its README, architecture, index, ownership and contract link, and the PowerShell index lists it.

## [2026.12.13.2206] - psdates: add the PowerShell dates family matching pydates
psdates: add the PowerShell dates family matching pydates

New ps/psdates with ConvertTo-LocalDateTime, Format-LocalDate, Format-LocalDateTime, ConvertTo-IngestionDate, Add-LocalDateDay, the UTC job and backup clocks and the reset clock, sharing the input grammar, numbers as epoch seconds, years 0002 to 9998, forward DST gap and earlier repeated time. Refused input is an ArgumentException and a result out of range an ArgumentOutOfRangeException, both non-terminating. Its Pester tests run the same fixtures as the other languages. shdates elapsed_ms drops fractions toward zero like the other languages.

## [2026.12.13.2204] - shdates: parse dates from one grammar and compute epoch seconds like pydates
shdates: parse dates from one grammar and compute epoch seconds like pydates

dates.sh reads the shared date grammar with a bash regex and computes from the parts, with no lenient `date -d` parsing of free text. A number is written `@N`. DST gap resolves forward and an ambiguous time resolves earlier. Public functions are coerce_date, format_local_date, format_local_datetime, normalize_ingestion_date, shift_local_date, local_date_stamp and local_log_clock; normalize_date, parse_date and ingest_date are removed. New jobclock.sh and resetclock.sh, all sourced by index.sh. test_dates.sh runs the shared date and reset-clock cases.

## [2026.11.01.1532] - 2026-11-01
Task #3086: sh/shdates/tests/test_dates.sh rewritten so Axon's script scan admits it: no usage line starting with bash, no (( > )) comparison, no pipes into grep (a has_line helper and a bash pattern test replace them), and the final unsupported-input check captures stdout instead of redirecting. The 14 assertions are unchanged one to one and sh/shdates source is untouched. Verified through axon_run_script: exit 0, 14 PASS.

## [2026.11.01.1515] - 2026-11-01
Task #2896 rework complete: shdates header documents local_date_stamp and local_log_clock. Verification through axon_run_script: sh/shlogger/tests/test_logger.sh exit 0 with 66 PASS assertions and clean stderr, and sh/shlogger/tests/test_redaction.sh exit 0 with 26 PASS (the redaction work of #3057 is unchanged and still green).

## [2026.11.01.1497] - 2026-11-01
Task #2896 rework, build in progress (Muninn V2 findings 1-6). shdates gains local_date_stamp (YYYYMMDD) and local_log_clock (HH:MM:SS.fff MM-DD-YYYY from one clock read) so the shell logger no longer calls date itself. sh/shlogger/logger.sh, on top of the #3057 redaction (kept unchanged): dates through shdates, directories through shpaths ensure_directory (nested logging muted by a re-entrancy guard so the directory helper cannot write through the logger), file size distinguishes a missing file (0) from an unreadable one (diagnostic, return 1), stale-archive and rotation moves are verified with the source kept on failure and a stderr diagnostic, mtime failures keep the source, the CMTrace append is checked before the console gate, and log/init_log return 1 after one "shlogger: ..." stderr line on any logger-owned failure while success stays silent on both streams. tests/test_logger.sh: fixed-clock shadow now targets the shdates formats and the two mkdir calls became ensure_directory so Axon admits the suite. Finding 7 (shared daily ZIP archive) is held for coordination with #2900; archival still moves to .archives for now.

## [2026.10.30.1360] - 2026-10-30
Task #2979 R2: shdates exposes the canonical date technical contract through one CONTRACT.md link.

## [2026.10.30.1359] - 2026-10-30
Task #2979 R2: archive the duplicate shdates policy copy after preserving its API responsibilities and ingestion/date-output limits in dates-contract.md; Axon verified the archive before retirement.

## [2026.10.25.422] - 2026-10-25
docs(2708): Correct shdates ownership consumption to the whole-repository link.

## [2026.09.05.001] - 2026-09-05

### chore(shdates): Start a per-family changelog

What changed:
- Created `docs/CHANGELOG.md` for the `shdates` family. This is the first entry. No earlier
  history was reconstructed into it, because changes to this module before today were recorded
  against the modules repository rather than against the family.
- Module contents at the time this file was created: DOCTRINE.md, OWNERSHIP.md, dates.sh, index.sh, tests/

Why:
- A language folder is vendored into downstream projects whole, so a consumer holding a copy of
  `sh/` needs to see what changed in this specific family without reading the entire
  repository history to find it. Entries from here on are scoped to this family only.
