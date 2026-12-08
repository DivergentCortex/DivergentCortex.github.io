import type { Operation, Registry } from "./registry.js";
import { Result } from "./result.js";
export declare class Call {
    readonly name: string;
    readonly args: unknown;
    readonly viaFamily: string | null;
    constructor(name: string, args: unknown, viaFamily: string | null);
}
export declare function translate(reg: Registry, toolName: string, arguments_: unknown, visible: (op: Operation) => boolean, describeFamily?: string | null): Call | Result;
