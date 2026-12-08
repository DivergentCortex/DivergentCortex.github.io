/**
 * browser-errors.ts - the structured error interface: a caught error, a React error boundary and
 * the window error and unhandledrejection events, each recorded through the shared log path.
 */
import { BROWSER_CONTEXT, emit } from "./browser-log.js";
import { redact } from "./redaction.js";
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

interface ErrorDescription { readonly name: string; readonly message: string; readonly stack?: string }

function describeError(error: unknown): ErrorDescription {
  if (typeof error === "object" && error !== null && "message" in error) {
    const value = error as { name?: unknown; message?: unknown; stack?: unknown };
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
export function logError(error: unknown, options: LogErrorOptions = {}): void {
  const described = describeError(error);
  const data: Record<string, unknown> = { ...options.data, error_name: described.name };
  if (described.stack) data.stack = redact(described.stack);
  if (options.componentStack) data.component_stack = redact(options.componentStack);
  emit(`${described.name}: ${described.message}`, options.level ?? "error", {
    component: options.source ?? BROWSER_CONTEXT,
    target: options.target,
    data,
  });
}

/** The React componentDidCatch and onCaughtError info argument. */
export interface BoundaryErrorInfo {
  readonly componentStack?: string | null;
  readonly digest?: string | null;
}

/** Call from componentDidCatch(error, info) or a root's onCaughtError and onUncaughtError. */
export function logBoundaryError(error: unknown, info: BoundaryErrorInfo = {}): void {
  const described = describeError(error);
  const data: Record<string, unknown> = { error_name: described.name };
  if (info.digest) data.digest = info.digest;
  if (described.stack) data.stack = redact(described.stack);
  if (info.componentStack) data.component_stack = redact(info.componentStack);
  emit(`${described.name}: ${described.message}`, "error", { component: "react-error-boundary", data });
}

/** What installWindowErrorHandlers needs from its target: window, a worker scope or a test fake. */
export interface ErrorEventTarget {
  addEventListener(type: string, listener: (event: never) => void): void;
  removeEventListener(type: string, listener: (event: never) => void): void;
}

interface WindowErrorEvent {
  readonly error?: unknown;
  readonly message?: string;
  readonly filename?: string;
  readonly lineno?: number;
  readonly colno?: number;
}

interface RejectionEvent {
  readonly reason?: unknown;
}

const installed = new WeakMap<object, () => void>();

/**
 * Record window "error" and "unhandledrejection" events. Returns an uninstall function; a second
 * call on the same target returns the first call's uninstall and adds no second listener.
 */
export function installWindowErrorHandlers(
  target: ErrorEventTarget = globalThis as unknown as ErrorEventTarget,
): () => void {
  const existing = installed.get(target);
  if (existing) return existing;
  const onError = (event: WindowErrorEvent): void => {
    logError(event.error ?? event.message ?? "Script error", {
      source: "window.onerror",
      data: {
        filename: typeof event.filename === "string" ? redact(event.filename) : undefined,
        lineno: event.lineno,
        colno: event.colno,
      },
    });
  };
  const onRejection = (event: RejectionEvent): void => {
    logError(event.reason ?? "Unhandled promise rejection", { source: "window.unhandledrejection" });
  };
  target.addEventListener("error", onError as (event: never) => void);
  target.addEventListener("unhandledrejection", onRejection as (event: never) => void);
  const uninstall = (): void => {
    target.removeEventListener("error", onError as (event: never) => void);
    target.removeEventListener("unhandledrejection", onRejection as (event: never) => void);
    installed.delete(target);
  };
  installed.set(target, uninstall);
  return uninstall;
}
