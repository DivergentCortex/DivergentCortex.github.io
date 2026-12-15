"""Wire plain pymcp definitions and results into the installed MCP SDK."""
import asyncio

from mcp import types
from mcp.server.lowlevel import Server
from mcp.server.stdio import stdio_server
from pylogger import init_log, log
from pymcp import (
    Operation,
    Result,
    error,
    family_tools,
    legacy_tools,
    resolve_surface,
    run,
    translate,
)
from pymcp.examples.operations import build_registry
from pymcp.examples.paths import EXAMPLE_ROOT, LOG_FILE
from pyversion import get_version_string
from setproctitle import setproctitle


async def serve() -> None:
    init_log(LOG_FILE)
    reg = build_registry()
    surface = resolve_surface("PYMCP_SURFACE")
    version = get_version_string(path=EXAMPLE_ROOT)
    if version is None:
        raise RuntimeError("The MCP example requires a readable changelog version.")
    server = Server("pymcp-example", version=version)
    family_lines = {"demo_read": "Read-only example tools.", "demo_write": "In-memory write tools."}

    def visible(op: Operation) -> bool:
        return True

    @server.list_tools()
    async def list_tools() -> list[types.Tool]:
        definitions = (legacy_tools(reg, visible) if surface == "legacy" else
                       family_tools(reg, family_lines, visible, "demo_read"))
        log(f"Listed {surface} surface with {len(definitions)} tools.", "info")
        return [types.Tool(name=t.name, description=t.description, inputSchema=t.input_schema)
                for t in definitions]

    @server.call_tool()
    async def call_tool(name: str, arguments: dict) -> types.CallToolResult:
        log(f"Calling {name}; argument names={sorted(arguments)}.", "info")
        call = translate(reg, name, arguments, visible, "demo_read")
        if isinstance(call, Result):
            result = call
        else:
            op = reg.get(call.name)
            result = (await run(op, call.args) if op else
                      error(f"Unknown tool {call.name!r}; list tools and use a registered name."))
        log(f"Completed {name}; is_error={result.is_error}.",
            "error" if result.is_error else "success")
        return types.CallToolResult(
            content=[types.TextContent(type="text", text=result.text)],
            isError=result.is_error,
            **({"_meta": dict(result.meta)} if result.meta is not None else {}),
        )

    log(f"Starting stdio example; surface={surface}.", "info")
    async with stdio_server() as (reader, writer):
        await server.run(reader, writer, server.create_initialization_options())
    log("Stdio example stopped.", "info")


def main() -> None:
    setproctitle("modules-pymcp-example")
    asyncio.run(serve())
