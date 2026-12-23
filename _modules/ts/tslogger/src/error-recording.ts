/** Safe error recording through the CMTrace logging path. Port of pylogger error_recording. */
import { createRequire } from "node:module";
import type { toReport as ToReport } from "../../tserrors/dist/index.js";
import { log } from "./logger.js";

const requireModule = createRequire(import.meta.url);
let cachedToReport: typeof ToReport | undefined;

function resolveToReport(): typeof ToReport {
  if (!cachedToReport) {
    cachedToReport = (requireModule("../../tserrors/dist/index.js") as { toReport: typeof ToReport }).toReport;
  }
  return cachedToReport;
}

export interface LogErrorOptions {
  target?: string;
  /** Only the field names are recorded; every value is omitted. */
  context?: Readonly<Record<string, unknown>>;
}

/** The text pylogger's json.dumps gives for the same report: spaced separators, ASCII only. */
function reportJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(reportJson).join(", ")}]`;
  if (typeof value === "object" && value !== null) {
    const fields = Object.entries(value).map(([key, item]) => `${reportJson(key)}: ${reportJson(item)}`);
    return `{${fields.join(", ")}}`;
  }
  return JSON.stringify(value).replace(
    // every unit outside ASCII 0 to 126, and the angle brackets
    /[^\x00-\x3b\x3d\x3f-\x7e]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`,
  );
}

/**
 * Record frames and context field names, never error or context values.
 *
 * Context keys and source metadata must be non-secret identifiers. Initialize the selected
 * logger target before calling this function.
 */
export function logError(error: unknown, options: LogErrorOptions = {}): void {
  const report = resolveToReport()(error);
  const diagnostic = {
    code: report.definition.code,
    exception_type: report.exceptionType,
    frames: report.frames.map((frame) => ({
      filename: frame.filename, function: frame.function, line: frame.line,
    })),
    context: Object.fromEntries(Object.keys(options.context ?? {}).map((key) => [key, "[omitted]"])),
  };
  // depth 1 attributes the record to the caller of logError.
  log(`Operation failed; report=${reportJson(diagnostic)}`, "error", { target: options.target, depth: 1 });
}

export const log_error = logError;
