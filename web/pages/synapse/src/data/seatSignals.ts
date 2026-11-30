import type { AgentRow } from '../boards/FleetBoard'
import { readCapturedResponse, readProjectDisplayName, readViewReads } from './postApi'

/** One session the terminal watcher serves (`fleet?view=terminal-inventory` and `terminal-frames`): its terminal movement and tool activity, as served. */
interface WatchedSession {
  agent_id: string
  terminal_movement_state: string | null
  terminal_movement_label: string | null
  tool_activity_state: string | null
  tool_activity_label: string | null
  tool_last_name: string | null
}

/** One seat in the served fleet summary (`fleet?view=summary`, `seats`): the task it holds and that task's status. */
interface SummarySeat { agent_id: string; task_id: number | null; task_status: string | null }

/** One served context row (`agents?view=context&agent_id=`): the share of the window in use and the state of the read. */
interface ContextRow { agent_id: string; context_state: string | null; percent_used: number | null }

/** The roster row as the view serves it, before the card fields are joined on: the served persona and presentation. */
type ServedRosterRow = AgentRow & { persona?: string | null; presentation?: { runtime_client?: string | null } | null }

/** The served signals for every seat, keyed by agent_id. A seat absent from `watched` is one the terminal watcher does not list. */
interface SeatSignals {
  watched: ReadonlyMap<string, WatchedSession>
  seats: ReadonlyMap<string, SummarySeat>
}

/** Index one list of served rows by agent_id; the first read in file order wins, so the primary read stands over a project's capture. */
function indexByAgent<T extends { agent_id: string | null }>(target: Map<string, T>, rows: readonly T[] | undefined): void {
  for (const row of rows ?? []) if (row.agent_id && !target.has(row.agent_id)) target.set(row.agent_id, row)
}

/** Read the watcher's sessions and the summary's seats from every captured project's fleet reads. */
export function readSeatSignals(): SeatSignals {
  const watched = new Map<string, WatchedSession>()
  for (const read of readViewReads('fleet', 'terminal-frames')) indexByAgent(watched, (read.response as { items?: WatchedSession[] } | null)?.items)
  for (const read of readViewReads('fleet', 'terminal-inventory')) indexByAgent(watched, (read.response as { sessions?: WatchedSession[] } | null)?.sessions)
  const seats = new Map<string, SummarySeat>()
  for (const read of readViewReads('fleet', 'summary')) indexByAgent(seats, (read.response as { seats?: SummarySeat[] } | null)?.seats)
  return { watched, seats }
}

/**
 * The card's row for one served roster seat: the roster row with the served signals joined on by agent_id. The name is
 * the served persona and instance, the project its served display name. Terminal and tool rows come from the terminal
 * watcher, the task status from the fleet summary, and the context share from the context view. A seat the watcher does
 * not list is marked unwatched, and the card shows it as not monitored. Nothing is computed; a field nothing serves stays null.
 */
export function withServedSignals(row: AgentRow, signals: SeatSignals): AgentRow {
  const served = row as ServedRosterRow
  const session = signals.watched.get(row.agent_id)
  const seat = signals.seats.get(row.agent_id)
  const context = readCapturedResponse<{ rows?: readonly ContextRow[] }>('agents', 'context', { agent_id: row.agent_id })?.rows?.[0] ?? null
  const contextPercent = context && context.context_state !== 'missing' ? context.percent_used : null
  const task_id = row.activity_reason?.task_id ?? null
  return {
    ...row,
    name_agent: served.persona ?? null,
    name_instance: row.instance_no != null ? `i${row.instance_no}` : null,
    name_project: readProjectDisplayName(row.project_path),
    name_provider: served.presentation?.runtime_client ?? null,
    terminal_watched: session !== undefined,
    terminal_movement_state: session?.terminal_movement_state ?? null,
    terminal_movement_label: session?.terminal_movement_label ?? null,
    tool_activity_state: session?.tool_activity_state ?? null,
    tool_activity_label: session?.tool_activity_label ?? null,
    tool_last_name: session?.tool_last_name ?? null,
    task_status: seat && seat.task_id === task_id ? seat.task_status : null,
    context_used_percent: contextPercent,
    context_used_percent_display: contextPercent === null ? null : `${contextPercent}%`,
  }
}
