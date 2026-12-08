import { z } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";
import { Registry, paramsFromZod } from "../registry.js";
import { log } from "../../../tslogger/dist/index.js";

export function buildRegistry(): Registry {
  const state = { text: "" };
  const reg = new Registry("demo_");
  const echo = z.object({ text: z.string().default("hello") });
  const store = z.object({ text: z.string() });
  reg.add({
    name: "demo_echo", family: "demo_read", operation: "echo",
    summary: "Return text", essentials: "Text is never persisted.",
    doc: "Return text. Text is never persisted. Store changes only this example process.",
    params: paramsFromZod(echo), schema: echo,
    inputSchema: zodToJsonSchema(echo, { $refStrategy: "none" }),
    invoke: args => ({ text: args.text }), meta: { subsystem: "demo_read" },
  });
  reg.add({
    name: "demo_store", family: "demo_write", operation: "store",
    summary: "Store text in memory", essentials: "Text is never persisted.",
    doc: "Store text in memory. Text is never persisted. Store changes only this example process.",
    params: paramsFromZod(store), schema: store,
    inputSchema: zodToJsonSchema(store, { $refStrategy: "none" }),
    invoke: args => {
      log("Storing example in-memory text.", "info");
      state.text = store.parse(args).text;
      log("Stored example in-memory text.", "success");
      return { ...state };
    }, meta: { subsystem: "demo_write" },
  });
  return reg;
}
