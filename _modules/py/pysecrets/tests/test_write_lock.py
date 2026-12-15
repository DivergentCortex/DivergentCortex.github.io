"""test_write_lock.py - the lock every pysecrets writer takes, and what generation does around it.

Fake backends only; the lock file is redirected into tmp_path except where the lock
path itself is the subject. Covers set_secret and remove_secret taking the lock, a
fixed per-user lock path, an unusable lock reported as a backend error, partial
multi-role generation recovery, and metadata kept across a rotation.
"""

from __future__ import annotations

import importlib
import os
import pathlib
import subprocess
import sys
import threading
from collections.abc import Iterator
from types import SimpleNamespace
from typing import Any
from unittest.mock import patch

import pytest

from pypaths import add_module_path

add_module_path()
from failing_fakes import FailingFake, ListingLimitedFake, SlowFake
from fakes import FakeBackend

from pysecrets import cli, credentials, generation, lock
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
LOCK_HELD_EXIT_CODE = 7


@pytest.fixture
def lock_in_tmp(monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path) -> None:
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "write.lock"))


@pytest.fixture
def backend(
    monkeypatch: pytest.MonkeyPatch, lock_in_tmp: None
) -> Iterator[FakeBackend]:
    fake = FakeBackend()
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    yield fake


def _install(monkeypatch: pytest.MonkeyPatch, fake: FakeBackend) -> FakeBackend:
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    return fake


def _retry_clause(message: str) -> str:
    return message.split("with only the roles", 1)[1]


@pytest.mark.usefixtures("lock_in_tmp")
def test_partial_create_names_only_the_unwritten_roles_and_a_second_call_completes_the_set(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, FailingFake(fail_on_set=PARTIAL_AT_THIRD_WRITE))
    with pytest.raises(GenerationIncomplete) as caught:
        generation.generate_postgres_dsn(**DSN_ARGS)
    error = caught.value
    assert error.retry_roles == ("reader", "control")
    clause = _retry_clause(str(error))
    assert "reader, control" in clause
    assert "owner" not in clause and "engine" not in clause
    assert "without overwrite" in clause
    first_two = {name: fake._store[name][0] for name in error.stored}

    generation.generate_postgres_dsn(**{**DSN_ARGS, "roles": list(error.retry_roles)})

    assert set(fake._store) == {f"palimpsest-v7/{role}-dsn" for role in ROLES}
    assert {name: fake._store[name][0] for name in error.stored} == first_two


@pytest.mark.usefixtures("lock_in_tmp")
def test_partial_rotation_tells_the_caller_to_rotate_only_the_unwritten_roles(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(
        monkeypatch, FailingFake(fail_on_set=ROTATION_PARTIAL_AT_THIRD_WRITE)
    )
    generation.generate_postgres_dsn(**DSN_ARGS)
    original = {name: value for name, (value, _) in fake._store.items()}
    with pytest.raises(GenerationIncomplete) as caught:
        generation.generate_postgres_dsn(**DSN_ARGS, overwrite=True)
    error = caught.value
    assert error.retry_roles == ("reader", "control")
    assert "with overwrite" in _retry_clause(str(error))
    rotated = {name: fake._store[name][0] for name in error.stored}
    assert all(rotated[name] != original[name] for name in error.stored)

    generation.generate_postgres_dsn(
        **{**DSN_ARGS, "roles": list(error.retry_roles)}, overwrite=True
    )

    assert {name: fake._store[name][0] for name in error.stored} == rotated
    assert (
        fake._store["palimpsest-v7/control-dsn"][0]
        != original["palimpsest-v7/control-dsn"]
    )


def test_set_secret_cannot_land_between_a_generators_check_and_write(
    monkeypatch: pytest.MonkeyPatch, lock_in_tmp: None
) -> None:
    fake = _install(monkeypatch, SlowFake())
    assert isinstance(fake, SlowFake)
    generator = threading.Thread(
        target=generation.generate_secret, args=("test/lock-contended",)
    )
    generator.start()
    assert fake.write_started.wait(timeout=5)
    credentials.set_secret("test/lock-contended", "operator-value")
    generator.join()
    assert fake._store["test/lock-contended"][0].decode("utf-8") == "operator-value"


def test_remove_secret_waits_for_the_write_lock(backend: FakeBackend) -> None:
    credentials.set_secret("test/lock-removal", "value")
    finished = threading.Event()

    def remove() -> None:
        credentials.remove_secret("test/lock-removal")
        finished.set()

    with lock.keyring_write_lock():
        worker = threading.Thread(target=remove)
        worker.start()
        assert not finished.wait(timeout=0.3)
    worker.join(timeout=5)
    assert finished.is_set()
    assert backend._store == {}


def test_write_lock_excludes_another_process(backend: FakeBackend) -> None:
    probe = (
        "import fcntl, os, sys\n"
        "fd = os.open(sys.argv[1], os.O_RDWR | os.O_CREAT, 0o600)\n"
        "try:\n"
        "    fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)\n"
        "except BlockingIOError:\n"
        f"    sys.exit({LOCK_HELD_EXIT_CODE})\n"
    )
    command = [sys.executable, "-c", probe, pysecrets_paths.LOCK_PATH]
    with lock.keyring_write_lock():
        held = subprocess.run(command, check=False, timeout=30)
    released = subprocess.run(command, check=False, timeout=30)
    assert (held.returncode, released.returncode) == (LOCK_HELD_EXIT_CODE, 0)


def test_lock_path_ignores_the_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    before = pysecrets_paths.LOCK_PATH
    monkeypatch.setenv("XDG_RUNTIME_DIR", "/nonexistent-runtime-dir")
    monkeypatch.setenv("TMPDIR", "/nonexistent-temp-dir")
    try:
        importlib.reload(pysecrets_paths)
        assert pysecrets_paths.LOCK_PATH == before
    finally:
        monkeypatch.undo()
        importlib.reload(pysecrets_paths)
    assert str(os.getuid()) in os.path.basename(before)


def test_unusable_lock_directory_is_a_backend_error_not_a_traceback(
    backend: FakeBackend,
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: pathlib.Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    monkeypatch.setattr(
        pysecrets_paths, "LOCK_PATH", str(tmp_path / "missing" / "x.lock")
    )
    with pytest.raises(BackendUnavailable, match="write lock"):
        credentials.set_secret("test/lock-absent", "value")
    with pytest.raises(BackendUnavailable, match="write lock"):
        generation.generate_secret("test/lock-absent")
    assert cli.main(["generate", "secret", "test/lock-absent"]) == 2
    assert "write lock" in capsys.readouterr().err
    assert backend._store == {}


def test_a_lock_file_owned_by_another_user_is_refused(backend: FakeBackend) -> None:
    foreign = SimpleNamespace(st_uid=os.getuid() + 1)
    with (
        patch.object(lock.os, "fstat", return_value=foreign),
        pytest.raises(BackendUnavailable, match="another user"),
        lock.keyring_write_lock(),
    ):
        pass


def test_rotation_keeps_the_listed_metadata_of_the_entry_it_replaces(
    backend: FakeBackend,
) -> None:
    credentials.set_secret("test/lock-meta", "old-value", {"rotated": "2026-01-01"})
    generation.generate_secret("test/lock-meta", overwrite=True)
    value, metadata = backend._store["test/lock-meta"]
    assert metadata == {"rotated": "2026-01-01"}
    assert value.decode("utf-8") != "old-value"
    assert len(backend._store) == 1


def test_generation_reaches_no_private_credentials_name() -> None:
    source = pathlib.Path(generation.__file__).read_text(encoding="utf-8")
    assert "_get_backend" not in source


HIDDEN_ATTRIBUTES = {"rotated": "2026-01-01", "test_schema": "test_hidden"}


@pytest.mark.usefixtures("lock_in_tmp")
def test_rotation_refuses_an_entry_whose_hidden_attributes_would_leave_two_items(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    fake = _install(monkeypatch, ListingLimitedFake())
    credentials.set_secret("test/lock-hidden", "old-value", HIDDEN_ATTRIBUTES)
    before = dict(fake._store)
    with pytest.raises(CredentialNotReplaceable, match="test/lock-hidden") as caught:
        generation.generate_secret("test/lock-hidden", overwrite=True)
    assert "pysecrets rm" in str(caught.value)
    assert fake._store == before
    assert cli.main(["generate", "secret", "test/lock-hidden", "--rotate"]) == 4
    assert "pysecrets rm" in capsys.readouterr().err
    assert fake._store == before


@pytest.mark.usefixtures("lock_in_tmp")
def test_multi_role_rotation_refuses_before_writing_any_role(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, ListingLimitedFake())
    generation.generate_postgres_dsn(**DSN_ARGS)
    credentials.set_secret("palimpsest-v7/reader-dsn", "kept-value", HIDDEN_ATTRIBUTES)
    before = dict(fake._store)
    with pytest.raises(CredentialNotReplaceable, match="palimpsest-v7/reader-dsn"):
        generation.generate_postgres_dsn(**DSN_ARGS, overwrite=True)
    assert fake._store == before


@pytest.mark.usefixtures("lock_in_tmp")
def test_rotation_proceeds_when_the_entry_carries_only_listed_attributes(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, ListingLimitedFake())
    credentials.set_secret("test/lock-listed", "old-value", {"rotated": "2026-01-01"})
    generation.generate_secret("test/lock-listed", overwrite=True)
    value, metadata = fake._store["test/lock-listed"]
    assert metadata == {"rotated": "2026-01-01"}
    assert value.decode("utf-8") != "old-value"


@pytest.mark.usefixtures("lock_in_tmp")
def test_rotation_reads_attributes_and_never_the_secret(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    fake = _install(monkeypatch, ListingLimitedFake())
    credentials.set_secret("test/lock-reads", "old-value", {"rotated": "2026-01-01"})
    with patch.object(fake, "get", side_effect=AssertionError("secret read")):
        generation.generate_secret("test/lock-reads", overwrite=True)
