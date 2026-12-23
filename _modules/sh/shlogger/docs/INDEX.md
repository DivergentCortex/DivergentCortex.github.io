# shlogger Index

- [README](README.md): API, targets, error recording, failure contract, archival and redaction.
- [ARCHITECTURE](ARCHITECTURE.md): components, behavior, dependencies and activation.
- [CHANGELOG](CHANGELOG.md): Family change history.
- [../index.sh](../index.sh): Source-based family entrypoint; sources logger, cleanup and error recording.
- [../logger.sh](../logger.sh): CMTrace writes, targets, level gate, rotation and rollover.
- [../cleanup.sh](../cleanup.sh): Age-based cleanup into the daily ZIP archive.
- [../archive.sh](../archive.sh): Verified daily ZIP publication.
- [../redaction.sh](../redaction.sh): Credential-shape redaction with trigger prefilter and gated PEM branch.
- [../error_recording.sh](../error_recording.sh): `log_error` through sherrors reports.
- [../tests/test_logger.sh](../tests/test_logger.sh): Logging, rotation, archival, failure and cost cases.
- [../tests/test_file_level.sh](../tests/test_file_level.sh): File level gate and invalid level refusal.
- [../tests/test_log_name.sh](../tests/test_log_name.sh): Bare-name init_log and load_project_paths cases.
- [../tests/test_targets.sh](../tests/test_targets.sh): Named targets, declare and close, console level.
- [../tests/test_redaction.sh](../tests/test_redaction.sh): Shared redaction cases.
- [../tests/fixtures/](../tests/fixtures/): Consumer and negative-path fixtures for bare-name init_log.
- [../CONTRACT.md](../CONTRACT.md): Shared logger technical contract link.
- [../OWNERSHIP.md](../OWNERSHIP.md): Ownership metadata and packaging rules.
