"""redact(): key=value credential assignments (password and friends)."""

from __future__ import annotations

import pytest

from pylogger import REDACTED, redact

VALUE = "fake-value-12345"


@pytest.mark.parametrize("key", ["password", "passwd", "pwd", "secret", "token", "api_key"])
def test_key_value_credential_value_is_redacted(key: str) -> None:
    result = redact(f"connection failed: host=example.invalid {key}={VALUE}")
    assert VALUE not in result
    assert f"{key}={REDACTED}" in result


def test_single_quoted_key_value_credential_is_redacted() -> None:
    key = "password"
    value = "fake quoted value"
    result = redact(f"connection failed: host=example.invalid {key}='{value}'")
    assert value not in result
    assert f"{key}={REDACTED}" in result


def test_double_quoted_key_value_credential_is_redacted() -> None:
    key = "password"
    value = "fake quoted value"
    result = redact(f'connection failed: host=example.invalid {key}="{value}"')
    assert value not in result
    assert f"{key}={REDACTED}" in result


@pytest.mark.parametrize("quote", ["'", '"'])
def test_unterminated_quoted_key_value_credential_is_redacted(quote: str) -> None:
    key = "password"
    value = "fake quoted value"
    result = redact(f"truncated log: {key}={quote}{value}")
    assert value not in result
    assert f"{key}={REDACTED}" in result


def test_uppercase_key_value_credential_is_redacted() -> None:
    key = "PASSWORD"
    result = redact(f"environment {key}={VALUE} leftover")
    assert VALUE not in result
    assert f"{key}={REDACTED}" in result


def test_ordinary_key_value_text_is_unchanged() -> None:
    text = "connecting host=example.invalid port=5432 user=alice dbname=app"
    assert redact(text) == text
