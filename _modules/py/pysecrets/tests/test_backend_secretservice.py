"""test_backend_secretservice.py - SecretServiceBackend against a mocked
secretstorage layer.

Mocked, not live: touching the real gnome-keyring collection on this host
would affect other running processes that share it. secretstorage's
dbus_init and get_default_collection are patched at the point of use inside
pysecrets.backends.secretservice, so no D-Bus connection is ever opened.

The locked-collection test proves the R2 mitigation structurally: the fake
Collection's unlock() raises AssertionError if called at all, and the whole
test completes in well under a second, proving no Prompt-driven wait ever
happens.
"""
from __future__ import annotations

import os
import socket
import stat
import threading
import time
from unittest.mock import patch

from secretstorage.exceptions import SecretServiceNotAvailableException

from pypaths import add_module_path

add_module_path()
from pysecrets.backends.secretservice import (
    SecretServiceBackend,
    default_session_bus_address,
)
from pysecrets.errors import BackendUnavailable, CollectionLocked, CredentialNotFound

_PATCH_TARGET = "pysecrets.backends.secretservice"


class _FakeItem:
    def __init__(self, name: str, secret: bytes, attributes: dict | None = None) -> None:
        self._attributes = attributes or {"application": "cortex-fleet", "name": name}
        self._secret = secret
        self.item_path = f"/fake/item/{id(self)}"
        self.deleted = False

    def get_attributes(self) -> dict:
        return self._attributes

    def get_secret(self) -> bytes:
        return self._secret

    def delete(self) -> None:
        self.deleted = True


class _FakeCollection:
    def __init__(self, locked: bool = False) -> None:
        self._locked = locked
        self._items: list[_FakeItem] = []
        self.unlock_called = False

    def is_locked(self) -> bool:
        return self._locked

    def unlock(self, timeout: float | None = None) -> bool:
        self.unlock_called = True
        raise AssertionError("Collection.unlock() must never be called")

    def search_items(self, attributes: dict):
        live = [i for i in self._items if not i.deleted]
        name = attributes.get("name")
        if name is None:
            return iter(live)
        return iter(i for i in live if i.get_attributes().get("name") == name)

    def create_item(self, label, attributes, secret, replace=True, content_type="text/plain"):
        item = _FakeItem(attributes.get("name"), secret)
        self._items.append(item)
        return item


def _patched(collection):
    return patch.multiple(
        _PATCH_TARGET,
        dbus_init=lambda: object(),
        get_default_collection=lambda _conn: collection,
    )


def test_construction_raises_backend_unavailable_when_dbus_unreachable() -> None:
    with patch(f"{_PATCH_TARGET}.dbus_init", side_effect=SecretServiceNotAvailableException("no bus")):
        try:
            SecretServiceBackend()
            raised = False
        except BackendUnavailable:
            raised = True
    assert raised


def test_construction_translates_oserror_from_dbus_init_to_backend_unavailable() -> None:
    with patch(f"{_PATCH_TARGET}.dbus_init", side_effect=PermissionError("socket denied")):
        try:
            SecretServiceBackend()
            raised = False
        except BackendUnavailable:
            raised = True
    assert raised


def test_backend_construction_serializes_the_environment_window(monkeypatch, tmp_path) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.setenv("XDG_RUNTIME_DIR", str(tmp_path))
    bus = tmp_path / "bus"
    server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
    server.bind(str(bus))
    server.close()
    collection = _FakeCollection()
    guard = threading.Lock()
    state = {"inside": 0, "overlapped": False, "addresses": []}
    barrier = threading.Barrier(2)
    errors: list[BaseException] = []

    def fake_dbus_init():
        with guard:
            state["inside"] += 1
            if state["inside"] > 1:
                state["overlapped"] = True
            state["addresses"].append(os.environ.get("DBUS_SESSION_BUS_ADDRESS"))
        time.sleep(0.05)
        with guard:
            state["inside"] -= 1
        return object()

    def construct() -> None:
        barrier.wait()
        try:
            SecretServiceBackend()
        except BaseException as exc:  # noqa: BLE001 - assertion evidence
            errors.append(exc)

    with patch.multiple(
        _PATCH_TARGET,
        dbus_init=fake_dbus_init,
        get_default_collection=lambda _conn: collection,
    ):
        workers = [threading.Thread(target=construct) for _ in range(2)]
        for worker in workers:
            worker.start()
        for worker in workers:
            worker.join(timeout=5)
    assert all(not worker.is_alive() for worker in workers)
    assert not errors
    assert state["overlapped"] is False
    assert state["addresses"] == [f"unix:path={bus}", f"unix:path={bus}"]
    assert "DBUS_SESSION_BUS_ADDRESS" not in os.environ


def test_default_session_bus_address_prefers_the_environment(monkeypatch) -> None:
    monkeypatch.setenv("DBUS_SESSION_BUS_ADDRESS", "unix:path=/custom/bus")
    assert default_session_bus_address() is None


def test_default_session_bus_address_uses_the_runtime_dir_socket(monkeypatch, tmp_path) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.setenv("XDG_RUNTIME_DIR", str(tmp_path))
    bus = tmp_path / "bus"
    server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
    server.bind(str(bus))
    server.close()
    assert default_session_bus_address() == f"unix:path={bus}"


def test_default_session_bus_address_derives_the_uid_when_runtime_dir_is_unset(monkeypatch) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.delenv("XDG_RUNTIME_DIR", raising=False)
    fake_socket = type("SocketStat", (), {"st_mode": stat.S_IFSOCK})()
    with (patch("pysecrets.backends.secretservice.os.getuid", return_value=2468),
          patch("pysecrets.backends.secretservice.os.stat", return_value=fake_socket)):
        assert default_session_bus_address() == "unix:path=/run/user/2468/bus"


def test_default_session_bus_address_is_none_without_a_bus_socket(monkeypatch, tmp_path) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.setenv("XDG_RUNTIME_DIR", str(tmp_path))
    assert default_session_bus_address() is None


def test_backend_supplies_the_default_bus_during_dbus_init_and_restores_env(
    monkeypatch, tmp_path
) -> None:
    monkeypatch.delenv("DBUS_SESSION_BUS_ADDRESS", raising=False)
    monkeypatch.setenv("XDG_RUNTIME_DIR", str(tmp_path))
    bus = tmp_path / "bus"
    server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
    server.bind(str(bus))
    server.close()
    collection = _FakeCollection()
    seen: list[str | None] = []

    def fake_dbus_init():
        seen.append(os.environ.get("DBUS_SESSION_BUS_ADDRESS"))
        return object()

    with patch.multiple(
        _PATCH_TARGET,
        dbus_init=fake_dbus_init,
        get_default_collection=lambda _conn: collection,
    ):
        SecretServiceBackend()
    assert seen == [f"unix:path={bus}"]
    assert "DBUS_SESSION_BUS_ADDRESS" not in os.environ


def test_locked_collection_raises_without_calling_unlock_and_without_hanging() -> None:
    collection = _FakeCollection(locked=True)
    with _patched(collection):
        backend = SecretServiceBackend()
        start = time.monotonic()
        try:
            backend.get("github/pat")
            raised = False
        except CollectionLocked:
            raised = True
        elapsed = time.monotonic() - start
    assert raised
    assert elapsed < 1.0, "locked-collection path must never block on a prompt"
    assert collection.unlock_called is False


def test_locked_collection_raises_on_set_without_calling_unlock() -> None:
    collection = _FakeCollection(locked=True)
    with _patched(collection):
        backend = SecretServiceBackend()
        try:
            backend.set("github/pat", b"value", {})
            raised = False
        except CollectionLocked:
            raised = True
    assert raised
    assert collection.unlock_called is False


def test_set_then_get_round_trip_against_fake_collection() -> None:
    collection = _FakeCollection(locked=False)
    with _patched(collection):
        backend = SecretServiceBackend()
        backend.set("github/pat", b"fake-token-value", {"rotated": "2026-08-17"})
        assert backend.get("github/pat") == b"fake-token-value"


def test_metadata_cannot_override_backend_identity() -> None:
    collection = _FakeCollection()
    with _patched(collection):
        backend = SecretServiceBackend()
        with patch.object(collection, "create_item", wraps=collection.create_item) as create:
            backend.set("test/purpose", b"synthetic", {"name": "other/purpose", "application": "other"})
    attributes = create.call_args.kwargs["attributes"]
    assert attributes["name"] == "test/purpose"
    assert attributes["application"] == "cortex-fleet"


def test_list_translates_attribute_read_failure() -> None:
    collection = _FakeCollection()
    item = _FakeItem("test/purpose", b"synthetic")
    collection._items.append(item)
    with _patched(collection):
        backend = SecretServiceBackend()
        with patch.object(item, "get_attributes", side_effect=SecretServiceNotAvailableException("offline")):
            try:
                backend.list()
            except BackendUnavailable:
                return
    raise AssertionError("Attribute failure must use the canonical backend error.")


def test_get_missing_credential_raises_credential_not_found() -> None:
    collection = _FakeCollection(locked=False)
    with _patched(collection):
        backend = SecretServiceBackend()
        try:
            backend.get("github/does-not-exist")
            raised = False
        except CredentialNotFound:
            raised = True
    assert raised


def test_list_returns_metadata_only_never_a_value() -> None:
    collection = _FakeCollection(locked=False)
    with _patched(collection):
        backend = SecretServiceBackend()
        backend.set("github/pat", b"fake-token-value", {"rotated": "2026-08-17"})
        entries = backend.list()
    assert entries == [{"name": "github/pat", "rotated": None}]


class _ReplacingCollection(_FakeCollection):
    """Models create_item(replace=True) as the Secret Service does: it replaces only an
    item whose attributes all equal the new item's; any other item stays beside it."""

    def create_item(self, label, attributes, secret, replace=True, content_type="text/plain"):
        if replace:
            for item in self._items:
                if item.get_attributes() == attributes:
                    item.delete()
        item = _FakeItem(attributes["name"], secret, dict(attributes))
        self._items.append(item)
        return item


def _live_items(collection: _FakeCollection) -> list[_FakeItem]:
    return [item for item in collection._items if not item.deleted]


def test_set_never_deletes_an_item_even_when_it_leaves_a_second_one() -> None:
    collection = _ReplacingCollection()
    stale_attributes = {"application": "cortex-fleet", "name": "test/purpose", "test_schema": "test_x"}
    stale = _FakeItem("test/purpose", b"old", stale_attributes)
    collection._items.append(stale)
    with _patched(collection):
        backend = SecretServiceBackend()
        backend.set("test/purpose", b"new", {})
    assert not stale.deleted
    assert len(_live_items(collection)) == 2


def test_attributes_reads_every_attribute_and_nothing_else() -> None:
    collection = _ReplacingCollection()
    stored = {"application": "cortex-fleet", "name": "test/purpose", "rotated": "2026-11-16", "test_schema": "x"}
    item = _FakeItem("test/purpose", b"synthetic", stored)
    collection._items.append(item)
    with _patched(collection):
        backend = SecretServiceBackend()
        with patch.object(item, "get_secret", side_effect=AssertionError("the secret must not be read")):
            assert backend.attributes("test/purpose") == stored
            assert backend.attributes("test/absent") is None
    assert not item.deleted


def test_attribute_read_failure_is_a_backend_unavailable_error() -> None:
    collection = _ReplacingCollection()
    item = _FakeItem("test/purpose", b"synthetic")
    collection._items.append(item)
    with _patched(collection):
        backend = SecretServiceBackend()
        with patch.object(item, "get_attributes", side_effect=SecretServiceNotAvailableException("offline")):
            try:
                backend.attributes("test/purpose")
            except BackendUnavailable:
                return
    raise AssertionError("An attribute read failure must use the canonical backend error.")


def test_set_twice_with_the_same_attributes_leaves_exactly_one_item() -> None:
    collection = _ReplacingCollection()
    with _patched(collection):
        backend = SecretServiceBackend()
        backend.set("test/purpose", b"first", {"rotated": "2026-11-16"})
        backend.set("test/purpose", b"second", {"rotated": "2026-11-16"})
        assert backend.get("test/purpose") == b"second"
    assert len(_live_items(collection)) == 1


class _OverlapDetectingCollection(_FakeCollection):
    """Records whether two threads were ever inside the shared connection at once.

    A real blocking D-Bus connection is not thread-safe; two threads on it can each
    consume the other's reply and wait forever, which is how concurrent psycopg_pool
    workers hang. The backend must serialize every call.
    """

    def __init__(self) -> None:
        super().__init__(locked=False)
        self._guard = threading.Lock()
        self._inside = 0
        self.overlapped = False

    def _enter(self) -> None:
        with self._guard:
            self._inside += 1
            if self._inside > 1:
                self.overlapped = True
        time.sleep(0.01)
        with self._guard:
            self._inside -= 1

    def is_locked(self) -> bool:
        self._enter()
        return False

    def search_items(self, attributes: dict):
        self._enter()
        return super().search_items(attributes)


def test_concurrent_calls_never_share_the_connection_at_once() -> None:
    collection = _OverlapDetectingCollection()
    collection._items.append(_FakeItem("test/purpose", b"synthetic"))
    with _patched(collection):
        backend = SecretServiceBackend()
        workers = [threading.Thread(target=backend.get, args=("test/purpose",))
                   for _ in range(4)]
        workers += [threading.Thread(target=backend.list) for _ in range(4)]
        for worker in workers:
            worker.start()
        for worker in workers:
            worker.join(timeout=5)
    assert all(not worker.is_alive() for worker in workers)
    assert collection.overlapped is False


def test_simultaneous_get_secret_lookups_all_hit_within_bound() -> None:
    """The live failure shape: many threads resolve one stored name at the
    same instant through get_secret() on one process-wide backend. A barrier releases
    them together; every lookup must hit, none may overlap on the connection, and the
    whole burst must finish well inside the pool's 10-second wait. Lookup only: the
    value is never revealed."""
    from pysecrets import credentials

    threads = 16
    collection = _OverlapDetectingCollection()
    collection._items.append(_FakeItem("test/concurrent", b"synthetic"))
    barrier = threading.Barrier(threads)
    outcomes: list[str] = []
    record = threading.Lock()

    def lookup() -> None:
        barrier.wait()
        try:
            name = credentials.get_secret("test/concurrent").name
        except Exception as exc:  # noqa: BLE001 - the class name is the assertion evidence
            name = type(exc).__name__
        with record:
            outcomes.append(name)

    with _patched(collection):
        credentials._backend_instance = SecretServiceBackend()
        try:
            started = time.monotonic()
            workers = [threading.Thread(target=lookup) for _ in range(threads)]
            for worker in workers:
                worker.start()
            for worker in workers:
                worker.join(timeout=5)
            elapsed = time.monotonic() - started
        finally:
            credentials._backend_instance = None
    assert all(not worker.is_alive() for worker in workers)
    assert outcomes == ["test/concurrent"] * threads
    assert collection.overlapped is False
    assert elapsed < 5.0


if __name__ == "__main__":
    test_construction_raises_backend_unavailable_when_dbus_unreachable()
    test_locked_collection_raises_without_calling_unlock_and_without_hanging()
    test_locked_collection_raises_on_set_without_calling_unlock()
    test_set_then_get_round_trip_against_fake_collection()
    test_get_missing_credential_raises_credential_not_found()
    test_list_returns_metadata_only_never_a_value()
    print("test_backend_secretservice.py passed (6/6)")
