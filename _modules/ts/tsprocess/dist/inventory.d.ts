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
/**
 * Read every pane of the default tmux server, live and dead.
 *
 * env is the complete tmux environment. A ProcessError (launch failure, output limit) or a
 * ProcessTimeout propagates unchanged.
 */
export declare function listTmuxPanes(options: InventoryOptions): Promise<TmuxPaneInventory>;
/**
 * Read pid, ppid and comm for every process visible to ps.
 *
 * Rows without three fields are skipped, as the original reader did; a non-integer pid or ppid
 * throws, because a garbled inventory is not a smaller one. A ProcessError propagates unchanged.
 */
export declare function processTreeSnapshot(options: InventoryOptions): Promise<ProcessTree>;
