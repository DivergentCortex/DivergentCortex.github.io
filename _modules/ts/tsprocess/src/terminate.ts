import type { ChildProcess } from "node:child_process";
import { log } from "../../tslogger/dist/index.js";

export type TerminationReason = "timeout" | "output-limit";

function nativeFailureCode(error: unknown): string {
  const code = error instanceof Error && "code" in error ? error.code : undefined;
  if (typeof code === "number" && Number.isFinite(code)) return String(code);
  const known = ["ENOENT", "EACCES", "EPERM", "ESRCH", "EAGAIN", "EMFILE", "ENFILE",
    "ENOTDIR", "ENOEXEC", "ENOMEM", "ERR_INVALID_ARG_VALUE", "ERR_INVALID_ARG_TYPE"];
  return typeof code === "string" && known.includes(code) ? code : "UNKNOWN";
}

/** Safe native error code for diagnostics; never the error message or command text. */
export { nativeFailureCode };

/**
 * SIGKILL the child's process group (POSIX) or the direct child (Windows), fall
 * back to the direct child when the group signal fails, then close the capture
 * streams so descendants holding the pipes cannot delay completion.
 */
export function terminateCommand(child: ChildProcess, reason: TerminationReason): void {
  log(`Terminating command: reason=${reason}, pid=${child.pid ?? "unavailable"}, signal=SIGKILL`, "warning");
  if (child.pid !== undefined) {
    try {
      const delivered = process.platform === "win32"
        ? child.kill("SIGKILL") : process.kill(-child.pid, "SIGKILL");
      log(`Command termination signal: reason=${reason}, delivered=${delivered}`, delivered ? "debug" : "warning");
    } catch (error: unknown) {
      const code = nativeFailureCode(error);
      log(`Command termination failed: reason=${reason}, code=${code}`, "warning");
      if (code !== "ESRCH") {
        try {
          log(`Attempting direct-child termination fallback: reason=${reason}`, "warning");
          const delivered = child.kill("SIGKILL");
          log(`Direct-child termination fallback: delivered=${delivered}`, delivered ? "debug" : "warning");
        } catch (fallbackError: unknown) {
          log(`Direct-child termination fallback failed: code=${nativeFailureCode(fallbackError)}`, "error");
        }
      }
    }
  }
  child.stdout?.destroy();
  child.stderr?.destroy();
  log(`Command capture streams closed: reason=${reason}`, "debug");
}
