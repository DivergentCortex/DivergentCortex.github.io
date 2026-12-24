import type { ExecResult } from "./types.js";
export declare function execFileNoThrow(cmd: string, args: readonly string[], timeoutMs: number): Promise<ExecResult>;
