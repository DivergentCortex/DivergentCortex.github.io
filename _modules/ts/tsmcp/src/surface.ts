import { log } from "../../tslogger/dist/index.js";
import { getRawEnv } from "../../tsconfig/dist/index.js";
import type { JsonSchema, Operation, Registry } from "./registry.js";

export type Surface = "legacy" | "families";
export class ToolDef {
  constructor(readonly name: string, readonly description: string, readonly inputSchema: JsonSchema) {
    Object.freeze(this);
  }
}
export function resolveSurface(envVar: string, environ?: Readonly<Record<string, string | undefined>>): Surface {
  const raw = (environ === undefined ? getRawEnv(envVar) : environ[envVar]) ?? "";
  const value = raw.trim().toLowerCase();
  if (value === "" || value === "legacy") return "legacy";
  if (value === "families") return "families";
  log(`${envVar}=${JSON.stringify(raw)} is not a supported surface; using legacy.`, "warning");
  return "legacy";
}
export function legacyTools(reg: Registry, visible: (op: Operation) => boolean): ToolDef[] {
  return reg.families().flatMap(family => reg.ops(family)
    .filter(visible).map(op => new ToolDef(op.name, op.doc, structuredClone(op.inputSchema))));
}
export function familyTools(
  reg: Registry, familyLines: Readonly<Record<string, string>>,
  visible: (op: Operation) => boolean, describeFamily: string | null,
): ToolDef[] {
  const tools: ToolDef[] = [];
  for (const family of reg.families()) {
    const ops = reg.ops(family).filter(visible);
    if (!ops.length) continue;
    if (!Object.hasOwn(familyLines, family)) throw new Error(`Missing family description: ${family}`);
    const lines = [familyLines[family]];
    for (const op of ops) {
      const params = op.params.map(p => p.name + (p.required ? "" : "?")).join(", ");
      lines.push(`${op.operation}(${params}): ${[op.summary, op.essentials].filter(Boolean).join(" ")}`);
    }
    const operations = ops.map(op => op.operation);
    if (family === describeFamily) {
      operations.push("describe");
      lines.push("describe(operation): Full documentation and parameters for a visible operation.");
    }
    tools.push(new ToolDef(family, lines.join("\n"), {
      type: "object", properties: {
        operation: { type: "string", enum: operations }, args: { type: "object" },
      }, required: ["operation"], additionalProperties: false,
    }));
  }
  return tools;
}
export function toolRef(reg: Registry, name: string, surface: Surface): string {
  const op = reg.get(name);
  if (!op) throw new Error(`Unknown tool ${JSON.stringify(name)}; use a registered tool name.`);
  return surface === "legacy" ? name : `${op.family} operation=${op.operation}`;
}
