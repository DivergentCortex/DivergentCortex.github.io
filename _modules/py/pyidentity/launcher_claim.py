"""Process and launcher claim utility.

CONTRACT, deliberately limited: these functions report what a process environment
claims. They are never authentication. A verified MCP connection takes its identity
from the recorded process binding (auto_register, verify_process_binding) and nothing
here may replace, select or override it. They exist so existing legacy consumers keep
working until their own retirement; no new caller should treat their result as
identity, and nothing here guesses or falls back. The boundary is enforced in code:
tests/test_launcher_claim_boundary.py fails if any other pyidentity module imports
this module, names these functions or reads the launcher variable.

The /proc read uses the canonical
pyprocess.read_process_environ; this module keeps the legacy contract on top of it:
values are stripped, and an unreadable or absent process yields an empty mapping.
"""
from __future__ import annotations

import os

from pyconfig import get_env
from pyprocess import read_process_environ

LAUNCHER_AGENT_VARIABLE = "SYNAPSE_AGENT_ID"
# Every variable through which a launcher or client environment can claim something about
# the seat. A service removes them before it adopts its recorded binding
# (serve_recorded_host scrub_environment); nothing reads them as identity.
IDENTITY_CLAIM_VARIABLES: tuple[str, ...] = (
    LAUNCHER_AGENT_VARIABLE, "SYNAPSE_LAUNCH_TOKEN", "SYNAPSE_ROLE", "SYNAPSE_PERSONA",
    "SYNAPSE_DISPLAY_NAME", "SYNAPSE_MODEL_PROVIDER", "SYNAPSE_PROJECT_PATH",
    "SYNAPSE_TMUX_SESSION",
)


def read_proc_environ(pid: int) -> dict[str, str]:
    """The environment /proc reports for pid, values stripped; {} when unreadable.

    The result can hold credentials: never log, serialize or forward it.
    """
    try:
        environ = read_process_environ(pid)
    except OSError:
        return {}  # /proc absent or unreadable: the legacy contract reports nothing
    return {key: value.strip() for key, value in environ.items()}


def _clean(value: str | None) -> str | None:
    if not value or not value.strip():
        return None
    cleaned = value.strip()
    if "${" in cleaned:
        return None
    return cleaned


def launcher_agent_id() -> str | None:
    """The SYNAPSE_AGENT_ID the launcher set, from this process or else its parent.

    A claim, never authentication. Codex does not pass its environment to MCP stdio
    children, so the parent's /proc environ is the second place this claim is read.
    Unexpanded placeholders and blanks count as absent.
    """
    direct = _clean(get_env(LAUNCHER_AGENT_VARIABLE))
    if direct:
        return direct
    parent = read_proc_environ(os.getppid())
    if LAUNCHER_AGENT_VARIABLE in parent:
        return _clean(parent[LAUNCHER_AGENT_VARIABLE])
    return None
