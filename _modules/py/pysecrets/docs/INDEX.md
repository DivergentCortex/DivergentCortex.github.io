# pysecrets Documentation Index

Directory and component map for the `pysecrets` module.

## Documentation Files

- [README.md](README.md): Public module guide, two-step loading contract, API reference, CLI usage.
- [ARCHITECTURE.md](ARCHITECTURE.md): Architectural contracts, component layering, and security invariants.
- [CHANGELOG.md](CHANGELOG.md): Historical change records, versioning slots, and design dispositions.
- [CONTRACT.md](../CONTRACT.md): Secrets technical contract. Fleet credential policy lives in `cortex-toolbox:secrets-standards`.

## Source Code Structure

- [__init__.py](../__init__.py): Public export surface for `Secret`, helper functions, and domain exceptions.
- [credentials.py](../credentials.py): Core handle class `Secret` and get/set/list/remove lifecycle orchestration.
- [naming.py](../naming.py): Credential identifier syntax and format validation.
- [audit.py](../audit.py): Forensic audit logging via canonical `pylogger`. Its fields accept text, so callers supply credential names and non-value context only; the signature does not structurally prevent a value (see [CONTRACT.md](../CONTRACT.md), Audit Guarantee).
- [errors.py](../errors.py): Structured exception hierarchy inheriting from `VaultError`.
- [cli.py](../cli.py): Command-line operations and bounded child process environment injection.
- [backends/base.py](../backends/base.py): SecretBackend protocol interface.
- [backends/secretservice.py](../backends/secretservice.py): Linux D-Bus Secret Service integration via secretstorage.

## Test Suite

- [tests/test_audit_no_leak.py](../tests/test_audit_no_leak.py): Guarantees secret values are never logged in audit files.
- [tests/test_backend_secretservice.py](../tests/test_backend_secretservice.py): Verifies Secret Service backend interactions and lock handling.
- [tests/test_cli.py](../tests/test_cli.py): CLI interface execution and error handling tests.
- [tests/test_failure_modes.py](../tests/test_failure_modes.py): Ensures robust exception raising on missing or inaccessible backends.
- [tests/test_handle_redaction.py](../tests/test_handle_redaction.py): Validates redaction in str, repr, format, copy, and pickle operations.
- [tests/test_naming.py](../tests/test_naming.py): Validates credential identifier naming rules.
- [tests/test_retrieval.py](../tests/test_retrieval.py): Tests on-demand secret retrieval without caching.
