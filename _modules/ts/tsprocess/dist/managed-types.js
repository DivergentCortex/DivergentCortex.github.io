import { MAX_OUTPUT_BYTES, MAX_TIMEOUT_MS } from "./types.js";
export class ProcessError extends Error {
    name = "ProcessError";
}
export class ProcessTimeout extends ProcessError {
    name = "ProcessTimeout";
}
// The registry codes tserrors classifies these classes as.
Object.defineProperty(ProcessError, Symbol.for("divergentcortex.errorCode"), { value: "dependency_unavailable" });
Object.defineProperty(ProcessTimeout, Symbol.for("divergentcortex.errorCode"), { value: "timeout" });
export function validateDuration(value) {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > MAX_TIMEOUT_MS) {
        throw new RangeError("Managed deadlines must be finite, positive and within the timer range.");
    }
}
/** Snapshot launch policy so callers cannot mutate a running lifecycle. */
export function managedPolicy(executable, args, options) {
    if (typeof executable !== "string" || executable.length === 0 || !Array.isArray(args)
        || !args.every((arg) => typeof arg === "string")) {
        throw new TypeError("Use an executable and an argument sequence, never a shell command string.");
    }
    if (typeof options !== "object" || options === null
        || typeof options.env !== "object" || options.env === null || Array.isArray(options.env)
        || !Object.values(options.env).every(value => value === undefined || typeof value === "string")) {
        throw new TypeError("Managed environment must be supplied explicitly.");
    }
    const timeoutMs = options.timeoutMs === undefined ? null : options.timeoutMs;
    const terminationGraceMs = options.terminationGraceMs === undefined ? 3000 : options.terminationGraceMs;
    if (timeoutMs !== null)
        validateDuration(timeoutMs);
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
    const scope = mode === "child" || options.detached === false || process.platform === "win32"
        ? "child" : "group";
    return Object.freeze({
        env: Object.freeze({ ...options.env }), cwd: options.cwd, timeoutMs, terminationGraceMs,
        detached: options.detached !== false, scope,
        stdin: options.stdin == null ? null : Buffer.from(options.stdin),
        onStdout: options.onStdout, onStderr: options.onStderr,
        captureOutput: options.captureOutput === undefined ? true : options.captureOutput, maxOutputBytes
    });
}
