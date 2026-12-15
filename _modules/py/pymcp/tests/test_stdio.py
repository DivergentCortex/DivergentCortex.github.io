"""Real SDK client/server checks, not mocked transport."""
import asyncio
import json
import sys

import anyio
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from support import LoggedTest

# isort: split
from pylogger import init_log, log
from pymcp.examples.paths import EXAMPLE_ROOT, SERVER_FILE
from pypaths import join_path
from pyversion import get_version_string


class StdioTests(LoggedTest):
    def test_legacy_and_family_discovery_and_calls(self):
        init_log(join_path(self.temp.name, "stdio.log"), console=True)

        async def probe(surface):
            parameters = StdioServerParameters(
                command=sys.executable, args=[SERVER_FILE],
                env={"PYMCP_SURFACE": surface},
            )
            with anyio.fail_after(15):
                async with stdio_client(parameters) as (reader, writer):
                    async with ClientSession(reader, writer) as session:
                        initialized = await session.initialize()
                        self.assertEqual(initialized.serverInfo.name, "pymcp-example")
                        self.assertEqual(initialized.serverInfo.version, get_version_string(path=EXAMPLE_ROOT))
                        listing = await session.list_tools()
                        self.assertIsNone(listing.nextCursor)
                        expected = (["demo_echo", "demo_store"] if surface == "legacy" else
                                    ["demo_read", "demo_write"])
                        self.assertEqual([tool.name for tool in listing.tools], expected)
                        log(f"surface={surface} tools={[tool.name for tool in listing.tools]}", "success")
                        for name, args in (
                            ("demo_echo", {}), ("demo_read", {"operation": "echo"}),
                            ("demo_store", {"text": "stored"}),
                            ("demo_write", {"operation": "store", "args": {"text": "stored"}}),
                        ):
                            result = await session.call_tool(name, args)
                            self.assertFalse(result.isError, result.content)
                            log(f"surface={surface} call={name} result={result.content[0].text}", "success")
                            text = json.loads(result.content[0].text)
                            self.assertEqual(text, {"text": "hello" if "echo" in name or name == "demo_read"
                                                    else "stored"})
                        described = await session.call_tool("demo_read", {
                            "operation": "describe", "args": {"operation": "store"},
                        })
                        self.assertFalse(described.isError)
                        self.assertEqual(json.loads(described.content[0].text)["name"], "demo_store")
                        for name, args in (
                            ("demo_write", {"operation": "echo"}),
                            ("demo_read", {"operation": "echo", "args": {"extra": 1}}),
                            ("demo_write", {"operation": "store"}),
                        ):
                            result = await session.call_tool(name, args)
                            self.assertTrue(result.isError)
        for surface in ("legacy", "families"):
            with self.subTest(surface=surface):
                asyncio.run(probe(surface))
