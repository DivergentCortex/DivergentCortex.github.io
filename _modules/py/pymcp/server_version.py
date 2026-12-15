"""Set the release an MCP server reports as serverInfo.version.

The MCP Python SDK reports its own package version unless the low-level server is given
one, and the attribute that holds the low-level server was renamed between SDK
generations: FastMCP keeps it as _mcp_server (SDK 1.x), MCPServer as _lowlevel_server
(SDK 2.x). A server that reaches for one name directly fails to start under the other.
This is the one place that knows both.
"""
from __future__ import annotations

from typing import Any

__all__ = ["set_server_version"]

_LOW_LEVEL_SERVER_ATTRIBUTES = ("_lowlevel_server", "_mcp_server")


def set_server_version(server: Any, version: str) -> bool:
    """Make server report version in MCP initialize. Returns False when it cannot.

    The wrapper generations keep the low-level server on a nested attribute. A
    low-level mcp.server.lowlevel.Server is itself the server: it carries the
    reported version directly and has no nested object to set. Never raises for
    an unfamiliar server object: reporting a version must not stop a server
    from starting. The caller logs a False result.
    """
    for name in _LOW_LEVEL_SERVER_ATTRIBUTES:
        low_level = getattr(server, name, None)
        if low_level is not None and hasattr(low_level, "version"):
            low_level.version = version
            return True
    if hasattr(server, "version") and hasattr(server, "run"):
        server.version = version
        return True
    return False
