/**
 * browser-errors.ts - the structured error interface: a caught error, a React error boundary and
 * the window error and unhandledrejection events, each recorded through the shared log path.
 */
import { BROWSER_CONTEXT, emit } from "./browser-log.js";
import { redact } from "./redaction.js";
function describeError(error) {
    if (typeof error === "object" && error !== null && "message" in error) {
        const value = error;
        return {
            name: typeof value.name === "string" && value.name ? value.name : "Error",
            message: String(value.message),
            stack: typeof value.stack === "string" ? value.stack : undefined,
        };
    }
    return { name: "Error", message: String(error) };
}
/**
 * Record a caught error as one structured record. The message reads "Name: message"; the stack
 * and component stack ride in the relay data, redacted, so the CMTrace message stays one line.
 */
export function logError(error, options = {}) {
    const described = describeError(error);
    const data = { ...options.data, error_name: described.name };
    if (described.stack)
        data.stack = redact(described.stack);
    if (options.componentStack)
        data.component_stack = redact(options.componentStack);
    emit(`${described.name}: ${described.message}`, options.level ?? "error", {
        component: options.source ?? BROWSER_CONTEXT,
        target: options.target,
        data,
    });
}
/** Call from componentDidCatch(error, info) or a root's onCaughtError and onUncaughtError. */
export function logBoundaryError(error, info = {}) {
    const described = describeError(error);
    const data = { error_name: described.name };
    if (info.digest)
        data.digest = info.digest;
    if (described.stack)
        data.stack = redact(described.stack);
    if (info.componentStack)
        data.component_stack = redact(info.componentStack);
    emit(`${described.name}: ${described.message}`, "error", { component: "react-error-boundary", data });
}
const installed = new WeakMap();
/**
 * Record window "error" and "unhandledrejection" events. Returns an uninstall function; a second
 * call on the same target returns the first call's uninstall and adds no second listener.
 */
export function installWindowErrorHandlers(target = globalThis) {
    const existing = installed.get(target);
    if (existing)
        return existing;
    const onError = (event) => {
        logError(event.error ?? event.message ?? "Script error", {
            source: "window.onerror",
            data: {
                filename: typeof event.filename === "string" ? redact(event.filename) : undefined,
                lineno: event.lineno,
                colno: event.colno,
            },
        });
    };
    const onRejection = (event) => {
        logError(event.reason ?? "Unhandled promise rejection", { source: "window.unhandledrejection" });
    };
    target.addEventListener("error", onError);
    target.addEventListener("unhandledrejection", onRejection);
    const uninstall = () => {
        target.removeEventListener("error", onError);
        target.removeEventListener("unhandledrejection", onRejection);
        installed.delete(target);
    };
    installed.set(target, uninstall);
    return uninstall;
}
