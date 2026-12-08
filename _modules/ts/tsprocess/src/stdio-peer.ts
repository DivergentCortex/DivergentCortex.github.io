import fs from "node:fs";
import { joinPath } from "../../tspaths/dist/index.js";
import { inspectProcess, ProcessInspectionError, sameProcess } from "./identity.js";
import type { ProcessIdentity } from "./identity.js";
import { execFileWithInput } from "./input.js";

/** The client owning both peer endpoints and the verified path to it. */
export interface StdioClient {
  readonly host: ProcessIdentity;
  readonly chain: readonly ProcessIdentity[];
}

/** A descriptor's link target and its access mode (O_RDONLY, O_WRONLY or O_RDWR). */
interface Endpoint {
  readonly link: string;
  readonly mode: number;
}

const ACCESS_MODE_MASK = fs.constants.O_RDONLY | fs.constants.O_WRONLY | fs.constants.O_RDWR;
// Python os.defpath on Linux; the helper never inherits the caller's PATH.
const DEFAULT_PATH = "/bin:/usr/bin";

// Python compares endpoint tuples by value; JavaScript objects compare by reference.
function endpointKey(endpoint: Endpoint): string {
  return `${endpoint.link}\0${endpoint.mode}`;
}

function sameEndpoints(a: readonly Endpoint[], b: readonly Endpoint[]): boolean {
  return a.length === b.length && a.every((item, index) => endpointKey(item) === endpointKey(b[index]!));
}

function descriptor(pid: number, fd: number): Endpoint {
  const root = joinPath("/proc", String(pid));
  try {
    const link = fs.readlinkSync(joinPath(root, "fd", String(fd)));
    const info = fs.readFileSync(joinPath(root, "fdinfo", String(fd)), "utf8").split(/\r?\n/);
    const flagsLine = info.find((line) => line.startsWith("flags:"));
    const flagsText = flagsLine?.split(/\s+/)[1];
    if (flagsText === undefined || !/^[0-7]+$/.test(flagsText)) throw new Error("flags");
    return { link, mode: parseInt(flagsText, 8) & ACCESS_MODE_MASK };
  } catch {
    throw new ProcessInspectionError("Stdio descriptor evidence is unavailable.");
  }
}

async function socketPeers(): Promise<Map<number, number>> {
  // ss reads the kernel's Unix socket diagnostics; no process argv or environment.
  const result = await execFileWithInput("ss", ["-xneH"], {
    timeoutMs: 5000, stdin: "", env: { PATH: DEFAULT_PATH }, maxOutputBytes: 8 * 1024 * 1024,
  });
  if (result.code !== 0 || result.failure !== undefined) {
    throw new ProcessInspectionError("Unix socket peer evidence is unavailable.");
  }
  const peers = new Map<number, number>();
  for (const line of result.stdout.split(/\r?\n/)) {
    const fields = line.split(/\s+/).filter((field) => field.length > 0);
    if (fields.length >= 8 && fields[0] === "u_str" && fields[1] === "ESTAB") {
      const local = Number(fields[5]);
      const peer = Number(fields[7]);
      if (Number.isInteger(local) && Number.isInteger(peer)) peers.set(local, peer);
    }
  }
  return peers;
}

function opposite(endpoint: Endpoint, peers: ReadonlyMap<number, number>): Endpoint {
  const { link, mode } = endpoint;
  if (/^pipe:\[\d+\]$/.test(link) && (mode === fs.constants.O_RDONLY || mode === fs.constants.O_WRONLY)) {
    return { link, mode: mode === fs.constants.O_RDONLY ? fs.constants.O_WRONLY : fs.constants.O_RDONLY };
  }
  const match = /^socket:\[(\d+)\]$/.exec(link);
  if (match) {
    const peer = peers.get(Number(match[1]));
    if (peer) return { link: `socket:[${peer}]`, mode: fs.constants.O_RDWR };
  }
  throw new ProcessInspectionError("Stdio transport has no verified local peer.");
}

function ownsEndpoints(pid: number, wanted: ReadonlySet<string>): boolean {
  const found = new Set<string>();
  let entries: string[];
  try {
    entries = fs.readdirSync(joinPath("/proc", String(pid), "fd"));
  } catch {
    throw new ProcessInspectionError("Ancestor descriptors are inaccessible.");
  }
  for (const name of entries) {
    let endpoint: Endpoint;
    try {
      endpoint = descriptor(pid, Number(name));
    } catch (error: unknown) {
      // Other descriptors may close while enumerating; required endpoints
      // must still be observed and are rechecked before accepting the host.
      if (error instanceof ProcessInspectionError) continue;
      throw error;
    }
    if (wanted.has(endpointKey(endpoint))) found.add(endpointKey(endpoint));
  }
  return found.size === wanted.size;
}

export interface InspectStdioClientOptions {
  readonly parentTransport?: boolean;
  readonly maxDepth?: number;
}

/**
 * Find the actual local stdio client through pipes or Unix socket pairs.
 *
 * The invoking process must inherit MCP stdio. A controlled helper may select
 * its actual OS parent's transport with parentTransport=true (PowerShell may
 * interpose pipes on a native child's streams). Both opposite endpoints must be
 * owned by one ancestor in this OS account. Wrappers sharing the server's ends
 * are skipped. Unsupported, incomplete or changed evidence fails closed.
 * No PID, provider, executable name, agent name or token is accepted as proof.
 * Port of pyprocess inspect_stdio_client. Async because the Unix socket diagnostics
 * run through tsprocess execFileWithInput, which resolves on a Promise.
 */
export async function inspectStdioClient(options: InspectStdioClientOptions = {}): Promise<StdioClient> {
  const maxDepth = options.maxDepth ?? 64;
  const parentTransport = options.parentTransport ?? false;
  if (typeof maxDepth !== "number" || !Number.isSafeInteger(maxDepth) || maxDepth <= 0) {
    throw new RangeError("Ancestry depth must be a positive integer.");
  }
  if (typeof parentTransport !== "boolean") throw new TypeError("Parent transport selection must be boolean.");
  const realUid = process.getuid!();
  const effectiveUid = process.geteuid!();
  let current = inspectProcess(process.pid);
  const chain: ProcessIdentity[] = [current];
  if (parentTransport) {
    current = inspectProcess(current.ppid);
    chain.push(current);
  }
  const owner = current;
  if (owner.bootId !== chain[0]!.bootId || owner.pidNamespace !== chain[0]!.pidNamespace) {
    throw new ProcessInspectionError("Stdio transport crosses the supported OS boundary.");
  }
  if (owner.realUid !== realUid || owner.effectiveUid !== effectiveUid) {
    throw new ProcessInspectionError("Stdio transport owner differs from this OS account.");
  }
  const endpoints = [descriptor(owner.pid, 0), descriptor(owner.pid, 1)];
  const peers = endpoints.some((item) => item.link.startsWith("socket:")) ? await socketPeers() : new Map<number, number>();
  const wanted = new Set(endpoints.map((item) => endpointKey(opposite(item, peers))));
  if (wanted.size !== 2) throw new ProcessInspectionError("Stdio requires two distinct peer endpoints.");
  for (let depth = 0; depth < maxDepth; depth += 1) {
    const parent = inspectProcess(current.ppid);
    if (parent.realUid !== realUid || parent.effectiveUid !== effectiveUid
        || parent.bootId !== current.bootId || parent.pidNamespace !== current.pidNamespace) {
      throw new ProcessInspectionError("Stdio client crosses the supported OS boundary.");
    }
    chain.push(parent);
    if (ownsEndpoints(parent.pid, wanted)) {
      if (!sameEndpoints(endpoints, [descriptor(owner.pid, 0), descriptor(owner.pid, 1)])) {
        throw new ProcessInspectionError("Stdio descriptors changed during attribution.");
      }
      if (peers.size > 0) {
        const latestPeers = await socketPeers();
        const latest = new Set(endpoints.map((item) => endpointKey(opposite(item, latestPeers))));
        if (latest.size !== wanted.size || ![...latest].every((key) => wanted.has(key))) {
          throw new ProcessInspectionError("Stdio peer relationship changed.");
        }
      }
      if (!ownsEndpoints(parent.pid, wanted)) throw new ProcessInspectionError("Stdio client descriptors changed.");
      for (const item of chain) {
        if (!sameProcess(inspectProcess(item.pid), item)) {
          throw new ProcessInspectionError("Stdio process relationship changed.");
        }
      }
      return { host: parent, chain: Object.freeze([...chain]) };
    }
    current = parent;
    if (current.ppid <= 0) break;
  }
  throw new ProcessInspectionError("No verified ancestor owns both stdio peer endpoints.");
}
