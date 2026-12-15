"""Process-wide identity host configuration, set once at service startup.

A host calls init_identity() once, beside init_log(), with the stored credential name of
its identity database and, when it has application policy to add, its effects object.
Every pyidentity operation then runs without the caller passing a database, effects or
host values: the module opens its identity host on first use and reads its settings
itself. An explicit conn or atomic_write still composes an operation into the caller's
own transaction.

The host is optional. The lifecycle operations (admission, verification, detach,
reclamation, dead-host closure, release, shutdown, abandon, first-tool recording, the
presence record that rides them) run against the identity database alone. Only the
operations that carry host policy need its effects: reserve_agent_instance
(ensure_project), registration and activation (RegistrationEffects) and the control
verbs that enroll, record a provider session or associate a launch (ControlHost). Those
raise IdentityHostRequired when init_identity() was given no host.
"""
from __future__ import annotations

import os
from collections.abc import Callable, Iterable, Mapping
from contextlib import AbstractContextManager
from dataclasses import dataclass, field
from threading import RLock
from typing import Any

from pyconfig import get_env
from pylogger import init_log, log
from pypaths import join_path, normalize_path, resolve_path

# Every target this module declares. A host opens them into its identity log once.
IDENTITY_LOG_TARGETS: tuple[str, ...] = (
    "ident.binding", "ident.generation", "ident.seat", "ident.reservations",
    "ident.registration", "ident.activation", "ident.labels", "ident.control",
    "ident.lease", "ident.presence", "ident.reclamation",
)

# Targets whose records have a file of their own, beside the identity log: the log name
# plus this suffix. Every other target writes to the identity log itself.
_OWN_FILE_SUFFIX: dict[str, str] = {
    "ident.presence": ".presence",
    "ident.reclamation": ".reclamation",
}

_FALSE_VALUES = frozenset({"0", "false", "no"})

# Home-relative directories scanned for agent definition files (*.md); each filename stem is
# a canonical agent name. A new plugin is picked up by dropping it next to the others. The
# last three are project-local definitions (<project>/.claude/agents at one, two and three
# levels below ~/projects), real and in use, which a roster of "the agent definition files
# on disk" must include.
_ROSTER_LOCATIONS: tuple[str, ...] = (
    "projects/cortex-plugins/*/agents",
    ".claude/agents",
    "projects/*/.claude/agents",
    "projects/*/*/.claude/agents",
    "projects/*/*/*/.claude/agents",
)


class IdentityNotInitialized(ValueError):
    """An operation needed the host configuration before init_identity() ran.

    A ValueError, like the missing-connection refusal it extends, so existing
    callers that catch that refusal keep catching this one."""

    def __init__(self) -> None:
        super().__init__("pyidentity is not initialized; call init_identity() at service startup")


class IdentityHostRequired(IdentityNotInitialized):
    """An operation needed the host's effects, and init_identity() was given no host.

    The operations that run against the identity database alone never raise this."""

    def __init__(self) -> None:
        ValueError.__init__(
            self, "this identity operation needs host effects; init_identity() was configured "
            "without a host")


@dataclass
class _Config:
    secret_name: str
    host: Any
    active_ttl_seconds: int
    reserved_agents: Mapping[str, str]
    roster_globs: tuple[str, ...]
    lease_transport: Callable[[dict[str, Any], Mapping[str, str]], dict[str, Any]] | None
    caller_variable: str | None
    canonical_ids_variable: str | None
    notify_suppress_variables: tuple[str, ...]
    settings: Any
    release_version: str | None
    accepted_roles: frozenset[str]
    unassigned_role: str | None
    roster: frozenset[str] | None = field(default=None)


_LOCK = RLock()
_CONFIG: _Config | None = None


def default_roster_globs() -> tuple[str, ...]:
    """The agent-definition globs a roster is loaded from when the host names none.

    Home-anchored with expanduser (not $HOME: a process started by a desktop client may
    carry no HOME entry, and expanduser falls back to the password database).
    """
    home = normalize_path(os.path.expanduser("~"))
    return tuple(join_path(resolve_path(home, location), "*.md") for location in _ROSTER_LOCATIONS)


def init_identity(secret_name: str, *, host: Any = None, active_ttl_seconds: int,
                  reserved_agents: Mapping[str, str] | None = None,
                  roster_globs: Iterable[str] | None = None,
                  lease_transport: Callable[[dict[str, Any], Mapping[str, str]],
                                            dict[str, Any]] | None = None,
                  caller_variable: str | None = None,
                  canonical_ids_variable: str | None = None,
                  notify_suppress_variables: Iterable[str] = (),
                  settings: Any = None,
                  release_version: str | None = None,
                  accepted_roles: Iterable[str] = (),
                  unassigned_role: str | None = None) -> None:
    """Configure this process's identity host. Opens no connection.

    secret_name: the pysecrets name of the identity database credential.
    host: the host's effects object, or None for a consumer with no application policy to
        add (ReservationEffects.ensure_project, RegistrationEffects and ControlHost:
        runtime_markers, provider_session, after_bind). Without it, the operations that
        need those effects raise IdentityHostRequired; the rest run unchanged.
    reserved_agents: system agent ids the host owns, mapped to their display names;
        registration pins them to project /system, role system, no provider, and the
        presence record never announces them.
    roster_globs: agent-definition file globs for label resolution, loaded on first use;
        default_roster_globs() when None, so a consumer needs no roster configuration.
    lease_transport: the host's headless-launch transport.
    caller_variable: environment variable naming the caller, for seat-guard log labels.
    canonical_ids_variable: environment switch for roster canonicalization, read per call.
    notify_suppress_variables: environment variables whose presence marks a test run, beside
        PYTEST_CURRENT_TEST, and suppresses the presence notification (read per call).
    release_version: the release this process loaded at startup, read once by the service
        (pyversion) and never re-read. Each MCP process attachment records it, so the
        database says which release every running server is on.
    accepted_roles: the roles registration may store, the host's catalog role names. A
        registration naming any other role is refused (UnknownRegistrationRole), and none
        is ever substituted. Empty by default: a host that registers agents names them.
    unassigned_role: the explicit placeholder a new agent that names no role is stored with
        (never a catalog role, never builder); None refuses such a registration. A role
        declared later replaces it.
    A second call replaces the configuration (a test harness, a reload).
    """
    global _CONFIG
    config = _Config(
        secret_name=secret_name, host=host, active_ttl_seconds=int(active_ttl_seconds),
        reserved_agents=dict(reserved_agents or {}),
        roster_globs=tuple(default_roster_globs() if roster_globs is None else roster_globs),
        lease_transport=lease_transport, caller_variable=caller_variable,
        canonical_ids_variable=canonical_ids_variable,
        notify_suppress_variables=tuple(notify_suppress_variables), settings=settings,
        release_version=release_version, accepted_roles=frozenset(accepted_roles),
        unassigned_role=unassigned_role,
    )
    with _LOCK:
        replaced = _CONFIG is not None
        _CONFIG = config
    log(f"Identity host configured; replaced={replaced}; host={host is not None}; "
        f"reserved_agents={len(config.reserved_agents)}", "info", target="ident.binding")


def close_identity() -> None:
    """Forget the configuration; the shared identity host is closed by pypostgres.close_hosts()."""
    global _CONFIG
    with _LOCK:
        _CONFIG = None


def open_identity_logs(log_name: str, *, start: str, include_binding: bool = True) -> None:
    """Open this module's targets into the identity log named log_name (for example
    'connexon.identity'); a declared target never opened drops its records. Presence and
    reclamation records go to their own files, '<log_name>.presence' and
    '<log_name>.reclamation'; every other target writes to log_name. start is the host's
    __file__, whose project supplies the LOGS folder. include_binding=False when the host
    opens ident.binding itself."""
    for target in IDENTITY_LOG_TARGETS:
        if include_binding or target != "ident.binding":
            init_log(log_name + _OWN_FILE_SUFFIX.get(target, ""), target_name=target, start=start)


def _config() -> _Config:
    with _LOCK:
        if _CONFIG is None:
            raise IdentityNotInitialized()
        return _CONFIG


def is_initialized() -> bool:
    with _LOCK:
        return _CONFIG is not None


def identity_database() -> Any:
    """The configured identity host (pypostgres IdentityHost), opened on first use."""
    from pypostgres import get_identity_host

    config = _config()
    return get_identity_host(config.secret_name, settings=config.settings)


def identity_transaction() -> AbstractContextManager[Any]:
    """One identity transaction; pass its connection as conn= to compose operations
    with the host's own writes."""
    transaction: AbstractContextManager[Any] = identity_database().atomic_write()
    return transaction


def configured_atomic_write() -> Callable[[], AbstractContextManager[Any]]:
    """The atomic_write factory operations use when the caller supplies neither."""
    _config()
    return identity_transaction


def configured_connect_fn() -> Callable[[], Any]:
    """The listener connection factory of the configured identity host."""
    connect_fn: Callable[[], Any] = identity_database().connect_fn
    return connect_fn


def host_effects(effects: Any = None) -> Any:
    """The caller's effects when supplied, otherwise the configured host.

    Raises IdentityNotInitialized before init_identity() ran, and IdentityHostRequired when
    it ran with no host: an operation that asks for effects genuinely needs them."""
    if effects is not None:
        return effects
    host = _config().host
    if host is None:
        raise IdentityHostRequired()
    return host


def release_version() -> str | None:
    """The release this process loaded at startup; None when the service named none."""
    with _LOCK:
        return _CONFIG.release_version if _CONFIG is not None else None


def notify_suppress_variables() -> tuple[str, ...]:
    """Host-configured environment variables that mark a test run; empty when not initialized."""
    with _LOCK:
        return _CONFIG.notify_suppress_variables if _CONFIG is not None else ()


def active_ttl_seconds(value: int | None = None) -> int:
    return int(value) if value is not None else _config().active_ttl_seconds


def reserved_agents() -> Mapping[str, str]:
    """Reserved system agents (id -> display name); empty when not initialized."""
    with _LOCK:
        return _CONFIG.reserved_agents if _CONFIG is not None else {}


def accepted_roles(value: Iterable[str] | None = None) -> frozenset[str]:
    """The caller's accepted roles when supplied, otherwise the configured set.

    Raises IdentityNotInitialized before init_identity() ran."""
    if value is not None:
        return frozenset(value)
    return _config().accepted_roles


def unassigned_role() -> str | None:
    """The host's placeholder role for a new agent with no role; None when not configured."""
    with _LOCK:
        return _CONFIG.unassigned_role if _CONFIG is not None else None


def roster(value: frozenset[str] | None = None) -> frozenset[str]:
    """The caller's roster when supplied, otherwise the configured roster (loaded once)."""
    if value is not None:
        return value
    config = _config()
    if config.roster is None:
        from .labels import load_roster

        loaded = load_roster(config.roster_globs)
        with _LOCK:
            config.roster = loaded
    return config.roster if config.roster is not None else frozenset()


def lease_transport(value: Any = None) -> Any:
    if value is not None:
        return value
    transport = _config().lease_transport
    if transport is None:
        raise IdentityNotInitialized()
    return transport


def caller_label(value: str | None = None) -> str:
    """Display label for seat-guard logs and refusals only; never identity evidence."""
    if value is not None:
        return value
    with _LOCK:
        variable = _CONFIG.caller_variable if _CONFIG is not None else None
    label = get_env(variable) if variable else None
    return label or "launcher"


def canonical_ids(value: bool | None = None) -> bool:
    """The roster-canonicalization switch, read from the configured variable per call."""
    if value is not None:
        return value
    with _LOCK:
        variable = _CONFIG.canonical_ids_variable if _CONFIG is not None else None
    if not variable:
        return True
    return str(get_env(variable, "1")).lower() not in _FALSE_VALUES


def runtime_markers(running_version: str | None, diverged_count: int | None,
                    effects: Any) -> tuple[str | None, int]:
    """Registration's running_version and diverged_count: the caller's, else the host's."""
    if running_version is not None or diverged_count is not None:
        return running_version, int(diverged_count or 0)
    markers: tuple[str | None, int] = effects.runtime_markers()
    return markers
