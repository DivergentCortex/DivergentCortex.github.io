import { spawn } from "node:child_process";
import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode, terminateCommand } from "./terminate.js";
import { MAX_OUTPUT_BYTES, MAX_TIMEOUT_MS } from "./types.js";
function validInput(cmd, args, options) {
    if (typeof cmd !== "string" || cmd.length === 0 || !Array.isArray(args)
        || !args.every((arg) => typeof arg === "string")
        || typeof options !== "object" || options === null)
        return false;
    const { timeoutMs, stdin, env, cwd, maxOutputBytes } = options;
    if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > MAX_TIMEOUT_MS)
        return false;
    if (typeof stdin !== "string" && !(stdin instanceof Uint8Array))
        return false;
    if (typeof env !== "object" || env === null || Array.isArray(env)
        || !Object.values(env).every((value) => typeof value === "string"))
        return false;
    if (cwd !== undefined && (typeof cwd !== "string" || cwd.length === 0))
        return false;
    return maxOutputBytes === undefined
        || (typeof maxOutputBytes === "number" && Number.isInteger(maxOutputBytes) && maxOutputBytes > 0);
}
/**
 * Bounded direct execution with stdin, an explicit never-inherited environment and
 * cwd. Mirrors pyprocess run_command: no shell, argv literal, combined stdout/stderr
 * limit (default 1 MiB) with an explicit overflow failure that keeps the bounded
 * prefix, one deadline covering stdin delivery and exit, SIGKILL of the process group
 * on timeout or overflow, and stdin, argv, env values and output never logged.
 * Never rejects: failures resolve code 1 with `failure` naming the reason.
 */
export function execFileWithInput(cmd, args, options) {
    return new Promise((resolve) => {
        const stdout = [];
        const stderr = [];
        let captured = 0;
        let failure;
        let signal;
        let nativeCode;
        let settled = false;
        let timer;
        const finish = (code) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            log(`Command with input completed: code=${code}, capturedBytes=${captured}, failure=${failure ?? "none"}, signal=${signal ?? "none"}, nativeCode=${nativeCode ?? "none"}`, code === 0 && failure === undefined ? "debug" : "warning");
            const result = { stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8"), code };
            if (failure !== undefined)
                result.failure = failure;
            if (signal !== undefined)
                result.signal = signal;
            if (nativeCode !== undefined)
                result.nativeCode = nativeCode;
            resolve(result);
        };
        if (!validInput(cmd, args, options)) {
            log("Command with input refused: category=input, code=INVALID_ARGUMENT", "warning");
            failure = "invalid-argument";
            finish(1);
            return;
        }
        const limit = options.maxOutputBytes ?? MAX_OUTPUT_BYTES;
        const input = typeof options.stdin === "string" ? Buffer.from(options.stdin, "utf8") : Buffer.from(options.stdin);
        log(`Starting bounded command with input: timeoutMs=${options.timeoutMs}, maxOutputBytes=${limit}, stdinBytes=${input.length}, envKeys=${Object.keys(options.env).length}`, "debug");
        try {
            const child = spawn(cmd, [...args], {
                cwd: options.cwd, env: { ...options.env }, shell: false,
                detached: process.platform !== "win32", stdio: ["pipe", "pipe", "pipe"],
            });
            const stop = (reason) => {
                if (failure !== undefined || settled)
                    return;
                failure = reason;
                terminateCommand(child, reason);
            };
            const capture = (chunks, chunk) => {
                if (failure !== undefined)
                    return;
                const available = limit - captured;
                const kept = chunk.subarray(0, available);
                chunks.push(kept);
                captured = captured + kept.length;
                if (chunk.length > available)
                    stop("output-limit");
            };
            child.stdout?.on("data", (chunk) => capture(stdout, chunk));
            child.stderr?.on("data", (chunk) => capture(stderr, chunk));
            // A child that exits without reading all of its input is not an error (EPIPE);
            // any other stdin failure is recorded with its safe native code, never its text.
            child.stdin?.on("error", (error) => {
                const stdinCode = typeof error.code === "string" && /^[A-Z][A-Z0-9_]{1,39}$/.test(error.code) ? error.code : "UNKNOWN";
                if (stdinCode === "EPIPE") {
                    log("Command with input stdin closed early by the child: code=EPIPE", "debug");
                    return;
                }
                log(`Command with input stdin failed: category=stdin, code=${stdinCode}`, "warning");
            });
            child.once("error", (error) => {
                const errorCode = nativeFailureCode(error);
                log(`Command with input failed: category=launch, code=${errorCode}`, "warning");
                if (failure === undefined) {
                    failure = "launch";
                    nativeCode = errorCode;
                }
                child.stdout?.destroy();
                child.stderr?.destroy();
                finish(1);
            });
            child.once("close", (code, closeSignal) => {
                if (failure === undefined && closeSignal !== null)
                    signal = closeSignal;
                finish(failure !== undefined ? 1 : code ?? 1);
            });
            timer = setTimeout(() => stop("timeout"), options.timeoutMs);
            child.stdin?.end(input);
        }
        catch (error) {
            const errorCode = nativeFailureCode(error);
            log(`Command with input failed: category=launch-argument, code=${errorCode}`, "warning");
            if (failure === undefined) {
                failure = "launch";
                nativeCode = errorCode;
            }
            finish(1);
        }
    });
}
