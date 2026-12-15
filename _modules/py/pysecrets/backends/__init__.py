"""backends - credential backend implementations.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

No re-exports here beyond the Protocol: callers import
pysecrets.backends.base.SecretBackend for the type, and
pysecrets.backends.secretservice.SecretServiceBackend for the concrete
implementation, directly. There is exactly one backend in v1, so this file
carries no selection logic to avoid it.
"""
