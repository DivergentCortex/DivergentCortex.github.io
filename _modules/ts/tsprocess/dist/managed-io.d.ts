import type { ChildProcessWithoutNullStreams } from "node:child_process";
import type { ManagedPolicy, ManagedReason } from "./managed-types.js";
export declare class ManagedIO {
    private readonly child;
    private readonly policy;
    private readonly fail;
    private readonly stdout;
    private readonly stderr;
    private total;
    private stopped;
    private closing;
    private readonly closed;
    constructor(child: ChildProcessWithoutNullStreams, policy: ManagedPolicy, fail: (reason: ManagedReason) => void);
    start(): void;
    private deliver;
    private read;
    finish(timeoutMs: number): Promise<boolean>;
    destroy(): void;
    captured(): {
        stdout: string;
        stderr: string;
    };
}
