"""D-Bus session-bus environment discovery for child processes."""

import os

from pyconfig import get_env

__all__ = ["SESSION_BUS_VARIABLE", "session_bus_environment"]

SESSION_BUS_VARIABLE = "DBUS_SESSION_BUS_ADDRESS"


def session_bus_environment() -> dict[str, str]:
    """Return the DBUS_SESSION_BUS_ADDRESS entry a child process should receive.

    The existing DBUS_SESSION_BUS_ADDRESS wins when set to non-blank text. Otherwise
    the address is unix:path=<runtime dir>/bus, where the runtime dir is
    XDG_RUNTIME_DIR when set to non-blank text and /run/user/<uid> when not. Reads go
    through pyconfig.get_env, so values are trimmed and blank counts as unset. The
    result is a one-entry mapping to merge into a child environment; nothing is
    written to this process's environment and nothing touches the disk or the bus.
    """
    address = get_env(SESSION_BUS_VARIABLE)
    if address is None:
        runtime_dir = get_env("XDG_RUNTIME_DIR", f"/run/user/{os.getuid()}")
        address = f"unix:path={runtime_dir}/bus"
    return {SESSION_BUS_VARIABLE: address}
