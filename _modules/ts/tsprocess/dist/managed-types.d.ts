export type CleanupScope = "group" | "child";
export type GroupState = "running" | "absent" | "unknown";
export type ManagedReason = "exit" | "signal" | "timeout" | "output-limit" | "cancelled" | "stdin-error" | "listener-error" | "io-error" | "cleanup-error";
export declare class ProcessError extends Error {
    name: string;
}
export declare class ProcessTimeout extends ProcessError {
    name: string;
}
export interface ManagedProcessOptions {
    env: Readonly<NodeJS.ProcessEnv>;
    cwd?: string;
    timeoutMs?: number | null;
    terminationGraceMs?: number;
    detached?: boolean;
    cleanupMode?: "auto" | CleanupScope;
    stdin?: string | Uint8Array | null;
    onStdout?: (chunk: string) => void;
    onStderr?: (chunk: string) => void;
    captureOutput?: boolean;
    maxOutputBytes?: number | null;
}
export interface ManagedResult {
    readonly code: number | null;
    readonly signal: NodeJS.Signals | null;
    readonly reason: ManagedReason;
    readonly stdout: string;
    readonly stderr: string;
    readonly cleanupScope: CleanupScope;
    readonly cleanupState: GroupState;
    /** Fixed diagnostic only; native exception text is never exposed. */
    readonly error?: string;
}
export interface ManagedProcess {
    readonly pid: number;
    readonly cleanupScope: CleanupScope;
    readonly result: Promise<ManagedResult>;
    inspectGroup(): GroupState;
    wait(timeoutMs?: number | null): Promise<ManagedResult>;
    terminate(): Promise<void>;
    cancel(): Promise<ManagedResult>;
    ensureDead(): Promise<void>;
}
export interface ManagedPolicy {
    readonly env: Readonly<NodeJS.ProcessEnv>;
    readonly cwd?: string;
    readonly timeoutMs: number | null;
    readonly terminationGraceMs: number;
    readonly detached: boolean;
    readonly scope: CleanupScope;
    readonly stdin: Buffer | null;
    readonly onStdout?: (chunk: string) => void;
    readonly onStderr?: (chunk: string) => void;
    readonly captureOutput: boolean;
    readonly maxOutputBytes: number | null;
}
export declare function validateDuration(value: unknown): asserts value is number;
/** Snapshot launch policy so callers cannot mutate a running lifecycle. */
export declare function managedPolicy(executable: string, args: readonly string[], options: ManagedProcessOptions): ManagedPolicy;
