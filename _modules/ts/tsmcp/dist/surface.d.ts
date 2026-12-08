import type { JsonSchema, Operation, Registry } from "./registry.js";
export type Surface = "legacy" | "families";
export declare class ToolDef {
    readonly name: string;
    readonly description: string;
    readonly inputSchema: JsonSchema;
    constructor(name: string, description: string, inputSchema: JsonSchema);
}
export declare function resolveSurface(envVar: string, environ?: Readonly<Record<string, string | undefined>>): Surface;
export declare function legacyTools(reg: Registry, visible: (op: Operation) => boolean): ToolDef[];
export declare function familyTools(reg: Registry, familyLines: Readonly<Record<string, string>>, visible: (op: Operation) => boolean, describeFamily: string | null): ToolDef[];
export declare function toolRef(reg: Registry, name: string, surface: Surface): string;
