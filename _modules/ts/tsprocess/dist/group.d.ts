/** POSIX signals the whole process group; Windows (or an explicit "child" override) signals
 * only the direct pid. */
export type ProcessGroupScope = "group" | "child";
/**
 * True when the pid (POSIX process group, unless scope is "child") still answers signal 0.
 * ESRCH means gone; any other outcome, including a different thrown error, counts as alive
 * (the same conservative reading the moved callers already relied on).
 */
export declare function isProcessGroupAlive(pid: number, scope?: ProcessGroupScope): boolean;
/**
 * Fire-and-forget: SIGTERM now, SIGKILL after graceMs (default 3000) if the pid (or its
 * process group) is still around. Synchronous; the SIGKILL escalation runs on an unref'd
 * timer so it never holds the caller's process open. For a caller that needs confirmed
 * death rather than a delivered signal, use ensureProcessGroupDead instead.
 */
export declare function terminateProcessGroup(pid?: number, options?: {
    scope?: ProcessGroupScope;
    graceMs?: number;
}): void;
/**
 * Polls for confirmed death after execution has otherwise completed: SIGTERM, poll up to 3s,
 * SIGKILL if still alive, poll up to 1s, log confirmed death or that no further escalation
 * exists in this function. A no-op when pid is falsy or the pid is already gone.
 */
export declare function ensureProcessGroupDead(pid?: number, options?: {
    scope?: ProcessGroupScope;
}): Promise<void>;
