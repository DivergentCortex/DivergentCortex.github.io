import { spawn, type ChildProcess } from "node:child_process";
import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode } from "./terminate.js";
import { ensureProcessGroupDead, type ProcessGroupScope } from "./group.js";

/** POSIX signals the whole process group; Windows always signals the direct child only. */
type CleanupScope = ProcessGroupScope;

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

const DEFAULT_TERMINATION_GRACE_MS = 3000;
// Mirrors the margin a caller (myelindrite's Proving Grounds adapters) proved necessary
// in production: a process immune or unreachable to both signals must not hang this
// result forever, so the timeout path settles regardless once this margin has also
// elapsed past the termination grace period.
const TIMEOUT_SETTLE_MARGIN_MS = 2000;

function signalScope(pid: number, scope: CleanupScope, child: ChildProcess, signal: NodeJS.Signals): void {
  try {
    if (scope === "group") process.kill(-pid, signal);
    else child.kill(signal);
  } catch (error: unknown) {
    const code = nativeFailureCode(error);
    if (code !== "ESRCH") {
      log(`Managed process signal delivery failed (pid=${pid}, signal=${signal}, code=${code})`, "warning");
    }
  }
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
export async function spawnManaged(
  executable: string, args: readonly string[], options: ManagedProcessOptions
): Promise<ManagedProcess> {
  const scope: CleanupScope = process.platform === "win32" || options.detached === false ? "child" : "group";
  log(`Launching managed process (executable=${executable}, scope=${scope})`, "info");
  const child = spawn(executable, [...args], {
    cwd: options.cwd,
    env: { ...options.env },
    stdio: ["ignore", "pipe", "pipe"],
    detached: scope === "group",
    windowsHide: true
  });

  await new Promise<void>((resolve, reject) => {
    child.once("spawn", resolve);
    child.once("error", reject);
  });
  const pid = child.pid;
  if (pid === undefined) throw new Error("Managed process spawned with no pid.");
  log(`Managed process launched (pid=${pid})`, "success");

  child.stdout?.on("data", chunk => options.onStdout?.(String(chunk)));
  child.stderr?.on("data", chunk => options.onStderr?.(String(chunk)));

  let reason: ManagedReason | null = null;
  let settled = false;
  let timeoutTimer: ReturnType<typeof setTimeout> | undefined;
  let resolveResult!: (value: ManagedResult) => void;
  const result = new Promise<ManagedResult>(resolve => { resolveResult = resolve; });

  const settle = (code: number | null, signal: NodeJS.Signals | null, errorMessage?: string): void => {
    if (settled) return;
    settled = true;
    if (timeoutTimer) clearTimeout(timeoutTimer);
    const finalReason: ManagedReason = reason ?? (signal ? "signal" : "exit");
    log(`Managed process completed (pid=${pid}, reason=${finalReason}, exit_code=${code}, signal=${signal}${errorMessage ? `, error=${errorMessage}` : ""})`, "info");
    resolveResult({ code, signal, reason: finalReason, ...(errorMessage ? { error: errorMessage } : {}) });
  };

  const terminate = async (): Promise<void> => {
    if (settled || child.killed) return;
    const graceMs = options.terminationGraceMs ?? DEFAULT_TERMINATION_GRACE_MS;
    log(`Terminating managed process (pid=${pid}, scope=${scope}, signal=SIGTERM)`, "info");
    signalScope(pid, scope, child, "SIGTERM");
    await new Promise(resolve => setTimeout(resolve, graceMs));
    if (!settled) {
      log(`Managed process survived its grace period, escalating (pid=${pid})`, "warning");
      signalScope(pid, scope, child, "SIGKILL");
    }
  };

  child.once("error", (error: Error) => {
    log(`Managed process error after launch (pid=${pid}, code=${nativeFailureCode(error)})`, "error");
    reason = "cleanup-error";
    settle(null, null, error.message);
  });
  // 'close', not 'exit': 'exit' fires as soon as the OS process ends, before this child's
  // stdout/stderr pipes are necessarily drained, so settling on it risked resolving with
  // stdoutText/stderrText still missing bytes the process wrote right before exiting.
  // 'close' fires only once those streams are closed, matching what every caller here
  // needs before persisting captured output.
  child.once("close", (code, signal) => settle(code, signal));

  // Confirmed-death verification is shared with every other pid-based termination caller
  // in the fleet (preflight.ts, codex.ts's raceCloseAndReap); this adapter only supplies
  // the pid and its own detached/platform scope.
  const ensureDead = (): Promise<void> => ensureProcessGroupDead(pid, { scope });

  if (options.timeoutMs !== undefined) {
    timeoutTimer = setTimeout(() => {
      reason = "timeout";
      log(`Managed process timed out (pid=${pid}, timeout_ms=${options.timeoutMs})`, "warning");
      void terminate();
      const graceMs = options.terminationGraceMs ?? DEFAULT_TERMINATION_GRACE_MS;
      const giveUpTimer = setTimeout(() => {
        if (!settled) {
          log(`Managed process did not exit after its termination window, giving up the wait (pid=${pid})`, "error");
        }
        settle(null, null);
      }, graceMs + TIMEOUT_SETTLE_MARGIN_MS);
      giveUpTimer.unref();
    }, options.timeoutMs);
    timeoutTimer.unref();
  }

  return {
    pid,
    result,
    terminate,
    ensureDead,
    cancel: async () => {
      if (!settled) {
        reason = "cancelled";
        await terminate();
      }
      return result;
    }
  };
}
