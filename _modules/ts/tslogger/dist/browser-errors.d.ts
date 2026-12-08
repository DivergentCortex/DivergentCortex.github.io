import type { LogLevel } from "./types.js";
export interface LogErrorOptions {
    /** Component field of the record: where the error was caught. Default "browser". */
    readonly source?: string;
    /** React component stack, or any caller-supplied trace of where it was rendered. */
    readonly componentStack?: string | null;
    /** Extra relay-only fields. */
    readonly data?: Readonly<Record<string, unknown>>;
    /** Level of the record. Default "error". */
    readonly level?: LogLevel;
    readonly target?: string;
}
/**
 * Record a caught error as one structured record. The message reads "Name: message"; the stack
 * and component stack ride in the relay data, redacted, so the CMTrace message stays one line.
 */
export declare function logError(error: unknown, options?: LogErrorOptions): void;
/** The React componentDidCatch and onCaughtError info argument. */
export interface BoundaryErrorInfo {
    readonly componentStack?: string | null;
    readonly digest?: string | null;
}
/** Call from componentDidCatch(error, info) or a root's onCaughtError and onUncaughtError. */
export declare function logBoundaryError(error: unknown, info?: BoundaryErrorInfo): void;
/** What installWindowErrorHandlers needs from its target: window, a worker scope or a test fake. */
export interface ErrorEventTarget {
    addEventListener(type: string, listener: (event: never) => void): void;
    removeEventListener(type: string, listener: (event: never) => void): void;
}
/**
 * Record window "error" and "unhandledrejection" events. Returns an uninstall function; a second
 * call on the same target returns the first call's uninstall and adds no second listener.
 */
export declare function installWindowErrorHandlers(target?: ErrorEventTarget): () => void;
