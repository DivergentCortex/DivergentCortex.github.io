import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { Result, error, familyTools, legacyTools, resolveSurface, run, translate } from "../index.js";
import { initLog, log } from "../../../tslogger/dist/index.js";
import { buildRegistry } from "./operations.js";
import { LOG_FILE } from "./paths.js";

export async function serve(): Promise<void> {
  process.title = "modules-tsmcp-example";
  initLog(LOG_FILE);
  const reg = buildRegistry();
  const surface = resolveSurface("TSMCP_SURFACE");
  const visible = () => true;
  const server = new Server({ name: "tsmcp-example", version: "1" }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const definitions = surface === "legacy" ? legacyTools(reg, visible) : familyTools(
      reg, { demo_read: "Read-only example tools.", demo_write: "In-memory write tools." }, visible, "demo_read",
    );
    log(`Listed ${surface} surface with ${definitions.length} tools.`, "info");
    return { tools: definitions.map(tool => ({
      name: tool.name, description: tool.description, inputSchema: tool.inputSchema,
    })) };
  });
  server.setRequestHandler(CallToolRequestSchema, async request => {
    const { name, arguments: args = {} } = request.params;
    log(`Calling ${name}; argument names=${JSON.stringify(Object.keys(args).sort())}.`, "info");
    const call = translate(reg, name, args, visible, "demo_read");
    let result: Result;
    if (call instanceof Result) result = call;
    else {
      const op = reg.get(call.name);
      result = op ? await run(op, call.args as Record<string, unknown>) :
        error(`Unknown tool ${JSON.stringify(call.name)}; list tools and use a registered name.`);
    }
    log(`Completed ${name}; is_error=${result.isError}.`, result.isError ? "error" : "success");
    return {
      content: [{ type: "text" as const, text: result.text }], isError: result.isError,
      ...(result.meta === null ? {} : { _meta: result.meta }),
    };
  });
  log(`Starting stdio example; surface=${surface}.`, "info");
  await server.connect(new StdioServerTransport());
}
