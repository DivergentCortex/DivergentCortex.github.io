import type { AnyZodObject } from "zod";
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
export declare class Registry {
    readonly prefix: string;
    private readonly entries;
    constructor(prefix?: string);
    add(op: Operation): void;
    get(name: string): Operation | undefined;
    getOp(family: string, operation: string): Operation | undefined;
    families(): string[];
    ops(family: string): Operation[];
    problems(): string[];
}
export declare function paramsFromZod(schema: AnyZodObject): readonly Param[];
