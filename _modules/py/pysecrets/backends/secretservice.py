"""secretservice.py - Secret Service / gnome-keyring backend.

DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.

The only backend in v1. Pinned directly to secretstorage (3.5.0, verified
installed), not the higher-level keyring package: keyring auto-selects
backends and can silently fall through to a plaintext-file backend on some
configurations, which is exactly the failure this module exists to prevent.

R2 mitigation (locked collection must raise, never hang): this file never
calls Collection.unlock() or Item.unlock() anywhere. org.freedesktop.Secret.
Service.Unlock() has no no-prompt flag; that mechanism does not exist. It
returns (unlocked_paths, prompt_path); if prompt_path is non-null, driving
the Prompt interface and waiting on its Completed signal is the hang.
Verified against the installed secretstorage 3.5.0 source: get_secret(),
set_secret(), and create_item() all call ensure_not_locked() first, which
only reads the Locked property and raises LockedException immediately, no
prompt involved. Only unlock() calls the function that can invoke a prompt.
Never calling unlock() makes the hang path structurally absent here, not
merely avoided by a flag.

Never logs. Never prints. Raises, and lets credentials.py handle audit.
"""
from __future__ import annotations

import os
import stat
import threading

from secretstorage import dbus_init, get_default_collection
from secretstorage.exceptions import (
    LockedException,
    PromptDismissedException,
    SecretStorageException,
)
from secretstorage.item import Item

from ..errors import BackendUnavailable, CollectionLocked, CredentialNotFound

__all__ = ["APPLICATION", "SecretServiceBackend"]

APPLICATION = "cortex-fleet"

_CONSTRUCTION_LOCK = threading.Lock()


def default_session_bus_address() -> str | None:
    """Return the per-user session bus address when the environment does not name one.

    Clients spawned outside a login session (Desktop app workers, cron, systemd
    units) often lack DBUS_SESSION_BUS_ADDRESS and XDG_RUNTIME_DIR. The standard
    per-user session bus socket is still present, so derive it from the user id.
    """
    if (os.environ.get("DBUS_SESSION_BUS_ADDRESS") or "").strip():
        return None
    runtime_dir = (os.environ.get("XDG_RUNTIME_DIR") or "").strip()
    if not runtime_dir:
        try:
            runtime_dir = f"/run/user/{os.getuid()}"
        except AttributeError:
            return None
    bus_path = os.path.join(runtime_dir, "bus")
    try:
        if not stat.S_ISSOCK(os.stat(bus_path).st_mode):
            return None
    except OSError:
        return None
    return f"unix:path={bus_path}"


class SecretServiceBackend:
    """Talks to org.freedesktop.secrets via secretstorage."""

    name = "secretservice"

    def __init__(self) -> None:
        # One blocking D-Bus connection serves the whole process, and it is not
        # thread-safe: two threads talking on it at once can each consume the
        # other's reply and wait forever (psycopg_pool workers creating connections
        # concurrently did exactly that). Every D-Bus call below runs under this lock.
        self._lock = threading.Lock()
        with _CONSTRUCTION_LOCK:
            previous_bus = os.environ.get("DBUS_SESSION_BUS_ADDRESS")
            applied_bus = default_session_bus_address()
            if applied_bus is not None:
                os.environ["DBUS_SESSION_BUS_ADDRESS"] = applied_bus
            try:
                self._connection = dbus_init()
            except (SecretStorageException, OSError) as exc:
                raise BackendUnavailable(
                    "Attempted to open a D-Bus session connection for the Secret "
                    f"Service. Blocked by: {exc}. Confirm the session bus is "
                    "reachable and gnome-keyring-daemon (or another Secret "
                    "Service provider) is running."
                ) from exc
            finally:
                if applied_bus is not None:
                    if previous_bus is None:
                        os.environ.pop("DBUS_SESSION_BUS_ADDRESS", None)
                    else:
                        os.environ["DBUS_SESSION_BUS_ADDRESS"] = previous_bus
        try:
            self._collection = get_default_collection(self._connection)
        except SecretStorageException as exc:
            raise BackendUnavailable(
                "Attempted to open the default Secret Service collection. "
                f"Blocked by: {exc}. Confirm a default collection exists "
                "and the Secret Service daemon owns org.freedesktop.secrets."
            ) from exc

    def available(self) -> bool:
        with self._lock:
            try:
                self._collection.is_locked()
                return True
            except Exception:  # noqa: BLE001 - a pure health probe, never raises
                return False

    def _raise_if_locked(self) -> None:
        try:
            with self._lock:
                locked = self._collection.is_locked()
        except SecretStorageException as exc:
            raise BackendUnavailable(
                "Attempted to read the collection's Locked property. "
                f"Blocked by: {exc}. The Secret Service may have gone away."
            ) from exc
        if locked:
            raise CollectionLocked(
                "Attempted a credential operation against a locked "
                "collection. Blocked by: the collection is locked and this "
                "backend never drives an unlock prompt. Unlock the "
                "collection interactively (e.g. log in graphically) and "
                "retry."
            )

    def _find_item(self, name: str) -> Item | None:
        try:
            with self._lock:
                items = list(self._collection.search_items(
                    {"application": APPLICATION, "name": name}
                ))
        except LockedException as exc:
            raise CollectionLocked(
                f"Attempted to search for credential '{name}'. Blocked by: "
                "the collection is locked. Unlock it interactively and "
                "retry."
            ) from exc
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to search for credential '{name}'. Blocked by: "
                f"{exc}."
            ) from exc
        return items[0] if items else None

    def get(self, name: str) -> bytes:
        self._raise_if_locked()
        item = self._find_item(name)
        if item is None:
            raise CredentialNotFound(
                f"Attempted to read credential '{name}'. Blocked by: no "
                "item exists under that name. Store it first with "
                "set_secret()."
            )
        try:
            with self._lock:
                return item.get_secret()
        except LockedException as exc:
            raise CollectionLocked(
                f"Attempted to read credential '{name}'. Blocked by: the "
                "collection locked between the search and the read. Unlock "
                "it interactively and retry."
            ) from exc
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to read credential '{name}'. Blocked by: {exc}."
            ) from exc

    def set(self, name: str, value: bytes, metadata: dict) -> None:
        self._raise_if_locked()
        attributes = {**metadata, "application": APPLICATION, "name": name}
        try:
            with self._lock:
                self._collection.create_item(
                    label=f"cortex-fleet:{name}",
                    attributes=attributes,
                    secret=value,
                    replace=True,
                )
        except (LockedException, PromptDismissedException) as exc:
            raise CollectionLocked(
                f"Attempted to store credential '{name}'. Blocked by: the "
                "collection is locked or an unlock prompt was dismissed. "
                "Unlock it interactively and retry."
            ) from exc
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to store credential '{name}'. Blocked by: {exc}."
            ) from exc

    def attributes(self, name: str) -> dict[str, str] | None:
        """Every attribute stored on the item under name, or None when there is none.

        Read-only: it searches and reads attributes exactly as list() does and never
        reads the secret.
        """
        item = self._find_item(name)
        if item is None:
            return None
        try:
            with self._lock:
                return dict(item.get_attributes())
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to read the attributes of credential '{name}'. Blocked by: {exc}."
            ) from exc

    def list(self) -> list[dict]:
        try:
            with self._lock:
                items = list(self._collection.search_items({"application": APPLICATION}))
                entries = []
                for item in items:
                    attrs = item.get_attributes()
                    entries.append({
                        "name": attrs.get("name", ""),
                        "rotated": attrs.get("rotated"),
                    })
            return entries
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to list stored credentials. Blocked by: {exc}."
            ) from exc

    def remove(self, name: str) -> None:
        self._raise_if_locked()
        item = self._find_item(name)
        if item is None:
            raise CredentialNotFound(
                f"Attempted to remove credential '{name}'. Blocked by: no "
                "item exists under that name."
            )
        try:
            with self._lock:
                item.delete()
        except (LockedException, PromptDismissedException) as exc:
            raise CollectionLocked(
                f"Attempted to remove credential '{name}'. Blocked by: the "
                "collection is locked or an unlock prompt was dismissed. "
                "Unlock it interactively and retry."
            ) from exc
        except SecretStorageException as exc:
            raise BackendUnavailable(
                f"Attempted to remove credential '{name}'. Blocked by: {exc}."
            ) from exc
