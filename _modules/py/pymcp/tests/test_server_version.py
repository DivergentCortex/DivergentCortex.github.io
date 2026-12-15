"""set_server_version works across MCP SDK generations and never stops a server starting."""
from __future__ import annotations

from types import SimpleNamespace

from pymcp import set_server_version


def test_sdk_one_server_reports_the_version() -> None:
    server = SimpleNamespace(_mcp_server=SimpleNamespace(version=None))

    assert set_server_version(server, "2026.11.13.8256") is True
    assert server._mcp_server.version == "2026.11.13.8256"


def test_sdk_two_server_reports_the_version() -> None:
    server = SimpleNamespace(_lowlevel_server=SimpleNamespace(version=""))

    assert set_server_version(server, "2026.11.13.8256") is True
    assert server._lowlevel_server.version == "2026.11.13.8256"


def test_low_level_server_reports_the_version_directly() -> None:
    server = SimpleNamespace(version="")
    server.run = lambda *args, **kwargs: None

    assert set_server_version(server, "2026.11.13.8256") is True
    assert server.version == "2026.11.13.8256"


def test_unfamiliar_server_is_reported_not_raised() -> None:
    assert set_server_version(SimpleNamespace(), "2026.11.13.8256") is False
    assert set_server_version(SimpleNamespace(_mcp_server=None), "x") is False
    assert set_server_version(SimpleNamespace(_mcp_server=object()), "x") is False


def test_real_sdk_server_reports_the_version_in_initialize() -> None:
    try:
        from mcp.server import MCPServer
    except ImportError:
        from mcp.server.fastmcp import FastMCP as MCPServer
    server = MCPServer("fixture")

    assert set_server_version(server, "2026.11.13.8256") is True
    low_level = getattr(server, "_lowlevel_server", None) or server._mcp_server
    assert low_level.create_initialization_options().server_version == "2026.11.13.8256"
