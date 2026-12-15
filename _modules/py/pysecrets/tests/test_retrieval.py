from __future__ import annotations

from pypaths import add_module_path

add_module_path()
from fakes import FakeBackend
from pysecrets import credentials

VALUE_A = "retrieval-test-value-A"
VALUE_B = "retrieval-test-value-B-after-rotation"


def _install_fake() -> FakeBackend:
    backend = FakeBackend()
    credentials._backend_instance = backend
    return backend


def _restore() -> None:
    credentials._backend_instance = None


def test_get_secret_returns_handle_with_correct_name_and_metadata() -> None:
    backend = _install_fake()
    try:
        backend.set("test/retrieval", VALUE_A.encode("utf-8"), {"rotated": "2026-08-17"})
        sec = credentials.get_secret("test/retrieval")
        assert sec.name == "test/retrieval"
        assert sec.metadata == {"name": "test/retrieval", "rotated": "2026-08-17"}
    finally:
        _restore()


def test_reveal_returns_the_stored_value() -> None:
    backend = _install_fake()
    try:
        backend.set("test/retrieval", VALUE_A.encode("utf-8"), {})
        sec = credentials.get_secret("test/retrieval")
        assert sec.reveal() == VALUE_A
    finally:
        _restore()


def test_reveal_re_fetches_and_never_caches() -> None:
    """The highest-leverage fix from review round 2: reveal() must reflect a
    value changed in the backend after the handle was constructed, proving
    nothing was cached on the instance at construction time."""
    backend = _install_fake()
    try:
        backend.set("test/rotation", VALUE_A.encode("utf-8"), {})
        sec = credentials.get_secret("test/rotation")
        assert sec.reveal() == VALUE_A
        # Simulate an external rotation happening after the handle exists.
        backend.set("test/rotation", VALUE_B.encode("utf-8"), {})
        assert sec.reveal() == VALUE_B
    finally:
        _restore()


def test_set_secret_then_list_secrets_shows_name_only() -> None:
    _install_fake()
    try:
        credentials.set_secret("test/list-check", VALUE_A, {"rotated": "2026-08-17"})
        entries = credentials.list_secrets()
        names = [e["name"] for e in entries]
        assert "test/list-check" in names
        # list_secrets() must never surface a value.
        for entry in entries:
            assert VALUE_A not in str(entry)
    finally:
        _restore()


def test_remove_secret_deletes_the_entry() -> None:
    _install_fake()
    try:
        credentials.set_secret("test/remove-me", VALUE_A)
        credentials.remove_secret("test/remove-me")
        names = [e["name"] for e in credentials.list_secrets()]
        assert "test/remove-me" not in names
    finally:
        _restore()


if __name__ == "__main__":
    test_get_secret_returns_handle_with_correct_name_and_metadata()
    test_reveal_returns_the_stored_value()
    test_reveal_re_fetches_and_never_caches()
    test_set_secret_then_list_secrets_shows_name_only()
    test_remove_secret_deletes_the_entry()
    print("test_retrieval.py passed (5/5)")
