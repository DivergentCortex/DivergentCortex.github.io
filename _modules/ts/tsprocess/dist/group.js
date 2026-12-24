import { log } from "../../tslogger/dist/index.js";
import { nativeFailureCode } from "./terminate.js";
const DEFAULT_TERMINATION_GRACE_MS = 3000;
function resolveScope(scope) {
    if (process.platform === "win32")
        return "child";
    return scope ?? "group";
}
function signalByScope(pid, scope, signal) {
    if (scope === "child")
        process.kill(pid, signal);
    else
        process.kill(-pid, signal);
}
/**
 * True when the pid (POSIX process group, unless scope is "child") still answers signal 0.
 * ESRCH means gone; any other outcome, including a different thrown error, counts as alive
 * (the same conservative reading the moved callers already relied on).
 */
export function isProcessGroupAlive(pid, scope) {
    const resolved = resolveScope(scope);
    try {
        if (resolved === "child")
            process.kill(pid, 0);
        else
            process.kill(-pid, 0);
        return true;
    }
    catch (error) {
        return nativeFailureCode(error) !== "ESRCH";
    }
}
/**
 * Fire-and-forget: SIGTERM now, SIGKILL after graceMs (default 3000) if the pid (or its
 * process group) is still around. Synchronous; the SIGKILL escalation runs on an unref'd
 * timer so it never holds the caller's process open. For a caller that needs confirmed
 * death rather than a delivered signal, use ensureProcessGroupDead instead.
 */
export function terminateProcessGroup(pid, options = {}) {
    if (!pid)
        return;
    const scope = resolveScope(options.scope);
    const graceMs = options.graceMs ?? DEFAULT_TERMINATION_GRACE_MS;
    log(`Terminating process group (pid=${pid}, scope=${scope}, signal=SIGTERM)`, "info");
    try {
        signalByScope(pid, scope, "SIGTERM");
    }
    catch (error) {
        log(`Process-group SIGTERM failed, falling back to direct process kill (pid=${pid}, error=${error instanceof Error ? error.message : String(error)})`, "warning");
        try {
            process.kill(pid, "SIGTERM");
        }
        catch (fallbackError) {
            const code = nativeFailureCode(fallbackError);
            if (code === "ESRCH") {
                log(`Process-group SIGTERM fallback found no process left to signal, already gone (pid=${pid})`, "debug");
            }
            else {
                log(`Process-group SIGTERM fallback failed to deliver (pid=${pid}, error=${fallbackError instanceof Error ? fallbackError.message : String(fallbackError)})`, "warning");
            }
        }
    }
    const force = setTimeout(() => {
        try {
            signalByScope(pid, scope, "SIGKILL");
            log(`Process group escalated to SIGKILL (pid=${pid})`, "warning");
        }
        catch (error) {
            const code = nativeFailureCode(error);
            if (code === "ESRCH") {
                log(`Process group SIGKILL escalation found no process left to kill (pid=${pid})`, "debug");
            }
            else {
                log(`Process group SIGKILL escalation failed (pid=${pid}, error=${error instanceof Error ? error.message : String(error)})`, "warning");
            }
        }
    }, graceMs);
    force.unref();
}
/**
 * Polls for confirmed death after execution has otherwise completed: SIGTERM, poll up to 3s,
 * SIGKILL if still alive, poll up to 1s, log confirmed death or that no further escalation
 * exists in this function. A no-op when pid is falsy or the pid is already gone.
 */
export async function ensureProcessGroupDead(pid, options = {}) {
    if (!pid)
        return;
    const scope = resolveScope(options.scope);
    if (!isProcessGroupAlive(pid, scope))
        return;
    log(`Process group still alive after execution completed, terminating (pid=${pid})`, "warning");
    try {
        signalByScope(pid, scope, "SIGTERM");
    }
    catch (error) {
        const code = nativeFailureCode(error);
        if (code === "ESRCH") {
            log(`Process group SIGTERM found no process left to signal, already gone (pid=${pid})`, "debug");
        }
        else {
            log(`Process group SIGTERM failed to deliver (pid=${pid}, error=${error instanceof Error ? error.message : String(error)})`, "warning");
        }
        return;
    }
    for (let attempt = 0; attempt < 15; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 200));
        if (!isProcessGroupAlive(pid, scope)) {
            log(`Process group confirmed dead after SIGTERM (pid=${pid})`, "info");
            return;
        }
    }
    log(`Process group did not exit after SIGTERM, escalating to SIGKILL (pid=${pid})`, "error");
    try {
        signalByScope(pid, scope, "SIGKILL");
    }
    catch (error) {
        const code = nativeFailureCode(error);
        if (code === "ESRCH") {
            log(`Process group SIGKILL found no process left to kill, already gone (pid=${pid})`, "debug");
        }
        else {
            log(`Process group SIGKILL failed to deliver (pid=${pid}, error=${error instanceof Error ? error.message : String(error)})`, "warning");
        }
        return;
    }
    for (let attempt = 0; attempt < 5; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 200));
        if (!isProcessGroupAlive(pid, scope)) {
            log(`Process group confirmed dead after SIGKILL (pid=${pid})`, "info");
            return;
        }
    }
    log(`Process group still alive 1s after SIGKILL; no further escalation exists in this function (pid=${pid})`, "error");
}
