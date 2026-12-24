import { spawn } from "node:child_process";
import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode, terminateCommand } from "./terminate.js";
import { MAX_OUTPUT_BYTES, MAX_TIMEOUT_MS } from "./types.js";
export function execFileNoThrow(cmd, args, timeoutMs) {
    return new Promise((resolve) => {
        const stdout = [];
        const stderr = [];
        let total = 0;
        let stopped = false;
        let settled = false;
        let timer;
        const finish = (code) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            log(`Command completed: code=${code}, capturedBytes=${total}`, code === 0 ? "debug" : "warning");
            resolve({ stdout: Buffer.concat(stdout).toString("utf8"), stderr: Buffer.concat(stderr).toString("utf8"), code });
        };
        if (typeof cmd !== "string" || cmd.length === 0 || !Array.isArray(args)
            || !args.every((arg) => typeof arg === "string")
            || !Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > MAX_TIMEOUT_MS) {
            log("Command refused: category=input, code=INVALID_ARGUMENT", "warning");
            finish(1);
            return;
        }
        log(`Starting bounded command: timeoutMs=${timeoutMs}, maxOutputBytes=${MAX_OUTPUT_BYTES}`, "debug");
        try {
            const child = spawn(cmd, [...args], { shell: false, detached: process.platform !== "win32", stdio: ["ignore", "pipe", "pipe"] });
            const stop = (reason) => {
                if (stopped || settled)
                    return;
                stopped = true;
                terminateCommand(child, reason);
            };
            const capture = (chunks, chunk) => {
                if (stopped)
                    return;
                const available = MAX_OUTPUT_BYTES - total;
                const kept = chunk.subarray(0, available);
                chunks.push(kept);
                total += kept.length;
                if (chunk.length > available)
                    stop("output-limit");
            };
            child.stdout?.on("data", (chunk) => capture(stdout, chunk));
            child.stderr?.on("data", (chunk) => capture(stderr, chunk));
            child.once("error", (error) => {
                log(`Command failed: category=launch, code=${nativeFailureCode(error)}`, "warning");
                const code = "code" in error && typeof error.code === "number" ? error.code : 1;
                finish(code);
            });
            child.once("close", (code) => finish(stopped ? 1 : code ?? 1));
            timer = setTimeout(() => stop("timeout"), timeoutMs);
        }
        catch (error) {
            log(`Command failed: category=launch-argument, code=${nativeFailureCode(error)}`, "warning");
            finish(1);
        }
    });
}
