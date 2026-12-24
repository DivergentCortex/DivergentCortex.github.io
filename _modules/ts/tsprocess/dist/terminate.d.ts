import type { ChildProcess } from "node:child_process";
export type TerminationReason = "timeout" | "output-limit";
declare function nativeFailureCode(error: unknown): string;
/** Safe native error code for diagnostics; never the error message or command text. */
export { nativeFailureCode };
/**
 * SIGKILL the child's process group (POSIX) or the direct child (Windows), fall
 * back to the direct child when the group signal fails, then close the capture
 * streams so descendants holding the pipes cannot delay completion.
 */
export declare function terminateCommand(child: ChildProcess, reason: TerminationReason): void;
