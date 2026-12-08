/**
 * Read-only, policy-free process inventory readers (tmux panes, ps tree).
 *
 * Port of py/pyprocess/inventory.py. Each reader reports what the system said and nothing more.
 * Absence, ambiguity and liveness are decisions for the caller: an unavailable inventory is never
 * returned as an empty one. Command execution goes through execFileWithInput with the caller's
 * explicit environment and deadline; nothing is retried.
 */
import { log } from "../../tslogger/dist/index.js";
import { execFileWithInput } from "./input.js";
import { ProcessError, ProcessTimeout } from "./managed-types.js";

export type TmuxInventoryState = "listed" | "server_not_running" | "socket_missing" | "unavailable" | "malformed";

/** One pane of the default tmux server. */
export interface TmuxPane {
  readonly panePid: number;
  readonly paneDead: boolean;
  readonly sessionName: string;
}

/**
 * Result of one `tmux list-panes -a` read.
 *
 * state:
 * - listed: the command succeeded and every row parsed; panes may be empty.
 * - server_not_running: exit 1 with stderr starting "no server running on ".
 * - socket_missing: tmux could not connect because the socket file does not exist
 *   ("error connecting" with "No such file or directory", never "Permission denied").
 * - unavailable: any other nonzero exit. Not evidence of absence.
 * - malformed: the command succeeded but a row did not parse; malformedRow is its 1-based
 *   number. Not evidence of absence.
 * detail carries at most 200 characters of tmux stderr for diagnostics.
 */
export interface TmuxPaneInventory {
  readonly state: TmuxInventoryState;
  readonly panes: readonly TmuxPane[];
  readonly returncode: number;
  readonly detail: string;
  readonly malformedRow: number | null;
}

/**
 * Result of one `ps -eo pid=,ppid=,comm=` read.
 *
 * rows maps pid to [ppid, comm] when the command succeeded, else null. A null tree is an
 * unavailable inventory, never an empty one.
 */
export interface ProcessTree {
  readonly rows: ReadonlyMap<number, readonly [ppid: number, comm: string]> | null;
  readonly returncode: number;
  readonly detail: string;
}

export interface InventoryOptions {
  /** The complete command environment (PATH and any TMUX_TMPDIR the caller relies on); nothing is inherited. */
  readonly env: Readonly<Record<string, string>>;
  readonly timeoutSeconds: number;
}

// pane_pid and pane_dead first, so a session name containing the separator still parses.
// Printable ASCII: outside a UTF-8 terminal tmux can replace a literal tab with "_".
const TMUX_PANE_FORMAT = "#{pane_pid}|#{pane_dead}|#{session_name}";
const DETAIL_LIMIT = 200;
// The line boundaries Python's str.splitlines() recognizes, built from code points so that no
// line terminator is written literally in this source file.
const LINE_BREAK_CODES = [0x0a, 0x0d, 0x0b, 0x0c, 0x1c, 0x1d, 0x1e, 0x85, 0x2028, 0x2029];
const LINE_BOUNDARY = new RegExp(`${String.fromCharCode(0x0d, 0x0a)}|[${LINE_BREAK_CODES.map((code) => String.fromCharCode(code)).join("")}]`);

function splitLines(text: string): string[] {
  const lines = text.split(LINE_BOUNDARY);
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

interface CommandOutput {
  readonly returncode: number;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Run argv with an explicit environment and a deadline. A launch failure, a timeout or an output
 * overflow throws a ProcessError; a nonzero exit is returned for the caller to interpret. Neither
 * the arguments nor the output enter an error.
 */
async function runCommand(argv: readonly [string, ...string[]], options: InventoryOptions): Promise<CommandOutput> {
  const { env, timeoutSeconds } = options;
  if (typeof timeoutSeconds !== "number" || !Number.isFinite(timeoutSeconds) || timeoutSeconds <= 0) {
    throw new RangeError("Process deadline must be finite and positive.");
  }
  if (typeof env !== "object" || env === null || Array.isArray(env)) {
    throw new TypeError("Inventory environment must be supplied explicitly.");
  }
  const result = await execFileWithInput(argv[0], argv.slice(1), { timeoutMs: timeoutSeconds * 1000, stdin: "", env });
  if (result.failure === "timeout") throw new ProcessTimeout("Command exceeded its configured deadline.");
  if (result.failure === "output-limit") throw new ProcessError("Command exceeded its configured output limit.");
  if (result.failure !== undefined) throw new ProcessError("Command could not be started.");
  return { returncode: result.code, stdout: result.stdout, stderr: result.stderr };
}

function absenceState(returncode: number, stderr: string): TmuxInventoryState {
  if (returncode === 1 && stderr.trim().startsWith("no server running on ")) return "server_not_running";
  if (stderr.includes("error connecting") && stderr.includes("No such file or directory")
      && !stderr.includes("Permission denied")) {
    return "socket_missing";
  }
  return "unavailable";
}

function parsePane(line: string): TmuxPane | null {
  const first = line.indexOf("|");
  const second = first < 0 ? -1 : line.indexOf("|", first + 1);
  if (second < 0) return null;
  const pidText = line.slice(0, first);
  const deadText = line.slice(first + 1, second);
  const session = line.slice(second + 1);
  if (!/^[0-9]+$/.test(pidText) || Number(pidText) <= 0) return null;
  if ((deadText !== "0" && deadText !== "1") || session === "") return null;
  return { panePid: Number(pidText), paneDead: deadText === "1", sessionName: session };
}

/**
 * Read every pane of the default tmux server, live and dead.
 *
 * env is the complete tmux environment. A ProcessError (launch failure, output limit) or a
 * ProcessTimeout propagates unchanged.
 */
export async function listTmuxPanes(options: InventoryOptions): Promise<TmuxPaneInventory> {
  log("Tmux pane inventory requested", "debug");
  const result = await runCommand(["tmux", "list-panes", "-a", "-F", TMUX_PANE_FORMAT], options);
  const detail = result.stderr.slice(0, DETAIL_LIMIT);
  if (result.returncode !== 0) {
    const state = absenceState(result.returncode, result.stderr);
    log(`Tmux pane inventory not listed state=${state} exit=${result.returncode}`, "debug");
    return { state, panes: [], returncode: result.returncode, detail, malformedRow: null };
  }
  const panes: TmuxPane[] = [];
  const lines = splitLines(result.stdout);
  for (const [index, line] of lines.entries()) {
    const pane = parsePane(line);
    if (pane === null) {
      log(`Tmux pane inventory malformed row=${index + 1}`, "warning");
      return { state: "malformed", panes: [], returncode: 0, detail, malformedRow: index + 1 };
    }
    panes.push(pane);
  }
  log(`Tmux pane inventory listed panes=${panes.length}`, "debug");
  return { state: "listed", panes, returncode: 0, detail, malformedRow: null };
}

const PROCESS_ROW = /^\s*(\S+)\s+(\S+)\s+(\S.*)$/;
const INTEGER = /^[+-]?[0-9]+$/;

/**
 * Read pid, ppid and comm for every process visible to ps.
 *
 * Rows without three fields are skipped, as the original reader did; a non-integer pid or ppid
 * throws, because a garbled inventory is not a smaller one. A ProcessError propagates unchanged.
 */
export async function processTreeSnapshot(options: InventoryOptions): Promise<ProcessTree> {
  log("Process tree inventory requested", "debug");
  const result = await runCommand(["ps", "-eo", "pid=,ppid=,comm="], options);
  const detail = result.stderr.slice(0, DETAIL_LIMIT);
  if (result.returncode !== 0) {
    log(`Process tree inventory unavailable exit=${result.returncode}`, "debug");
    return { rows: null, returncode: result.returncode, detail };
  }
  const rows = new Map<number, readonly [number, string]>();
  for (const line of splitLines(result.stdout)) {
    const fields = PROCESS_ROW.exec(line);
    if (fields === null) continue;
    if (!INTEGER.test(fields[1]!) || !INTEGER.test(fields[2]!)) {
      throw new RangeError("Process tree inventory held a non-integer pid or ppid.");
    }
    rows.set(Number(fields[1]), [Number(fields[2]), fields[3]!]);
  }
  log(`Process tree inventory listed processes=${rows.size}`, "debug");
  return { rows, returncode: 0, detail };
}
