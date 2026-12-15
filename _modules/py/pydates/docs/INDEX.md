# pydates Index

- [../dates.py](../dates.py): Date parsing, timezone coercion, formatting, and ingestion normalization helpers.
- [../job_clock.py](../job_clock.py): Explicit UTC current-clock text for runtime job identifiers.
- [../tests/test_job_clock.py](../tests/test_job_clock.py): Deterministic UTC clock and compact-format regressions.
- [../tests/test_job_clock_parity.py](../tests/test_job_clock_parity.py): Shared fixed-clock fixtures proving pydates and tsdates return identical strings.
- [../reset_clock.py](../reset_clock.py): Runtime epoch-millisecond clock, elapsed time and next local wall-clock reset time.
- [../tests/test_reset_clock.py](../tests/test_reset_clock.py): Shared reset-clock fixtures with explicit now and time zone, validation errors and clock defaults.
- [../__init__.py](../__init__.py): Public package exports and namespace definition.
- [../CONTRACT.md](../CONTRACT.md): Symlink to the shared dates technical contract.
- [../OWNERSHIP.md](../OWNERSHIP.md): Ownership metadata and packaging rules.
- [README.md](README.md): Public API reference, runtime job-clock contract and entry-point loading contract.
- [ARCHITECTURE.md](ARCHITECTURE.md): System boundaries, single-pass perimeter rule, and timezone resolution.
- [CHANGELOG.md](CHANGELOG.md): Module-specific revision history.
