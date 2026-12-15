"""test_write_lock_limits.py - the lock wait bound, the fixed lock path, duplicate names and partial-rotation advice.

Fake backends only; the lock file is redirected into tmp_path except where the lock
path itself is the subject.
"""

from __future__ import annotations

import os
import pathlib
from collections.abc import Iterator
from typing import Any

import pytest

from pypaths import add_module_path

add_module_path()
from failing_fakes import DuplicateListingFake, FailingFake
from fakes import FakeBackend

from pysecrets import credentials, generation, lock
from pysecrets import paths as pysecrets_paths
from pysecrets.errors import (
    BackendUnavailable,
    CredentialNotReplaceable,
    GenerationIncomplete,
)

ROLES = ["owner", "engine", "reader", "control"]
DSN_ARGS: dict[str, Any] = {
    "prefix": "palimpsest-v7",
    "roles": ROLES,
    "host": "127.0.0.1",
    "port": 5432,
    "database": "palimpsest_v7",
    "user_prefix": "palimpsest_v7",
}
PARTIAL_AT_THIRD_WRITE = 3
ROTATION_PARTIAL_AT_THIRD_WRITE = 7
SHORT_LOCK_WAIT_SECONDS = 0.2


@pytest.fixture(autouse=True)
def lock_in_tmp(monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path) -> None:
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "write.lock"))


@pytest.fixture
def backend(monkeypatch: pytest.MonkeyPatch) -> Iterator[FakeBackend]:
    fake = FakeBackend()
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    yield fake


def _install(monkeypatch: pytest.MonkeyPatch, fake: FakeBackend) -> FakeBackend:
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    return fake


def test_rotation_refuses_a_name_that_already_has_two_entries(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, DuplicateListingFake())
    credentials.set_secret("test/lock-twice", "old-value", {"rotated": "2026-01-01"})
    before = dict(fake._store)
    with pytest.raises(CredentialNotReplaceable, match="test/lock-twice"):
        generation.generate_secret("test/lock-twice", overwrite=True)
    assert fake._store == before


def test_multi_role_rotation_refuses_a_duplicated_role_before_any_write(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, DuplicateListingFake())
    generation.generate_postgres_dsn(**{**DSN_ARGS, "roles": ["owner"]})
    before = dict(fake._store)
    with pytest.raises(CredentialNotReplaceable, match="palimpsest-v7/owner-dsn"):
        generation.generate_postgres_dsn(**DSN_ARGS, overwrite=True)
    assert fake._store == before


def test_write_lock_wait_is_bounded_and_names_the_wait(
    backend: FakeBackend, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(lock, "LOCK_WAIT_SECONDS", SHORT_LOCK_WAIT_SECONDS)
    with (
        lock.keyring_write_lock(),
        pytest.raises(BackendUnavailable, match="more than 0.2 seconds"),
    ):
        credentials.set_secret("test/lock-waits", "value")
    assert backend._store == {}
    credentials.set_secret("test/lock-waits", "value")
    assert "test/lock-waits" in backend._store


def test_lock_wait_expiry_names_the_other_writer_and_not_the_runtime_directory(
    backend: FakeBackend, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(lock, "LOCK_WAIT_SECONDS", SHORT_LOCK_WAIT_SECONDS)
    with lock.keyring_write_lock(), pytest.raises(BackendUnavailable) as caught:
        credentials.set_secret("test/lock-expiry", "value")
    message = str(caught.value)
    assert "other running pysecrets process" in message
    assert "runtime directory" not in message
    assert "login session" not in message


def test_missing_runtime_directory_says_to_run_from_a_login_session(
    backend: FakeBackend, monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path
) -> None:
    monkeypatch.setattr(
        pysecrets_paths, "LOCK_PATH", str(tmp_path / "absent" / "x.lock")
    )
    with pytest.raises(BackendUnavailable) as caught:
        credentials.set_secret("test/lock-missing-dir", "value")
    message = str(caught.value)
    assert "run from a login session" in message
    assert "other running pysecrets process" not in message
    assert backend._store == {}


def test_lock_path_is_the_fixed_per_user_runtime_file(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.undo()
    uid = os.getuid()
    assert pysecrets_paths.LOCK_PATH == f"/run/user/{uid}/pysecrets-{uid}.lock"


def test_partial_rotation_message_tells_the_caller_to_reapply_passwords(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _install(monkeypatch, FailingFake(fail_on_set=ROTATION_PARTIAL_AT_THIRD_WRITE))
    generation.generate_postgres_dsn(**DSN_ARGS)
    with pytest.raises(GenerationIncomplete, match="provisioning step"):
        generation.generate_postgres_dsn(**DSN_ARGS, overwrite=True)


def test_partial_create_message_has_no_provisioning_clause(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _install(monkeypatch, FailingFake(fail_on_set=PARTIAL_AT_THIRD_WRITE))
    with pytest.raises(GenerationIncomplete) as caught:
        generation.generate_postgres_dsn(**DSN_ARGS)
    assert "provisioning step" not in str(caught.value)
