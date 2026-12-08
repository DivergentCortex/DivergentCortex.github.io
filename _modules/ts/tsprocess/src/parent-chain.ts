import fs from "node:fs";
import { joinPath } from "../../tspaths/dist/index.js";
import { inspectProcess, ProcessInspectionError, sameProcess } from "./identity.js";
import type { ProcessIdentity } from "./identity.js";

/** Same bound as pyprocess inspect_parent_chain. */
const DEFAULT_MAX_DEPTH = 64;

/** The real and effective uid of a process, read from its status file. */
function ownerOf(pid: number): [number, number] {
  const status = fs.readFileSync(joinPath("/proc", String(pid), "status"), "utf8");
  const match = /^Uid:\s+(\d+)\s+(\d+)/m.exec(status);
  if (!match) throw new RangeError("Uid line is missing.");
  return [Number(match[1]), Number(match[2])];
}

/**
 * Derive this process's actual ancestors within its own OS account, never from input. The nearest
 * parent comes first. The walk ends at the first ancestor owned by a different account or at pid 1's
 * parent. A bound exceeded, a cycle, a parent that moved while being read, an unreadable owner and
 * an ancestor on another boot or pid namespace each refuse with a ProcessInspectionError, so an
 * ancestry that cannot be proven is never returned short.
 *
 * Port of pyprocess inspect_parent_chain.
 */
export function inspectParentChain(options: { readonly maxDepth?: number } = {}): readonly ProcessIdentity[] {
  const maxDepth = options.maxDepth ?? DEFAULT_MAX_DEPTH;
  if (!Number.isInteger(maxDepth) || maxDepth <= 0) throw new RangeError("Ancestry depth must be a positive integer.");
  let current = inspectProcess(process.pid);
  const chain: ProcessIdentity[] = [];
  const seen = new Set<number>([current.pid]);
  while (current.ppid > 0) {
    if (chain.length >= maxDepth) throw new ProcessInspectionError("Process ancestry exceeds the inspection bound.");
    if (seen.has(current.ppid)) throw new ProcessInspectionError("Process ancestry contains a cycle.");
    let owner: [number, number];
    try {
      owner = ownerOf(current.ppid);
    } catch {
      throw new ProcessInspectionError("Ancestor ownership evidence is unavailable.");
    }
    if (owner[0] !== process.getuid!() || owner[1] !== process.geteuid!()) {
      if (!sameProcess(inspectProcess(current.pid), current)) {
        throw new ProcessInspectionError("Process relationship changed during inspection.");
      }
      break;
    }
    const parent = inspectProcess(current.ppid);
    if (!sameProcess(inspectProcess(current.pid), current)) {
      throw new ProcessInspectionError("Process relationship changed during inspection.");
    }
    if (parent.bootId !== current.bootId || parent.pidNamespace !== current.pidNamespace) {
      throw new ProcessInspectionError("Process ancestry crosses an unsupported OS boundary.");
    }
    chain.push(parent);
    seen.add(parent.pid);
    current = parent;
  }
  return chain;
}
