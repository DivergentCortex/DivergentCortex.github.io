import type { Operation } from "./registry.js";
export declare class Result {
    readonly text: string;
    readonly isError: boolean;
    readonly meta: Readonly<Record<string, unknown>> | null;
    constructor(text: string, isError?: boolean, meta?: Readonly<Record<string, unknown>> | null);
}
export declare function ok(value: unknown): Result;
export declare function error(message: string, subsystem?: string): Result;
export declare function run(op: Operation, args: Record<string, unknown>): Promise<Result>;
