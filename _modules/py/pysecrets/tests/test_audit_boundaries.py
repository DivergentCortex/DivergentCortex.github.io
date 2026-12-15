"""Credential validation and backend failures use no live keyring."""
from __future__ import annotations

from collections.abc import Callable
from unittest.mock import patch

import pytest
from pypaths import add_module_path

add_module_path()
from pysecrets import credentials
from pysecrets.errors import BackendUnavailable, InvalidCredentialName
from pysecrets.naming import validate_name


def test_newline_in_name_is_rejected() -> None:
    with pytest.raises(InvalidCredentialName):
        validate_name("test/purpose\n")


@pytest.mark.parametrize(
    ("operation", "args", "event"),
    [
        (credentials.get_secret, ("test/purpose",), "lookup_attempt"),
        (credentials.set_secret, ("test/purpose", "synthetic-test-value"), "set"),
        (credentials.list_secrets, (), "lookup_attempt"),
        (credentials.remove_secret, ("test/purpose",), "remove"),
    ],
)
def test_backend_initialization_failure_is_audited(
    operation: Callable[..., object], args: tuple[str, ...], event: str,
) -> None:
    with (
        patch.object(credentials, "_get_backend", side_effect=BackendUnavailable("offline")),
        patch.object(credentials, "audit") as audit,
        pytest.raises(BackendUnavailable),
    ):
        operation(*args)
    assert audit.call_count == 2
    assert audit.call_args_list[0].args[:3] == (event, args[0] if args else "*", "attempt")
    assert audit.call_args.args[0] == event
    assert audit.call_args.args[2] == "error"
    assert audit.call_args.kwargs["detail"] == "BackendUnavailable"
