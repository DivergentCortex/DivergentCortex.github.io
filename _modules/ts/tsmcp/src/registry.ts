import type { AnyZodObject } from "zod";
import { zodToJsonSchema } from "zod-to-json-schema";

export type JsonSchema = Record<string, unknown>;
export interface Param {
  readonly name: string;
  readonly required: boolean;
  readonly schema: JsonSchema;
}
export interface Operation {
  readonly name: string;
  readonly family: string;
  readonly operation: string;
  readonly summary: string;
  readonly essentials: string;
  readonly doc: string;
  readonly params: readonly Param[];
  readonly inputSchema: JsonSchema;
  readonly schema: AnyZodObject;
  readonly invoke: (args: Record<string, unknown>) => unknown | Promise<unknown>;
  readonly meta?: Readonly<Record<string, unknown>>;
}

export class Registry {
  private readonly entries = new Map<string, Operation>();
  constructor(readonly prefix = "") {}

  add(op: Operation): void {
    if (this.entries.has(op.name)) throw new Error(`Duplicate tool name: ${op.name}`);
    const expected = op.name.startsWith(this.prefix) ? op.name.slice(this.prefix.length) : op.name;
    if (!expected || op.operation !== expected) {
      throw new Error(`${op.name}: operation must be ${JSON.stringify(expected)}`);
    }
    if (!op.family || !op.name) throw new Error("Tool name and family must be nonempty.");
    if (op.operation === "describe") throw new Error("describe is reserved for family inspection.");
    if (op.name === op.family || this.families().includes(op.name) || this.entries.has(op.family)) {
      throw new Error(`Tool/family name collision: ${op.name} / ${op.family}`);
    }
    if ([...this.entries.values()].some(other => other.operation === op.operation)) {
      throw new Error(`Duplicate operation name: ${op.operation}`);
    }
    for (const [label, value, limit] of [
      ["summary", op.summary, 12], ["essentials", op.essentials, 25],
    ] as const) {
      if (value.includes("\n") || (value.trim() ? value.trim().split(/\s+/).length : 0) > limit) {
        throw new Error(`${op.name}: ${label} must be one line, at most ${limit} words.`);
      }
    }
    if (new Set(op.params.map(p => p.name)).size !== op.params.length) {
      throw new Error(`${op.name}: duplicate parameter names.`);
    }
    if (typeof op.invoke !== "function") throw new TypeError(`${op.name}: invoke must be callable.`);
    this.entries.set(op.name, op);
  }

  get(name: string): Operation | undefined { return this.entries.get(name); }
  getOp(family: string, operation: string): Operation | undefined {
    return this.ops(family).find(op => op.operation === operation);
  }
  families(): string[] { return [...new Set([...this.entries.values()].map(op => op.family))]; }
  ops(family: string): Operation[] {
    return [...this.entries.values()].filter(op => op.family === family);
  }
  problems(): string[] {
    const problems: string[] = [];
    for (const op of this.entries.values()) {
      const names = op.params.map(p => p.name).sort();
      const properties = Object.keys(op.inputSchema.properties ?? {}).sort();
      const required = [...(op.inputSchema.required as string[] | undefined ?? [])].sort();
      if (JSON.stringify(names) !== JSON.stringify(properties)) {
        problems.push(`${op.name}: params and schema properties differ`);
      }
      if (JSON.stringify(required) !== JSON.stringify(op.params.filter(p => p.required).map(p => p.name).sort())) {
        problems.push(`${op.name}: required params and schema differ`);
      }
      if (this.getOp(op.family, op.operation) !== op) problems.push(`${op.name}: family lookup differs`);
    }
    return problems;
  }
}

export function paramsFromZod(schema: AnyZodObject): readonly Param[] {
  return Object.entries(schema.shape).map(([name, value]) => {
    const field = value as AnyZodObject["shape"][string];
    const converted = zodToJsonSchema(field, { $refStrategy: "none" });
    const { $schema: _dialect, ...parameterSchema } = converted;
    return { name, required: !field.isOptional(), schema: parameterSchema };
  });
}
