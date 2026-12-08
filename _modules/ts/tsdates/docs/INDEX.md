# tsdates documentation

- [README](README.md): ingestion and logging API, build and verification.
- [Architecture](ARCHITECTURE.md): date responsibility boundaries.
- [../jobclock.ts](../jobclock.ts): UTC runtime clocks `utcJobTimestamp` and `utcBackupTimestamp`.
- [../tests/jobclock.test.mjs](../tests/jobclock.test.mjs): fixed-clock tests over the shared fixtures.
- [../tests/job_clock_cases.json](../tests/job_clock_cases.json): fixtures shared with `py/pydates/tests/test_job_clock_parity.py`.
- [../resetclock.ts](../resetclock.ts): runtime epoch clock `nowEpochMs`, `elapsedMs` and `nextLocalClockEpochMs`.
- [../tests/resetclock.test.mjs](../tests/resetclock.test.mjs): reset-clock tests over the shared fixtures, with a time zone set per case.
- [../tests/reset_clock_cases.json](../tests/reset_clock_cases.json): fixtures shared with `py/pydates/tests/test_reset_clock.py`.
- [Changelog](CHANGELOG.md): tool-recorded history.
