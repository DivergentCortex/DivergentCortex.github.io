/**
 * browser-log.ts - the browser log() call: redaction, caller attribution and delivery.
 *
 * Loads no fs, path, os or process. Records go to the sinks registered through the shared
 * delivery core; browser-sink.ts supplies the sink that posts them to an endpoint.
 */
import { configuredContext, deliverRecord, reportLogFailure } from "./delivery-browser.js";
import { redact } from "./redaction.js";
import type { LogLevel, LogOptions } from "./types.js";

export const DEFAULT_TARGET = "default";
export const BROWSER_CONTEXT = "browser";

/**
 * Name a target a library logs to. A browser has no files to open, so every record is delivered
 * and the call only validates the name; it exists so code shared with Node can call it.
 */
export function declareTarget(targetName: string): void {
  if (typeof targetName !== "string" || !targetName.trim()) {
    throw new TypeError("targetName must be a non-empty string.");
  }
}

interface Frame { readonly func: string; readonly line: number }

const V8_FRAME = /^\s*at\s+(?:(.+?)\s+\()?(?:.*?):(\d+):\d+\)?\s*$/;
const GECKO_FRAME = /^(.*?)@.*?:(\d+):\d+\s*$/;

/** Parse one stack line, V8 ("at fn (url:1:2)") or Firefox and Safari ("fn@url:1:2"). */
function parseFrame(text: string): Frame {
  const v8 = V8_FRAME.exec(text);
  if (v8) return { func: (v8[1] || "anonymous").trim(), line: parseInt(v8[2], 10) || 0 };
  const gecko = GECKO_FRAME.exec(text);
  if (gecko) return { func: (gecko[1] || "anonymous").trim(), line: parseInt(gecko[2], 10) || 0 };
  return { func: "Unknown", line: 0 };
}

/**
 * The frame that called the public function that called emit(). Inside this function the stack
 * reads [captureCaller, emit, public function, consumer], so the consumer is frame 3. A minifier
 * that inlines these helpers moves the frame; pass options.component where the name must hold.
 */
function captureCaller(extraDepth: number): Frame {
  const stack = new Error().stack;
  if (!stack) return { func: "Unknown", line: 0 };
  const lines = stack.split("\n").filter(text => text.trim() !== "");
  if (lines.length > 0 && !/^\s*at\s/.test(lines[0]) && !lines[0].includes("@")) lines.shift();
  const text = lines[3 + extraDepth] ?? lines[lines.length - 1] ?? "";
  return parseFrame(text);
}

/** Every public logging function calls this directly, so the stack depth stays fixed. */
export function emit(rawMessage: string, level: LogLevel, options: LogOptions): void {
  try {
    const message = redact(String(rawMessage));
    const { func, line } = captureCaller(options.depth ?? 0);
    const context = options.context || configuredContext() || BROWSER_CONTEXT;
    deliverRecord(Object.freeze({
      message,
      level,
      target: options.target ?? DEFAULT_TARGET,
      component: options.component || func,
      context,
      source: func,
      line,
      ...(options.data ? { data: Object.freeze({ ...options.data }) } : {}),
    }));
  } catch {
    reportLogFailure("record delivery");
  }
}

// log(message)
// log(message, "error")
// log(message, "info", { target: "checkout", data: { cart_id: "c-9" } })
export function log(message: string, level: LogLevel = "info", options: LogOptions = {}): void {
  emit(message, level, options);
}
