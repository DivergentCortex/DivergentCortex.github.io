import { log } from "../../tslogger/dist/index.js";
import { getRawEnv } from "../../tsconfig/dist/index.js";
export class ToolDef {
    name;
    description;
    inputSchema;
    constructor(name, description, inputSchema) {
        this.name = name;
        this.description = description;
        this.inputSchema = inputSchema;
        Object.freeze(this);
    }
}
export function resolveSurface(envVar, environ) {
    const raw = (environ === undefined ? getRawEnv(envVar) : environ[envVar]) ?? "";
    const value = raw.trim().toLowerCase();
    if (value === "" || value === "legacy")
        return "legacy";
    if (value === "families")
        return "families";
    log(`${envVar}=${JSON.stringify(raw)} is not a supported surface; using legacy.`, "warning");
    return "legacy";
}
export function legacyTools(reg, visible) {
    return reg.families().flatMap(family => reg.ops(family)
        .filter(visible).map(op => new ToolDef(op.name, op.doc, structuredClone(op.inputSchema))));
}
export function familyTools(reg, familyLines, visible, describeFamily) {
    const tools = [];
    for (const family of reg.families()) {
        const ops = reg.ops(family).filter(visible);
        if (!ops.length)
            continue;
        if (!Object.hasOwn(familyLines, family))
            throw new Error(`Missing family description: ${family}`);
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
export function toolRef(reg, name, surface) {
    const op = reg.get(name);
    if (!op)
        throw new Error(`Unknown tool ${JSON.stringify(name)}; use a registered tool name.`);
    return surface === "legacy" ? name : `${op.family} operation=${op.operation}`;
}
