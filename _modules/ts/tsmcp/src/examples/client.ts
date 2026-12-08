import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { assertConsistent } from "../testing.js";
import { log } from "../../../tslogger/dist/index.js";
import { buildRegistry } from "./operations.js";
import { SERVER_FILE } from "./paths.js";

export async function probe(): Promise<void> {
  assertConsistent(buildRegistry(), ["demo_echo", "demo_store"]);
  for (const surface of ["legacy", "families"]) {
    const transport = new StdioClientTransport({
      command: process.execPath, args: [SERVER_FILE], env: { TSMCP_SURFACE: surface }, stderr: "inherit",
    });
    const client = new Client({ name: "tsmcp-probe", version: "1" }, { capabilities: {} });
    try {
      await client.connect(transport);
      const listing = await client.listTools();
      assert.equal(listing.nextCursor, undefined);
      const names = listing.tools.map(tool => tool.name);
      assert.deepEqual(names, surface === "legacy" ? ["demo_echo", "demo_store"] : ["demo_read", "demo_write"]);
      log(`surface=${surface} tools=${JSON.stringify(names)}`, "success");
      for (const [name, args] of [
        ["demo_echo", {}], ["demo_read", { operation: "echo" }],
        ["demo_store", { text: "stored" }],
        ["demo_write", { operation: "store", args: { text: "stored" } }],
      ] as const) {
        const result = await client.callTool({ name, arguments: args });
        assert.ok(!result.isError);
        const content = result.content as { type: string; text?: string }[];
        assert.equal(content[0].type, "text");
        const value = JSON.parse(content[0].text!);
        assert.deepEqual(value, { text: name === "demo_echo" || name === "demo_read" ? "hello" : "stored" });
        log(`surface=${surface} call=${name} result=${JSON.stringify(value)}`, "success");
      }
      const described = await client.callTool({
        name: "demo_read", arguments: { operation: "describe", args: { operation: "store" } },
      });
      assert.ok(!described.isError);
      const content = described.content as { text: string }[];
      assert.equal(JSON.parse(content[0].text).name, "demo_store");
      for (const [name, args] of [
        ["demo_write", { operation: "echo" }],
        ["demo_read", { operation: "echo", args: { extra: 1 } }],
        ["demo_write", { operation: "store" }],
      ] as const) {
        const rejected = await client.callTool({ name, arguments: args });
        assert.equal(rejected.isError, true);
      }
    } finally {
      await client.close();
    }
  }
}
