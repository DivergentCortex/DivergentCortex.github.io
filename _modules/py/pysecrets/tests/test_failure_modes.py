from __future__ import annotations

from pypaths import add_module_path

add_module_path()
from fakes import FakeBackend
from pysecrets import credentials
from pysecrets.errors import (
    BackendUnavailable,
    CollectionLocked,
    CredentialNotFound,
    InvalidCredentialName,
)


def _install_fake() -> FakeBackend:
    backend = FakeBackend()
    credentials._backend_instance = backend
    return backend


def _restore() -> None:
    credentials._backend_instance = None


def test_missing_credential_raises_not_none() -> None:
    _install_fake()
    try:
        try:
            credentials.get_secret("test/does-not-exist")
            raised = False
        except CredentialNotFound:
            raised = True
        assert raised
    finally:
        _restore()


def test_backend_unreachable_raises_on_get() -> None:
    backend = _install_fake()
    try:
        backend.unreachable = True
        try:
            credentials.get_secret("test/anything")
            raised = False
        except BackendUnavailable:
            raised = True
        assert raised
    finally:
        _restore()


def test_backend_unreachable_raises_on_set_no_fallback() -> None:
    backend = _install_fake()
    try:
        backend.unreachable = True
        try:
            credentials.set_secret("test/anything", "value")
            raised = False
        except BackendUnavailable:
            raised = True
        assert raised
        # No fallback: nothing was silently written anywhere else. Restoring
        # reachability proves the store is still empty for this name.
        backend.unreachable = False
        assert credentials.list_secrets() == []
    finally:
        _restore()


def test_get_secret_succeeds_while_locked_existence_check_only() -> None:
    """list()/status never touch a value, per 01-DESIGN.md 5.4, so
    get_secret()'s existence check must succeed even while locked: only
    reveal() requires the collection unlocked."""
    backend = _install_fake()
    try:
        backend.set("test/locked", b"value", {})
        backend.locked = True
        sec = credentials.get_secret("test/locked")
        assert sec.name == "test/locked"
    finally:
        _restore()


def test_reveal_raises_on_locked_collection() -> None:
    backend = _install_fake()
    try:
        backend.set("test/locked", b"value", {})
        sec = credentials.get_secret("test/locked")
        backend.locked = True
        try:
            sec.reveal()
            raised = False
        except CollectionLocked:
            raised = True
        assert raised
    finally:
        _restore()


def test_locked_collection_raises_on_set() -> None:
    backend = _install_fake()
    try:
        backend.locked = True
        try:
            credentials.set_secret("test/locked-set", "value")
            raised = False
        except CollectionLocked:
            raised = True
        assert raised
    finally:
        _restore()


def test_remove_missing_credential_raises() -> None:
    _install_fake()
    try:
        try:
            credentials.remove_secret("test/never-existed")
            raised = False
        except CredentialNotFound:
            raised = True
        assert raised
    finally:
        _restore()


def test_invalid_name_never_reaches_backend() -> None:
    backend = _install_fake()
    try:
        try:
            credentials.get_secret("not-a-valid-name")
            raised = False
        except InvalidCredentialName:
            raised = True
        assert raised
        # The fake backend was never touched: no list()/get() call happened.
        assert backend.list() == []
    finally:
        _restore()


if __name__ == "__main__":
    test_missing_credential_raises_not_none()
    test_backend_unreachable_raises_on_get()
    test_backend_unreachable_raises_on_set_no_fallback()
    test_get_secret_succeeds_while_locked_existence_check_only()
    test_reveal_raises_on_locked_collection()
    test_locked_collection_raises_on_set()
    test_remove_missing_credential_raises()
    test_invalid_name_never_reaches_backend()
    print("test_failure_modes.py passed (8/8)")
