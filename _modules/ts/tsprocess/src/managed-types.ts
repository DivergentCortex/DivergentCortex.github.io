import { MAX_OUTPUT_BYTES, MAX_TIMEOUT_MS } from "./types.js";

export type CleanupScope = "group" | "child";
export type GroupState = "running" | "absent" | "unknown";
export type ManagedReason = "exit" | "signal" | "timeout" | "output-limit" | "cancelled"
  | "stdin-error" | "listener-error" | "io-error" | "cleanup-error";

export class ProcessError extends Error {
  override name = "ProcessError";
}

export class ProcessTimeout extends ProcessError {
  override name = "ProcessTimeout";
}

// The registry codes tserrors classifies these classes as.
Object.defineProperty(ProcessError, Symbol.for("divergentcortex.errorCode"), { value: "dependency_unavailable" });
Object.defineProperty(ProcessTimeout, Symbol.for("divergentcortex.errorCode"), { value: "timeout" });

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

export function validateDuration(value: unknown): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > MAX_TIMEOUT_MS) {
    throw new RangeError("Managed deadlines must be finite, positive and within the timer range.");
  }
}

/** Snapshot launch policy so callers cannot mutate a running lifecycle. */
export function managedPolicy(
  executable: string, args: readonly string[], options: ManagedProcessOptions
): ManagedPolicy {
  if (typeof executable !== "string" || executable.length === 0 || !Array.isArray(args)
      || !args.every((arg: unknown) => typeof arg === "string")) {
    throw new TypeError("Use an executable and an argument sequence, never a shell command string.");
  }
  if (typeof options !== "object" || options === null
      || typeof options.env !== "object" || options.env === null || Array.isArray(options.env)
      || !Object.values(options.env).every(value => value === undefined || typeof value === "string")) {
    throw new TypeError("Managed environment must be supplied explicitly.");
  }
  const timeoutMs = options.timeoutMs === undefined ? null : options.timeoutMs;
  const terminationGraceMs = options.terminationGraceMs === undefined ? 3000 : options.terminationGraceMs;
  if (timeoutMs !== null) validateDuration(timeoutMs);
  validateDuration(terminationGraceMs);
  const maxOutputBytes = options.maxOutputBytes === undefined ? MAX_OUTPUT_BYTES : options.maxOutputBytes;
  if (maxOutputBytes !== null && (!Number.isSafeInteger(maxOutputBytes) || maxOutputBytes <= 0)) {
    throw new RangeError("Managed output limit must be a positive integer or null.");
  }
  if (options.cwd !== undefined && (typeof options.cwd !== "string" || options.cwd.length === 0)) {
    throw new TypeError("Managed working directory must be a nonempty string.");
  }
  if (options.detached !== undefined && typeof options.detached !== "boolean") {
    throw new TypeError("Managed detached policy must be boolean.");
  }
  if (options.captureOutput !== undefined && typeof options.captureOutput !== "boolean") {
    throw new TypeError("Managed capture policy must be boolean.");
  }
  if (options.stdin !== undefined && options.stdin !== null
      && typeof options.stdin !== "string" && !(options.stdin instanceof Uint8Array)) {
    throw new TypeError("Managed stdin must be text or bytes.");
  }
  if ([options.onStdout, options.onStderr].some(listener => listener !== undefined && typeof listener !== "function")) {
    throw new TypeError("Managed listeners must be callable.");
  }
  const mode = options.cleanupMode === undefined ? "auto" : options.cleanupMode;
  if (mode !== "auto" && mode !== "group" && mode !== "child") {
    throw new RangeError("Unsupported managed cleanup mode.");
  }
  if (mode === "group" && process.platform === "win32") {
    throw new ProcessError("Process-group cleanup is unsupported on this platform.");
  }
  if (mode === "group" && options.detached === false) {
    throw new RangeError("Group cleanup requires a detached process group.");
  }
  const scope: CleanupScope = mode === "child" || options.detached === false || process.platform === "win32"
    ? "child" : "group";
  return Object.freeze({
    env: Object.freeze({ ...options.env }), cwd: options.cwd, timeoutMs, terminationGraceMs,
    detached: options.detached !== false, scope,
    stdin: options.stdin == null ? null : Buffer.from(options.stdin),
    onStdout: options.onStdout, onStderr: options.onStderr,
    captureOutput: options.captureOutput === undefined ? true : options.captureOutput, maxOutputBytes
  });
}
