"""Value-free intent must precede every credential backend operation."""

from unittest.mock import Mock, patch

import pytest
from pysecrets import credentials
from pysecrets.errors import BackendUnavailable


@pytest.mark.parametrize("operation", ["lookup", "set", "list", "remove", "reveal"])
@pytest.mark.parametrize("fails", [False, True])
def test_intent_precedes_backend_access(operation: str, fails: bool) -> None:
    sentinel = "synthetic-secret-not-for-audit"
    backend = Mock()
    with patch.object(credentials, "audit") as audit:
        def access(*args: object, **kwargs: object) -> object:
            assert audit.call_args_list[0].args[2] == "attempt"
            if fails:
                raise BackendUnavailable("fixture unavailable")
            return [{"name": "test/purpose"}]

        def reveal(name: str) -> bytes:
            access(name)
            return sentinel.encode()

        backend.list.side_effect = access
        backend.set.side_effect = access
        backend.remove.side_effect = access
        backend.get.side_effect = reveal
        actions = {
            "lookup": lambda: credentials.get_secret("test/purpose"),
            "set": lambda: credentials.set_secret("test/purpose", sentinel),
            "list": credentials.list_secrets,
            "remove": lambda: credentials.remove_secret("test/purpose"),
            "reveal": lambda: credentials.Secret("test/purpose", {}, backend).reveal(),
        }
        with patch.object(credentials, "_get_backend", side_effect=lambda: (access(), backend)[1]):
            if fails:
                with pytest.raises(BackendUnavailable):
                    actions[operation]()
            else:
                actions[operation]()
        assert audit.call_args_list[0].args[2] == "attempt"
        assert audit.call_args_list[-1].args[2] == ("error" if fails else "success")
        assert sentinel not in repr(audit.call_args_list)
