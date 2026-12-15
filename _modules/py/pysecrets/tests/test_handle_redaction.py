from __future__ import annotations

import copy
import pickle
import traceback

from pypaths import add_module_path

add_module_path()
from fakes import FakeBackend
from pysecrets.credentials import Secret

SENTINEL = "sentinel-redaction-Q7f2xK"


def _make_secret() -> Secret:
    backend = FakeBackend()
    backend.set("test/redaction", SENTINEL.encode("utf-8"), {})
    return Secret("test/redaction", {}, backend)


def test_str_redacts() -> None:
    sec = _make_secret()
    assert SENTINEL not in str(sec)
    assert "REDACTED" in str(sec)


def test_repr_redacts() -> None:
    sec = _make_secret()
    assert SENTINEL not in repr(sec)
    assert "REDACTED" in repr(sec)


def test_format_redacts() -> None:
    sec = _make_secret()
    assert f"{sec}" == "REDACTED"
    assert SENTINEL not in f"{sec}"


def test_percent_formatting_redacts() -> None:
    sec = _make_secret()
    rendered = "%s" % sec  # noqa: UP031 - test the percent-format redaction path
    assert SENTINEL not in rendered


def test_bytes_raises_instead_of_leaking() -> None:
    sec = _make_secret()
    try:
        bytes(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_eq_raises_instead_of_oracle_comparison() -> None:
    sec = _make_secret()
    try:
        _ = sec == SENTINEL
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_hash_is_none_explicit_decision() -> None:
    assert Secret.__hash__ is None
    sec = _make_secret()
    try:
        hash(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_pickle_raises() -> None:
    sec = _make_secret()
    try:
        pickle.dumps(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_copy_raises() -> None:
    sec = _make_secret()
    try:
        copy.copy(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_deepcopy_raises() -> None:
    sec = _make_secret()
    try:
        copy.deepcopy(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_no_dict_no_vars() -> None:
    sec = _make_secret()
    assert not hasattr(sec, "__dict__")
    try:
        vars(sec)
        raised = False
    except TypeError:
        raised = True
    assert raised


def test_traceback_repr_does_not_leak_value() -> None:
    """Construct an exception with the Secret in scope and inspect the
    formatted traceback's string representation for the value."""
    sec = _make_secret()
    try:
        raise RuntimeError(f"failure while holding {sec!r}")
    except RuntimeError as exc:
        tb_text = "".join(
            traceback.format_exception(type(exc), exc, exc.__traceback__)
        )
    assert SENTINEL not in tb_text
    assert "REDACTED" in tb_text


def test_reveal_returns_the_real_value() -> None:
    """reveal() is the one materialization point; it must still work."""
    sec = _make_secret()
    assert sec.reveal() == SENTINEL


if __name__ == "__main__":
    test_str_redacts()
    test_repr_redacts()
    test_format_redacts()
    test_percent_formatting_redacts()
    test_bytes_raises_instead_of_leaking()
    test_eq_raises_instead_of_oracle_comparison()
    test_hash_is_none_explicit_decision()
    test_pickle_raises()
    test_copy_raises()
    test_deepcopy_raises()
    test_no_dict_no_vars()
    test_traceback_repr_does_not_leak_value()
    test_reveal_returns_the_real_value()
    print("test_handle_redaction.py passed (13/13)")
