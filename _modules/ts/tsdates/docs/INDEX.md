# tsdates documentation

- [README](README.md): ingestion and logging API, build and verification.
- [Architecture](ARCHITECTURE.md): date responsibility boundaries.
- [../dates.ts](../dates.ts): ingestion parsing, formatting and calendar shifting.
- [../tests/dates.test.mjs](../tests/dates.test.mjs): ingestion tests over the shared fixtures.
- [../tests/date_cases.json](../tests/date_cases.json): date cases every language runs.
- [../jobclock.ts](../jobclock.ts): UTC runtime clocks `utcJobTimestamp` and `utcBackupTimestamp`.
- [../tests/jobclock.test.mjs](../tests/jobclock.test.mjs): fixed-clock tests over the shared fixtures.
- [../tests/job_clock_cases.json](../tests/job_clock_cases.json): fixtures shared with `py/pydates/tests/test_job_clock_parity.py`.
- [../resetclock.ts](../resetclock.ts): runtime epoch clock `nowEpochMs`, `elapsedMs` and `nextLocalClockEpochMs`.
- [../tests/resetclock.test.mjs](../tests/resetclock.test.mjs): reset-clock tests over the shared fixtures, with a time zone set per case.
- [../tests/reset_clock_cases.json](../tests/reset_clock_cases.json): fixtures shared with `py/pydates/tests/test_reset_clock.py`.
- [Changelog](CHANGELOG.md): tool-recorded history.
