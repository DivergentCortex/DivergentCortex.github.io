export type ManagedReason = "exit" | "signal" | "timeout" | "cancelled" | "cleanup-error";
export interface ManagedProcessOptions {
    env: Readonly<NodeJS.ProcessEnv>;
    cwd?: string;
    timeoutMs?: number;
    terminationGraceMs?: number;
    /** False keeps the child out of its own process group (POSIX), so termination signals
     * only the direct child, never a group; omitted or true keeps the default group scope. */
    detached?: boolean;
    onStdout?: (chunk: string) => void;
    onStderr?: (chunk: string) => void;
}
export interface ManagedResult {
    code: number | null;
    signal: NodeJS.Signals | null;
    reason: ManagedReason;
    /** Set only when 'reason' is "cleanup-error": the message from the child's own
     * post-launch 'error' event. Absent for every other reason. */
    error?: string;
}
export interface ManagedProcess {
    readonly pid: number;
    readonly result: Promise<ManagedResult>;
    terminate(): Promise<void>;
    cancel(): Promise<ManagedResult>;
    /** Polls for the process (group, unless detached:false) to exit after it should
     * already be gone, escalating SIGTERM then SIGKILL if it is still alive, and logs
     * the outcome either way. For a caller that needs confirmed death, not just a
     * delivered signal. */
    ensureDead(): Promise<void>;
}
/**
 * Launch a streamed, PID-exposing child process with an explicit environment and
 * graceful SIGTERM-then-SIGKILL termination. Mirrors pyprocess spawn_managed's
 * externally observable contract (PID available immediately on success, explicit
 * env never inherited, grace period before escalation). Disclosed deltas from the
 * Python implementation, none exercised by a current caller: it enforces output
 * limits and multiple cleanup modes that this port does not carry; it raises on an
 * invalid option (a non-finite timeout or grace, a malformed cleanup mode, a
 * non-callable listener) where this port performs no input validation at all; and
 * it accepts a stdin payload, which ManagedProcessOptions has no field for.
 *
 * Rejects if the OS spawn itself fails (mirrors a Node child_process 'error' event
 * with no PID ever assigned); the returned promise never resolves to a process
 * that could not actually start. stdout/stderr are delivered to the caller's own
 * listeners as they arrive; this function does not buffer or cap them.
 */
export declare function spawnManaged(executable: string, args: readonly string[], options: ManagedProcessOptions): Promise<ManagedProcess>;
