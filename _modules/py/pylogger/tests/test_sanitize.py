"""scrub(), sanitize() and fields()."""

from __future__ import annotations

import pytest

from pylogger import REDACTED, REDACTED_VALUE, fields, sanitize, scrub

TOKEN = "ghp_" + "A1b2C3d4E5f6G7h8I9j0"


class Opaque:
    pass


def test_scrub_leaves_ordinary_text_alone() -> None:
    assert scrub("plain text 42") == "plain text 42"


def test_scrub_replaces_the_whole_value_when_a_token_shape_is_present() -> None:
    assert scrub(f"pushed with {TOKEN} ok") == "[REDACTED: value matched a credential pattern]"
    assert REDACTED_VALUE == "[REDACTED: value matched a credential pattern]"


def test_scrub_replaces_the_whole_value_for_url_credentials() -> None:
    assert scrub("https://alice:s3cr3tP4ss@host/r.git") == REDACTED_VALUE


def test_scrub_replaces_the_whole_value_for_a_key_value_credential() -> None:
    text = " ".join(["connection failed: host=example.invalid", "password" + "=" + "fake-value-12345"])
    assert scrub(text) == REDACTED_VALUE


def test_scrub_leaves_ordinary_key_value_text_alone() -> None:
    text = "connecting host=example.invalid port=5432 user=alice"
    assert scrub(text) == text


def test_scrub_escapes_line_breaks_instead_of_dropping_them() -> None:
    assert scrub("a\r\nb\nc") == "a\\r\\nb\\nc"


def test_scrub_escapes_the_cmtrace_record_terminator() -> None:
    assert scrub("x]LOG]!>y") == "x]LOG]!\\>y"


def test_scrub_replaces_a_lone_surrogate_with_a_question_mark() -> None:
    assert scrub("a\ud800b") == "a?b"


def test_scrub_keeps_text_at_the_length_bound() -> None:
    text = "x" * 200
    assert scrub(text) == text


def test_scrub_truncates_past_the_bound_with_a_marker_naming_the_length() -> None:
    assert scrub("x" * 250) == "x" * 200 + "...[truncated, 250 chars total]"


@pytest.mark.parametrize("key", ["token", "access_token", "GITHUB_TOKEN", "Secret", "password", "passwd",
                                 "Authorization", "api_key", "apikey", "my_credential"])
def test_sanitize_redacts_secret_key_names_whatever_the_value(key: str) -> None:
    assert sanitize({key: "visible"}) == {key: REDACTED}
    assert sanitize({key: 123}) == {key: REDACTED}


def test_sanitize_scrubs_string_values_by_shape() -> None:
    assert sanitize({"note": f"see {TOKEN}"}) == {"note": REDACTED_VALUE}


def test_sanitize_passes_scalars_through() -> None:
    assert sanitize({"a": 1, "b": 2.5, "c": True, "d": None}) == {"a": 1, "b": 2.5, "c": True, "d": None}


def test_sanitize_summarizes_sequences_and_sets() -> None:
    assert sanitize({"l": [1, 2, 3], "t": (1,), "s": {1, 2}}) == {"l": "[3 items]", "t": "[1 items]", "s": "[2 items]"}


def test_sanitize_logs_other_objects_as_their_type() -> None:
    assert sanitize({"o": Opaque()}) == {"o": "<Opaque>"}


def test_sanitize_redacts_secret_keys_inside_nested_mappings() -> None:
    assert sanitize({"outer": {"token": "x", "ok": "y"}}) == {"outer": {"token": REDACTED, "ok": "y"}}


def test_sanitize_summarizes_mappings_nested_past_the_depth_bound() -> None:
    nested = {"a": {"b": {"c": {"d": {"e": 1}}}}}
    assert sanitize(nested) == {"a": {"b": {"c": {"d": "[dict with 1 keys]"}}}}


def test_sanitize_does_not_mutate_its_input() -> None:
    source = {"token": "x", "nested": {"password": "y"}}
    sanitize(source)
    assert source == {"token": "x", "nested": {"password": "y"}}


def test_fields_renders_sanitized_key_value_pairs() -> None:
    rendered = fields({"path": "a\nb", "token": "x", "n": 3})
    assert rendered == "path=a\\nb token=[REDACTED] n=3"


def test_fields_of_nothing_is_empty() -> None:
    assert fields({}) == ""
