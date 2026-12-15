"""test_generation.py - generate_secret, generate_postgres_dsn and the generate verb.

Every test runs against the in-memory FakeBackend; none touches the real
keyring. The lock file is redirected into tmp_path. The no-leak tests read the
generated values out of the fake's store and assert they appear in no captured
stdout, stderr, audit call or log file.
"""

from __future__ import annotations

import pathlib
import string
import threading
from collections.abc import Callable, Iterator
from typing import Any
from urllib.parse import unquote, urlsplit

import pytest

from pypaths import add_module_path

add_module_path()
from failing_fakes import FailingFake, SlowFake
from fakes import FakeBackend

from pysecrets import audit as audit_module
from pysecrets import cli, credentials, generation
from pysecrets import paths as pysecrets_paths
from pysecrets.errors import (
    BackendUnavailable,
    CredentialExists,
    GenerationIncomplete,
    InvalidCredentialName,
    InvalidGenerationRequest,
)

URLSAFE_ALPHABET = set(string.ascii_letters + string.digits + "-_")
HEX_ALPHABET = set(string.hexdigits.lower())
ROLES = ["owner", "engine", "reader", "control"]
DSN_ARGS: dict[str, Any] = {
    "prefix": "palimpsest-v7",
    "roles": ROLES,
    "host": "127.0.0.1",
    "port": 5432,
    "database": "palimpsest_v7",
    "user_prefix": "palimpsest_v7",
}
RESERVED_PASSWORD = "p@ss:w/o?r#d%&=+ x"


@pytest.fixture
def backend(
    monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path
) -> Iterator[FakeBackend]:
    fake = FakeBackend()
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "generate.lock"))
    yield fake


def _install(monkeypatch: pytest.MonkeyPatch, fake: FakeBackend) -> FakeBackend:
    monkeypatch.setattr(credentials, "_backend_instance", fake)
    return fake


def _stored(fake: FakeBackend, name: str) -> str:
    return fake._store[name][0].decode("utf-8")


def _all_stored_values(fake: FakeBackend) -> list[str]:
    return [value.decode("utf-8") for value, _ in fake._store.values()]


def _logs_containing(needle_text: str) -> list[str]:
    log_dir = pathlib.Path(audit_module._LOG_DIR)
    needle = needle_text.encode("utf-8")
    return [
        str(p) for p in log_dir.rglob("*") if p.is_file() and needle in p.read_bytes()
    ]


def _record_audit_calls(monkeypatch: pytest.MonkeyPatch) -> list[str]:
    recorded: list[str] = []

    def spy(original: Callable[..., None]) -> Callable[..., None]:
        def wrapper(*args: Any, **kwargs: Any) -> None:
            recorded.append(repr((args, kwargs)))
            original(*args, **kwargs)

        return wrapper

    monkeypatch.setattr(generation, "audit", spy(generation.audit))
    monkeypatch.setattr(credentials, "audit", spy(credentials.audit))
    return recorded


@pytest.mark.parametrize(
    ("encoding", "alphabet", "length"),
    [
        ("urlsafe", URLSAFE_ALPHABET, 36),
        ("urlsafe", URLSAFE_ALPHABET, 22),
        ("hex", HEX_ALPHABET, 32),
        ("hex", HEX_ALPHABET, 65),
    ],
)
def test_generate_secret_stores_value_of_requested_length_and_alphabet(
    backend: FakeBackend, encoding: str, alphabet: set[str], length: int
) -> None:
    handle = generation.generate_secret(
        "test/gen-secret", length=length, encoding=encoding
    )
    value = _stored(backend, "test/gen-secret")
    assert len(value) == length
    assert set(value) <= alphabet
    assert handle.name == "test/gen-secret"
    assert value not in repr(handle) + str(handle) + f"{handle}"


def test_generate_secret_defaults_to_36_urlsafe_characters(
    backend: FakeBackend,
) -> None:
    generation.generate_secret("test/gen-default")
    value = _stored(backend, "test/gen-default")
    assert len(value) == 36
    assert set(value) <= URLSAFE_ALPHABET


def test_generate_secret_refuses_existing_name_and_keeps_value(
    backend: FakeBackend,
) -> None:
    generation.generate_secret("test/gen-exists")
    before = _stored(backend, "test/gen-exists")
    with pytest.raises(CredentialExists, match="test/gen-exists"):
        generation.generate_secret("test/gen-exists")
    assert _stored(backend, "test/gen-exists") == before


def test_generate_secret_overwrite_replaces_value(backend: FakeBackend) -> None:
    generation.generate_secret("test/gen-rotate")
    before = _stored(backend, "test/gen-rotate")
    generation.generate_secret("test/gen-rotate", overwrite=True)
    assert _stored(backend, "test/gen-rotate") != before


def test_generate_secret_rejects_invalid_name_before_any_write(
    backend: FakeBackend,
) -> None:
    with pytest.raises(InvalidCredentialName):
        generation.generate_secret("Not A Valid Name")
    assert backend._store == {}


@pytest.mark.parametrize(
    ("length", "encoding"),
    [
        (21, "urlsafe"),
        (31, "hex"),
        (1025, "urlsafe"),
        (True, "urlsafe"),
        ("36", "urlsafe"),
        (36, "base32"),
    ],
)
def test_generate_secret_rejects_unacceptable_length_or_encoding(
    backend: FakeBackend, length: Any, encoding: str
) -> None:
    with pytest.raises(InvalidGenerationRequest):
        generation.generate_secret("test/gen-bad", length=length, encoding=encoding)
    assert backend._store == {}


def test_concurrent_generation_of_one_name_lets_exactly_one_write_win(
    monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path
) -> None:
    fake = _install(monkeypatch, SlowFake())
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "generate.lock"))
    outcomes: list[str] = []

    def attempt() -> None:
        try:
            generation.generate_secret("test/gen-race")
            outcomes.append("stored")
        except CredentialExists:
            outcomes.append("refused")

    threads = [threading.Thread(target=attempt) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    assert sorted(outcomes) == ["refused", "stored"]
    assert list(fake._store) == ["test/gen-race"]


def test_generate_postgres_dsn_writes_every_role_with_a_fresh_password(
    backend: FakeBackend,
) -> None:
    handles = generation.generate_postgres_dsn(**DSN_ARGS)
    assert [h.name for h in handles] == [f"palimpsest-v7/{role}-dsn" for role in ROLES]
    passwords = []
    for role in ROLES:
        parts = urlsplit(_stored(backend, f"palimpsest-v7/{role}-dsn"))
        assert parts.scheme == "postgresql"
        assert parts.username == f"palimpsest_v7_{role}"
        assert (parts.hostname, parts.port, parts.path) == (
            "127.0.0.1",
            5432,
            "/palimpsest_v7",
        )
        assert parts.password is not None
        assert len(unquote(parts.password)) == 36
        passwords.append(parts.password)
    assert len(set(passwords)) == len(ROLES)


def test_generate_postgres_dsn_without_user_prefix_uses_the_role_as_user(
    backend: FakeBackend,
) -> None:
    generation.generate_postgres_dsn(
        **{**DSN_ARGS, "roles": ["owner"], "user_prefix": None}
    )
    assert urlsplit(_stored(backend, "palimpsest-v7/owner-dsn")).username == "owner"


def test_generate_postgres_dsn_writes_nothing_when_any_target_exists(
    backend: FakeBackend,
) -> None:
    generation.generate_secret("palimpsest-v7/engine-dsn")
    before = dict(backend._store)
    with pytest.raises(CredentialExists, match="palimpsest-v7/engine-dsn"):
        generation.generate_postgres_dsn(**DSN_ARGS)
    assert backend._store == before


def test_generate_postgres_dsn_overwrite_replaces_every_role(
    backend: FakeBackend,
) -> None:
    generation.generate_postgres_dsn(**DSN_ARGS)
    before = dict(backend._store)
    generation.generate_postgres_dsn(**DSN_ARGS, overwrite=True)
    assert set(backend._store) == set(before)
    assert all(backend._store[name][0] != before[name][0] for name in before)


@pytest.mark.parametrize(
    "override",
    [
        {"roles": []},
        {"roles": "owner"},
        {"roles": ["owner", "owner"]},
        {"roles": ["Own-er"]},
        {"host": "bad host"},
        {"port": 0},
        {"port": "5432"},
        {"database": ""},
        {"user_prefix": "Bad-Prefix"},
    ],
)
def test_generate_postgres_dsn_rejects_unacceptable_parameters(
    backend: FakeBackend, override: dict[str, Any]
) -> None:
    with pytest.raises(InvalidGenerationRequest):
        generation.generate_postgres_dsn(**{**DSN_ARGS, **override})
    assert backend._store == {}


def test_generate_postgres_dsn_rejects_invalid_prefix_before_any_write(
    backend: FakeBackend,
) -> None:
    with pytest.raises(InvalidCredentialName):
        generation.generate_postgres_dsn(**{**DSN_ARGS, "prefix": "Bad Prefix"})
    assert backend._store == {}


def test_dsn_percent_encodes_reserved_characters_in_the_password(
    backend: FakeBackend, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(generation, "_draw", lambda length, encoding: RESERVED_PASSWORD)
    generation.generate_postgres_dsn(**{**DSN_ARGS, "roles": ["owner"]})
    dsn = _stored(backend, "palimpsest-v7/owner-dsn")
    userinfo = dsn.removeprefix("postgresql://").split("@")[0]
    assert userinfo.count(":") == 1
    assert not set("/?#& ") & set(userinfo)
    parts = urlsplit(dsn)
    assert parts.password is not None
    assert unquote(parts.password) == RESERVED_PASSWORD
    assert (parts.hostname, parts.port, parts.path) == (
        "127.0.0.1",
        5432,
        "/palimpsest_v7",
    )


def test_dsn_failure_part_way_reports_stored_failed_and_untouched_and_removes_nothing(
    monkeypatch: pytest.MonkeyPatch, tmp_path: pathlib.Path
) -> None:
    fake = _install(monkeypatch, FailingFake(fail_on_set=3))
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "generate.lock"))
    with pytest.raises(GenerationIncomplete) as caught:
        generation.generate_postgres_dsn(**DSN_ARGS)
    error = caught.value
    assert error.stored == ("palimpsest-v7/owner-dsn", "palimpsest-v7/engine-dsn")
    assert error.failed == "palimpsest-v7/reader-dsn"
    assert error.not_attempted == ("palimpsest-v7/control-dsn",)
    assert isinstance(error.__cause__, BackendUnavailable)
    assert set(fake._store) == set(error.stored)
    message = str(error)
    for name in (*error.stored, error.failed, *error.not_attempted):
        assert name in message


def test_no_generated_value_reaches_output_audit_or_logs(
    backend: FakeBackend,
    monkeypatch: pytest.MonkeyPatch,
    capsys: pytest.CaptureFixture[str],
) -> None:
    recorded = _record_audit_calls(monkeypatch)
    generation.generate_secret("test/leak-urlsafe")
    generation.generate_secret("test/leak-hex", encoding="hex", length=40)
    generation.generate_postgres_dsn(**DSN_ARGS)
    with pytest.raises(CredentialExists):
        generation.generate_secret("test/leak-urlsafe")
    assert cli.main(["generate", "secret", "test/leak-cli"]) == 0
    assert cli.main(["generate", "secret", "test/leak-cli"]) == 4
    captured = capsys.readouterr()
    audit_text = "\n".join(recorded)
    values = _all_stored_values(backend)
    assert len(values) == 7
    for value in values:
        password = urlsplit(value).password or value
        assert value not in captured.out + captured.err + audit_text
        assert password not in captured.out + captured.err + audit_text
        assert _logs_containing(value) == []
        assert _logs_containing(password) == []


def test_failed_generation_leaks_no_value_into_error_output_or_logs(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: pathlib.Path,
    capsys: pytest.CaptureFixture[str],
) -> None:
    fake = _install(monkeypatch, FailingFake(fail_on_set=2))
    monkeypatch.setattr(pysecrets_paths, "LOCK_PATH", str(tmp_path / "generate.lock"))
    recorded = _record_audit_calls(monkeypatch)
    code = cli.main(
        [
            "generate",
            "dsn",
            "--prefix",
            "palimpsest-v7",
            "--roles",
            "owner",
            "engine",
            "reader",
            "--host",
            "127.0.0.1",
            "--port",
            "5432",
            "--database",
            "palimpsest_v7",
        ]
    )
    captured = capsys.readouterr()
    assert code == 2
    assert "Stored before the failure: palimpsest-v7/owner-dsn" in captured.err
    for value in _all_stored_values(fake):
        password = urlsplit(value).password or value
        assert password not in captured.out + captured.err + "\n".join(recorded)
        assert _logs_containing(password) == []


def test_generate_functions_return_handles_never_plain_strings(
    backend: FakeBackend,
) -> None:
    single = generation.generate_secret("test/gen-handle")
    many = generation.generate_postgres_dsn(**DSN_ARGS)
    assert isinstance(single, credentials.Secret)
    assert isinstance(many, tuple) and all(
        isinstance(h, credentials.Secret) for h in many
    )


def test_cli_generate_help_lists_both_forms(capsys: pytest.CaptureFixture[str]) -> None:
    with pytest.raises(SystemExit) as caught:
        cli.main(["generate", "--help"])
    assert caught.value.code == 0
    assert "secret" in capsys.readouterr().out
    with pytest.raises(SystemExit):
        cli.main(["generate", "dsn", "--help"])
    dsn_help = " ".join(capsys.readouterr().out.split())
    assert "Does NOT change any PostgreSQL role" in dsn_help


def test_cli_generate_secret_prints_only_the_stored_name(
    backend: FakeBackend, capsys: pytest.CaptureFixture[str]
) -> None:
    assert (
        cli.main(
            [
                "generate",
                "secret",
                "test/cli-gen",
                "--encoding",
                "hex",
                "--length",
                "32",
            ]
        )
        == 0
    )
    assert capsys.readouterr().out == "Stored test/cli-gen.\n"
    assert len(_stored(backend, "test/cli-gen")) == 32


def test_cli_generate_exit_codes_distinguish_exists_invalid_request_and_invalid_name(
    backend: FakeBackend, capsys: pytest.CaptureFixture[str]
) -> None:
    assert cli.main(["generate", "secret", "test/cli-codes"]) == 0
    assert cli.main(["generate", "secret", "test/cli-codes"]) == 4
    assert "test/cli-codes" in capsys.readouterr().err
    assert cli.main(["generate", "secret", "test/cli-codes", "--length", "5"]) == 5
    assert cli.main(["generate", "secret", "Bad Name"]) == 3


def test_cli_generate_rotate_replaces_and_dsn_form_stores_every_role(
    backend: FakeBackend, capsys: pytest.CaptureFixture[str]
) -> None:
    cli.main(["generate", "secret", "test/cli-rot"])
    before = _stored(backend, "test/cli-rot")
    assert cli.main(["generate", "secret", "test/cli-rot", "--rotate"]) == 0
    assert _stored(backend, "test/cli-rot") != before
    capsys.readouterr()
    args = [
        "generate",
        "dsn",
        "--prefix",
        "palimpsest-v7",
        "--roles",
        "owner",
        "engine",
        "--host",
        "db.internal",
        "--port",
        "5433",
        "--database",
        "app",
        "--user-prefix",
        "app",
    ]
    assert cli.main(args) == 0
    assert (
        capsys.readouterr().out
        == "Stored palimpsest-v7/owner-dsn.\nStored palimpsest-v7/engine-dsn.\n"
    )
    assert (
        urlsplit(_stored(backend, "palimpsest-v7/engine-dsn")).username == "app_engine"
    )
    assert cli.main(args) == 4
