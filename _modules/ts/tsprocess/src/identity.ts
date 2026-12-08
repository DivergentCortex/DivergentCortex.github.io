import fs from "node:fs";
import { log } from "../../tslogger/dist/index.js";
import { joinPath } from "../../tspaths/dist/index.js";

/** A process instance, not a credential or a caller-selected Synapse identity. */
export interface ProcessIdentity {
  readonly bootId: string;
  readonly pidNamespace: string;
  readonly pid: number;
  readonly startTicks: number;
  readonly ppid: number;
  readonly realUid: number;
  readonly effectiveUid: number;
}

/** Kernel ancestry evidence without requiring a namespace handle for each ancestor. */
export interface ProcessLink {
  readonly pid: number;
  readonly startTicks: number;
  readonly ppid: number;
  readonly realUid: number;
  readonly effectiveUid: number;
}

/**
 * True for a ProcessIdentity, false for a ProcessLink. Python tells them apart with isinstance
 * on two dataclasses; these are structural interfaces, so the namespace evidence is the tell.
 */
export function isProcessIdentity(value: ProcessIdentity | ProcessLink): value is ProcessIdentity {
  return "bootId" in value;
}

/**
 * Value equality of two process records of the same kind; a ProcessIdentity never equals a
 * ProcessLink. Python gets this from dataclass `==`; JavaScript objects compare by reference.
 */
export function sameProcess(a: ProcessIdentity | ProcessLink, b: ProcessIdentity | ProcessLink): boolean {
  if (isProcessIdentity(a) !== isProcessIdentity(b)) return false;
  if (isProcessIdentity(a) && isProcessIdentity(b) && (a.bootId !== b.bootId || a.pidNamespace !== b.pidNamespace)) {
    return false;
  }
  return a.pid === b.pid && a.startTicks === b.startTicks && a.ppid === b.ppid
    && a.realUid === b.realUid && a.effectiveUid === b.effectiveUid;
}

/** OS evidence is unavailable or changed; callers must refuse attribution. */
export class ProcessInspectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** The OS confirms this process is absent or has exited. */
export class ProcessNotRunning extends ProcessInspectionError {}

const MISSING = new Set(["ENOENT", "ESRCH"]);

function errnoCode(error: unknown): string | undefined {
  return error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : undefined;
}

function readStat(root: string): { ppid: number; startTicks: number } {
  const raw = fs.readFileSync(joinPath(root, "stat"), "utf8");
  const end = raw.lastIndexOf(")");
  if (end < 0) throw new ProcessInspectionError("OS process status is malformed.");
  // Fields after comm begin with state (3); PPID is 4, starttime is 22.
  const fields = raw.slice(end + 1).trim().split(/\s+/);
  if (["Z", "X", "x"].includes(fields[0] ?? "")) throw new ProcessNotRunning("Process has exited.");
  const ppid = Number(fields[1]);
  const startTicks = Number(fields[19]);
  if (!Number.isInteger(ppid) || !Number.isInteger(startTicks)) throw new ProcessInspectionError("OS process evidence is malformed.");
  return { ppid, startTicks };
}

/**
 * Read Linux procfs evidence consistently (stat read twice and compared); never
 * consults argv or environment. Port of pyprocess inspect_process.
 */
export function inspectProcess(pid: number): ProcessIdentity {
  if (!Number.isSafeInteger(pid) || pid <= 0) throw new RangeError("Process ID must be a positive integer.");
  try {
    if (process.platform === "win32" || !fs.existsSync("/proc/self/stat")) {
      throw new ProcessInspectionError("Process inspection requires Linux procfs.");
    }
    const root = joinPath("/proc", String(pid));
    const first = readStat(root);
    const uids = /^Uid:\s+(\d+)\s+(\d+)/m.exec(fs.readFileSync(joinPath(root, "status"), "utf8"));
    const bootId = fs.readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim();
    const pidNamespace = fs.readlinkSync(joinPath(root, "ns", "pid"));
    const second = readStat(root);
    if (first.ppid !== second.ppid || first.startTicks !== second.startTicks) {
      throw new ProcessInspectionError("Process changed during inspection.");
    }
    if (!uids || !bootId || !pidNamespace || first.startTicks <= 0) {
      throw new ProcessInspectionError("Incomplete OS process evidence.");
    }
    return { bootId, pidNamespace, pid, startTicks: first.startTicks, ppid: first.ppid, realUid: Number(uids[1]), effectiveUid: Number(uids[2]) };
  } catch (error: unknown) {
    if (error instanceof ProcessInspectionError) {
      log(`Process inspection refused: ${error.name}`, "warning");
      throw error;
    }
    const code = errnoCode(error);
    if (code !== undefined && MISSING.has(code)) {
      // Missing boot/namespace evidence is not proof that the PID exited.
      try {
        fs.readFileSync(joinPath("/proc", String(pid), "stat"), "utf8");
      } catch (probe: unknown) {
        const probeCode = errnoCode(probe);
        if (probeCode !== undefined && MISSING.has(probeCode)) {
          log("Process inspection refused: ProcessNotRunning", "warning");
          throw new ProcessNotRunning("Process is no longer running.");
        }
      }
      log("Process inspection refused: evidence incomplete", "warning");
      throw new ProcessInspectionError("OS process evidence is incomplete.");
    }
    log(`Process inspection refused: code=${code ?? "UNKNOWN"}`, "warning");
    throw new ProcessInspectionError("OS process evidence is inaccessible.");
  }
}

/**
 * Read and recheck birth/parent/owner; this is not a complete host identity.
 * Port of pyprocess inspect_process_link.
 */
export function inspectProcessLink(pid: number): ProcessLink {
  if (!Number.isSafeInteger(pid) || pid <= 0) throw new RangeError("Process ID must be a positive integer.");
  const root = joinPath("/proc", String(pid));
  try {
    const first = readStat(root);
    const uids = /^Uid:\s+(\d+)\s+(\d+)/m.exec(fs.readFileSync(joinPath(root, "status"), "utf8"));
    if (!uids) throw new ProcessInspectionError("Process relationship evidence is unavailable.");
    const result: ProcessLink = {
      pid, startTicks: first.startTicks, ppid: first.ppid, realUid: Number(uids[1]), effectiveUid: Number(uids[2]),
    };
    const second = readStat(root);
    if (first.ppid !== second.ppid || first.startTicks !== second.startTicks) {
      throw new ProcessInspectionError("Process relationship changed.");
    }
    return result;
  } catch (error: unknown) {
    // The caller owns the refusal record; logging here as well would log and rethrow one failure.
    if (error instanceof ProcessInspectionError) throw error;
    throw new ProcessInspectionError("Process relationship evidence is unavailable.");
  }
}
