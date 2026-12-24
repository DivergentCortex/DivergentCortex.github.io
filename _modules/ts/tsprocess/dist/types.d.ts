export interface ExecResult {
    stdout: string;
    stderr: string;
    code: number;
}
/** Options for execFileWithInput; mirrors pyprocess run_command (env is explicit, never inherited). */
export interface ExecInputOptions {
    timeoutMs: number;
    stdin: string | Uint8Array;
    env: Readonly<Record<string, string>>;
    cwd?: string;
    maxOutputBytes?: number;
}
export type ExecInputFailure = "invalid-argument" | "launch" | "timeout" | "output-limit";
/** ExecResult plus the reason when the call failed before or instead of a child exit. */
export interface ExecInputResult extends ExecResult {
    failure?: ExecInputFailure;
    /**
     * Signal that ended the child when this call did not send it, for example SIGTERM from
     * outside. A timeout or output-limit kill sent by this call reports `failure` instead.
     * `code` stays 1 when a signal ended the child.
     */
    signal?: NodeJS.Signals;
    /** Native error code (for example ENOENT) when `failure` is "launch"; "UNKNOWN" when unrecognised. */
    nativeCode?: string;
}
export declare const MAX_OUTPUT_BYTES = 1048576;
export declare const MAX_TIMEOUT_MS = 2147483647;
