# shlogger Index

- [README](README.md): API, failure contract, archival and redaction.
- [ARCHITECTURE](ARCHITECTURE.md): components, dependencies and known gaps.
- [CHANGELOG](CHANGELOG.md): Family change history.
- [../index.sh](../index.sh): Source-based family entrypoint.
- [../logger.sh](../logger.sh): CMTrace writes, rotation and rollover.
- [../cleanup.sh](../cleanup.sh): Age-based cleanup.
- [../archive.sh](../archive.sh): Verified daily ZIP publication.
- [../redaction.sh](../redaction.sh): Credential-shape redaction.
- [../tests/test_logger.sh](../tests/test_logger.sh): Logging and rotation cases.
- [../tests/test_redaction.sh](../tests/test_redaction.sh): Shared redaction cases.
- [../CONTRACT.md](../CONTRACT.md): Shared logger technical contract link.
- [../OWNERSHIP.md](../OWNERSHIP.md): Ownership metadata and packaging rules.
