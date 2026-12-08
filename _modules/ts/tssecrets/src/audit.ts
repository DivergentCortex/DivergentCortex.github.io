/**
 * audit.ts - audit records and caller capture for tssecrets, a port of py/pysecrets/audit.py.
 *
 * Writes through the canonical tslogger to the "tssecrets" target. tssecrets is a library: it
 * declares the target and never opens a file, so the host opens it with
 * initLog(<path>, false, "tssecrets") (or a configureLogging target resolver). Until a host does,
 * and in any process that never does, the records are dropped instead of raising.
 *
 * audit()'s parameters accept the credential NAME, the outcome, the caller and non-value context
 * only (an exception class name, a result count). There is no field a value can ride on, and no
 * call site in this package puts one in detail.
 */
import { declareTarget, log } from "../../tslogger/dist/index.js";

export const AUDIT_TARGET = "tssecrets";
declareTarget(AUDIT_TARGET);

const WARNING_OUTCOMES: ReadonlySet<string> = new Set([
  "not_found", "error", "backend_unavailable", "collection_locked", "denied", "invalid_name",
]);

const PACKAGE_DIR = new URL(".", import.meta.url).pathname;

/**
 * 'file:function' of the first stack frame outside this package, the code that called the
 * tssecrets function. Called synchronously at the top of each public function, before any await,
 * so the frames are intact.
 */
export function captureCaller(): string {
  const frames = (new Error().stack ?? "").split("\n").slice(1);
  for (const frame of frames) {
    const match = /at\s+(?:(.+?)\s+\()?(?:file:\/\/)?(.+?):\d+:\d+\)?$/.exec(frame.trim());
    if (!match) continue;
    const file = match[2] ?? "";
    if (file.startsWith(PACKAGE_DIR) || file.startsWith("node:")) continue;
    const base = file.split("/").pop() ?? file;
    return `${base.replace(/\.[cm]?[jt]s$/, "")}:${(match[1] ?? "anonymous").trim()}`;
  }
  return "unknown:unknown";
}

export interface AuditFields {
  readonly event: string;
  readonly name: string;
  readonly outcome: string;
  readonly caller: string;
  readonly durationMs?: number;
  /** Non-value context only: an exception class name or a result count. */
  readonly detail?: string;
}

export function audit(fields: AuditFields): void {
  const parts = [`event=${fields.event}`, `name=${fields.name}`, `outcome=${fields.outcome}`, `caller=${fields.caller}`];
  if (fields.durationMs !== undefined) parts.push(`duration_ms=${fields.durationMs}`);
  if (fields.detail) parts.push(`detail=${fields.detail}`);
  log(parts.join(" "), WARNING_OUTCOMES.has(fields.outcome) ? "warning" : "info", { target: AUDIT_TARGET });
}
