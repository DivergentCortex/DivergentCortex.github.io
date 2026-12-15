"""Claim utility, lease lifecycle, the binding watch and the bootstrap orchestration."""
from __future__ import annotations

import os
from contextlib import contextmanager
from typing import Any, Self

import pytest

from pyidentity import launcher_claim, leases, service_bootstrap, watch

# Claim utility

def test_read_proc_environ_strips_values_and_reports_nothing_when_unreadable(
        monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(launcher_claim, "read_process_environ",
                        lambda pid: {"A": " one ", "B": "two"})
    assert launcher_claim.read_proc_environ(7) == {"A": "one", "B": "two"}

    def unreadable(pid: int) -> dict[str, str]:
        raise PermissionError("denied")

    monkeypatch.setattr(launcher_claim, "read_process_environ", unreadable)
    assert launcher_claim.read_proc_environ(7) == {}


def test_read_proc_environ_reads_this_process() -> None:
    assert isinstance(launcher_claim.read_proc_environ(os.getpid()), dict)


@pytest.mark.parametrize(("own", "parent", "expected"), [
    ("proj-syn-claude", {}, "proj-syn-claude"),
    (None, {"SYNAPSE_AGENT_ID": " proj-syn-codex "}, "proj-syn-codex"),
    ("  ", {"SYNAPSE_AGENT_ID": "proj-syn-codex"}, "proj-syn-codex"),
    ("${SYNAPSE_AGENT_ID}", {}, None),
    (None, {"SYNAPSE_AGENT_ID": "${X}"}, None),
    (None, {}, None),
])
def test_launcher_agent_id_reads_own_then_parent_claim(
        monkeypatch: pytest.MonkeyPatch, own: str | None, parent: dict[str, str],
        expected: str | None) -> None:
    monkeypatch.setattr(launcher_claim, "get_env", lambda name: own)
    monkeypatch.setattr(launcher_claim, "read_process_environ", lambda pid: dict(parent))
    assert launcher_claim.launcher_agent_id() == expected


# Lease lifecycle

class Transport:
    def __init__(self, *responses: dict[str, Any]) -> None:
        self.responses = list(responses)
        self.calls: list[tuple[dict[str, Any], Any]] = []

    def __call__(self, payload: dict[str, Any], env: Any) -> dict[str, Any]:
        self.calls.append((payload, env))
        return self.responses.pop(0)


def test_establish_requests_a_named_seat_and_strips_the_vendor() -> None:
    transport = Transport({"agentId": "repo-huginn-i2-codex", "leaseToken": "t",
                           "environment": {"K": 1}})
    lease = leases.establish_lease("/srv/repo", "huginn", "reviewer", "openai/gpt-5", {"P": "x"},
                                   transport=transport)
    assert lease == leases.ReviewerLease("repo-huginn-i2-codex", "t", {"K": "1"})
    payload, env = transport.calls[0]
    assert payload == {"operation": "establish", "workspacePath": "/srv/repo", "role": "reviewer",
                       "model": "gpt-5", "provider": "codex", "mechanism": "Synapse automation",
                       "projectSlug": "repo-huginn"}
    assert env == {"P": "x"}


def test_establish_requests_a_catalog_persona_by_name() -> None:
    transport = Transport({"agentId": "a", "leaseToken": "t", "environment": {}})
    leases.establish_lease("/srv/repo", "mimir", "", None, {}, transport=transport,
                           provider="claude", catalog_agent="mimir")
    payload = transport.calls[0][0]
    assert payload["agent"] == "mimir" and "projectSlug" not in payload
    assert payload["provider"] == "claude" and payload["model"] is None


def test_an_incomplete_response_releases_what_it_named_then_refuses() -> None:
    transport = Transport({"agentId": "a", "leaseToken": "t"}, {"released": True})
    with pytest.raises(RuntimeError, match="incomplete data for huginn"):
        leases.establish_lease("/srv/repo", "huginn", "reviewer", None, {}, transport=transport)
    assert transport.calls[1][0] == {"operation": "release", "agentId": "a", "leaseToken": "t",
                                     "releaseOutcome": "released",
                                     "releaseMechanism": "Synapse automation"}


def test_an_incomplete_response_with_no_lease_refuses_without_release() -> None:
    transport = Transport({"agentId": "a"})
    with pytest.raises(RuntimeError, match="incomplete data"):
        leases.establish_lease("/srv/repo", "huginn", "reviewer", None, {}, transport=transport)
    assert len(transport.calls) == 1


def test_a_failed_cleanup_still_refuses_the_establish() -> None:
    def transport(payload: dict[str, Any], env: Any) -> dict[str, Any]:
        if payload["operation"] == "release":
            raise OSError("launcher gone")
        return {"agentId": "a", "leaseToken": "t", "environment": None}

    with pytest.raises(RuntimeError, match="incomplete data"):
        leases.establish_lease("/srv/repo", "huginn", "reviewer", None, {}, transport=transport)


def test_a_refused_release_raises() -> None:
    with pytest.raises(RuntimeError, match="release was refused"):
        leases.release_lease(leases.ReviewerLease("a", "t", {}), {},
                             transport=Transport({"released": False}))
    leases.release_lease(leases.ReviewerLease("a", "t", {}), {},
                         transport=Transport({"released": True}))


# Binding watch

class Notify:
    def __init__(self, payload: str) -> None:
        self.payload = payload


class Listener:
    def __init__(self, payloads: list[str], fail: bool = False) -> None:
        self.payloads, self.fail = payloads, fail
        self.executed: list[str] = []

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *exc: object) -> None:
        return None

    def execute(self, sql: str) -> None:
        if self.fail:
            raise ConnectionError("listener down")
        self.executed.append(sql)

    def notifies(self) -> Any:
        return iter(Notify(p) for p in self.payloads)


@contextmanager
def open_binding(closed: bool) -> Any:
    class Conn:
        def execute(self, sql: str, params: Any) -> Any:
            class Row:
                def fetchone(self) -> dict[str, Any]:
                    return {"closed_at": "t" if closed else None}
            return Row()
    yield Conn()


@pytest.mark.parametrize(("closed", "payloads", "fail", "words", "status"), [
    (False, ["8", "9"], False, ["READY", "REVOKED"], 0),
    (True, [], False, ["REVOKED"], 0),
    (False, ["8"], False, ["READY", "LISTENER_DIED"], 1),
    (False, [], True, ["LISTENER_DIED"], 1),
])
def test_watch_listens_before_checking_and_reports_three_words(
        closed: bool, payloads: list[str], fail: bool, words: list[str], status: int) -> None:
    listener = Listener(payloads, fail)
    emitted: list[str] = []
    result = watch.watch_binding(9, connect_fn=lambda: listener,
                                 atomic_write=lambda: open_binding(closed), emit=emitted.append)
    assert (emitted, result) == (words, status)
    if not fail:
        assert listener.executed == ["LISTEN process_binding_events"]


# Bootstrap orchestration

def test_serve_recorded_host_serves_then_closes_only_through_the_dead_host_check(
        monkeypatch: pytest.MonkeyPatch) -> None:
    order: list[Any] = []
    monkeypatch.setattr(service_bootstrap, "bootstrap_parent_host",
                        lambda project, provider, **kwargs: order.append("adopt") or {"binding_id": 4})
    monkeypatch.setattr(service_bootstrap, "close_binding_if_host_dead",
                        lambda binding_id, atomic_write: order.append(("close", binding_id)))
    result = service_bootstrap.serve_recorded_host(
        "/p", "codex", serve=lambda: order.append("serve"), atomic_write=object())
    assert result == 4 and order == ["adopt", "serve", ("close", 4)]


def test_serve_recorded_host_never_serves_without_adoption(monkeypatch: pytest.MonkeyPatch) -> None:
    def refuse(*args: Any, **kwargs: Any) -> dict[str, Any]:
        raise RuntimeError("no_recorded_process_binding")

    served: list[bool] = []
    monkeypatch.setattr(service_bootstrap, "bootstrap_parent_host", refuse)
    with pytest.raises(RuntimeError):
        service_bootstrap.serve_recorded_host("/p", "codex", serve=lambda: served.append(True),
                                              atomic_write=object())
    assert served == []


def test_serve_recorded_host_scrubs_claims_and_passes_the_transport_choice(
        monkeypatch: pytest.MonkeyPatch) -> None:
    """A directly started server reads its own stdio, and no identity claim left in the
    environment survives into the served process."""
    monkeypatch.setenv("HOST_AGENT_CLAIM", "someone-else")
    monkeypatch.setenv("UNRELATED", "kept")
    seen: dict[str, Any] = {}

    def adopt(project: str, provider: str, **kwargs: Any) -> dict[str, Any]:
        seen.update(kwargs, claim_at_adoption=os.environ.get("HOST_AGENT_CLAIM"))
        return {"binding_id": 9}

    monkeypatch.setattr(service_bootstrap, "bootstrap_parent_host", adopt)
    monkeypatch.setattr(service_bootstrap, "close_binding_if_host_dead", lambda *a, **k: False)
    service_bootstrap.serve_recorded_host(
        "/p", "claude", serve=lambda: None, atomic_write=object(), parent_transport=False,
        scrub_environment=("HOST_AGENT_CLAIM", "NOT_SET_ANYWHERE"))
    assert seen["parent_transport"] is False and seen["claim_at_adoption"] is None
    assert "HOST_AGENT_CLAIM" not in os.environ and os.environ["UNRELATED"] == "kept"


def test_serve_recorded_host_defaults_to_the_launcher_transport(
        monkeypatch: pytest.MonkeyPatch) -> None:
    seen: dict[str, Any] = {}
    monkeypatch.setattr(service_bootstrap, "bootstrap_parent_host",
                        lambda project, provider, **kwargs: seen.update(kwargs) or {"binding_id": 1})
    monkeypatch.setattr(service_bootstrap, "close_binding_if_host_dead", lambda *a, **k: False)
    service_bootstrap.serve_recorded_host("/p", "codex", serve=lambda: None, atomic_write=object())
    assert seen["parent_transport"] is True


# Directly started service

def test_run_recorded_service_serves_with_direct_transport_and_returns_zero(
        monkeypatch: pytest.MonkeyPatch) -> None:
    seen: dict[str, Any] = {}

    def host(project: str, provider: str, **kwargs: Any) -> int:
        seen.update(kwargs, provider=provider)
        kwargs["serve"]()
        return 3

    monkeypatch.setattr(service_bootstrap, "serve_recorded_host", host)
    served: list[bool] = []
    status = service_bootstrap.run_recorded_service(
        "claude", service_name="memexon", serve=lambda: served.append(True),
        source="server.py:main", atomic_write="tx", scrub_environment=("CLAIM",))
    assert status == 0 and served == [True]
    assert (seen["provider"], seen["parent_transport"], seen["atomic_write"],
            seen["scrub_environment"], seen["service_name"]) == (
                "claude", False, "tx", ("CLAIM",), "memexon")


def test_run_recorded_service_reports_a_refusal_and_never_serves(
        monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]) -> None:
    from pyidentity import BindingRefused

    def refuse(*args: Any, **kwargs: Any) -> int:
        raise BindingRefused("no_launcher_recorded_identity")

    records: list[tuple[str, str, str]] = []
    monkeypatch.setattr(service_bootstrap, "serve_recorded_host", refuse)
    monkeypatch.setattr(service_bootstrap, "log",
                        lambda message, level, target: records.append((message, level, target)))
    monkeypatch.setattr(service_bootstrap, "inspect_parent_chain", lambda: [])
    served: list[bool] = []
    status = service_bootstrap.run_recorded_service(
        "codex", service_name="conduxon", serve=lambda: served.append(True),
        source="conduxon/server.py:main")
    captured = capsys.readouterr()
    assert status == 1 and served == [] and captured.out == ""
    assert ("Server refused: no launcher-recorded identity appeared for this process before "
            "the retry window ended (BindingRefused). operation=bootstrap;") in captured.err
    assert "reason=no_launcher_recorded_identity;" in captured.err
    assert "source=conduxon/server.py:main." in captured.err
    assert [(level, target) for _, level, target in records] == [("error", "ident.binding")]


def test_a_failure_of_the_server_itself_propagates_and_is_not_called_a_refusal(
        monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]) -> None:
    monkeypatch.setattr(service_bootstrap, "serve_recorded_host",
                        lambda project, provider, **kwargs: kwargs["serve"]())

    def crash() -> None:
        raise RuntimeError("transport stopped")

    with pytest.raises(RuntimeError, match="transport stopped"):
        service_bootstrap.run_recorded_service("codex", service_name="x", serve=crash, source="s")
    assert capsys.readouterr().err == ""


# Refusal report

@pytest.fixture
def parent_chain(monkeypatch: pytest.MonkeyPatch) -> None:
    from types import SimpleNamespace

    monkeypatch.setattr(service_bootstrap, "inspect_parent_chain",
                        lambda: [SimpleNamespace(pid=11), SimpleNamespace(pid=7)])


def test_a_binding_refusal_reports_its_fixed_reason(parent_chain: None) -> None:
    from pyidentity import BindingRefused

    kind, detail = service_bootstrap.refusal_report(
        BindingRefused("no_launcher_recorded_identity"), operation="bootstrap",
        source="server.py:main", project="/p", provider="claude")
    assert kind == "BindingRefused"
    assert detail == (
        f" operation=bootstrap; project=/p; provider=claude; category=identity; "
        f"reason=no_launcher_recorded_identity; pid={os.getpid()}; "
        f"parent_chain={os.getpid()} -> 11 -> 7; "
        "expected=launcher_recorded_identity_bound_to_this_host_pid; "
        "actual_binding=none_resolved; source=server.py:main.")


def test_an_unvetted_error_contributes_its_type_name_and_never_its_text(parent_chain: None) -> None:
    secret = "postgresql://user:hunter2@db/prod"
    kind, detail = service_bootstrap.refusal_report(
        RuntimeError(secret), operation="control", source="cli.py:main", binding_id=5)
    assert kind == "RuntimeError" and secret not in detail and "hunter2" not in detail
    assert "category=unclassified; reason=RuntimeError;" in detail
    assert "project=n/a; provider=n/a;" in detail and "actual_binding=5;" in detail


def test_refusal_categories_follow_the_exception_type(parent_chain: None,
                                                     monkeypatch: pytest.MonkeyPatch) -> None:
    from pyprocess import ProcessInspectionError, ProcessNotRunning
    from pysecrets import BackendUnavailable

    def category(error: BaseException) -> str:
        detail = service_bootstrap.refusal_report(error, operation="bootstrap", source="s")[1]
        return detail.split("category=")[1].split(";")[0]

    assert category(ProcessNotRunning("gone")) == "identity"
    assert category(ProcessInspectionError("unreadable")) == "transport"
    assert category(TimeoutError()) == "timeout"
    monkeypatch.setattr(service_bootstrap, "get_env", lambda name: "configured")
    unavailable = BackendUnavailable("store down")
    unavailable.__cause__ = ConnectionRefusedError("no bus")
    detail = service_bootstrap.refusal_report(unavailable, operation="bootstrap", source="s")[1]
    assert "category=unavailable_dependency; reason=BackendUnavailable;" in detail
    assert ("Secret Service unavailable; session_bus_configured=True; "
            "cause_type=ConnectionRefusedError.") in detail


def test_an_unreadable_parent_chain_does_not_hide_the_refusal(
        monkeypatch: pytest.MonkeyPatch) -> None:
    def unreadable() -> list[Any]:
        raise PermissionError("denied")

    monkeypatch.setattr(service_bootstrap, "inspect_parent_chain", unreadable)
    detail = service_bootstrap.refusal_report(TimeoutError(), operation="watch", source="s")[1]
    assert f"parent_chain={os.getpid()} -> unavailable (PermissionError);" in detail


def test_a_closure_failure_after_serving_is_deferred(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(service_bootstrap, "bootstrap_parent_host",
                        lambda *a, **k: {"binding_id": 4})

    def broken(*a: Any, **k: Any) -> bool:
        raise ConnectionError("db down")

    monkeypatch.setattr(service_bootstrap, "close_binding_if_host_dead", broken)
    assert service_bootstrap.serve_recorded_host("/p", "codex", serve=lambda: None,
                                                 atomic_write=object()) == 4
