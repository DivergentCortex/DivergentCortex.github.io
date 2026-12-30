import { useEffect } from 'react'
import { useQueries } from '@tanstack/react-query'
import { fetchResponse, useLiveResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import { OPERATOR_SESSION_PATH } from '../boards/OperatorSession'
import type { AgentRow } from '../boards/FleetBoard'
import { linchmootRequest, useLinchMootResponse } from './liveApi'
import { seatModel, type SeatModel } from './seatModels'

const SIGNAL_POLL_MS = 5000
const CONTEXT_POLL_MS = 15000
const SIGNAL_HISTORY_LIMIT = 8
const PALIMPSEST = '/upstream/palimpsest/api'
const CLAUDE_CONTEXT = `${PALIMPSEST}/agent/context-latest?source=claude_code&session_state=live`
const CODEX_CONTEXT = `${PALIMPSEST}/cli?view=context-sessions&source=codex&limit=100`

type WatchedSession = Pick<AgentRow, 'agent_id' | 'terminal_movement_state' | 'terminal_movement_label' |
  'terminal_movement_value_state' | 'terminal_frame_samples' | 'tool_activity_state' | 'tool_activity_label' |
  'tool_activity_value_state' | 'tool_call_samples' | 'tool_last_name'> & {
  exclusion_reason?: string | null
  terminal_movement_age_seconds?: number | null
  tool_activity_age_seconds?: number | null
}
interface SummarySeat { agent_id: string; task_id: number | null; task_status: string | null }
interface SignalHistoryRow {
  agent_id: string
  terminal_movement_state: string
  tool_activity_state: string
}
interface ContextRow {
  agent_id: string
  context_state: string | null
  percent_used: number | null
  percent_remaining: number | null
  context_window_tokens: number | null
  used_tokens: number | null
  used_tokens_estimated: boolean
}
export interface PaneRow {
  agent_id: string | null
  session: string
  activity: string
  reading_status: string
  context_used_pct: number | null
  context_left_pct: number | null
  weekly_left_pct: number | null
  usage_5h_pct: number | null
  context_window: string | null
  used: string | null
  reading_age_seconds: number | null
  reading_stale_seconds: number | null
  model_displayed: string | null
  effort_displayed: string | null
  harness: string | null
  state: string | null
  generation_hash: string | null
  last_seen_at: string | null
}
interface NativeContext {
  agent_id: string | null
  session_state: string
  used_percentage: number | null
  remaining_percentage: number | null
  model_context_window?: number | null
  context_window_size?: number | null
  total_tokens?: number | null
}
interface ContextReading {
  percent: number
  remaining: boolean
  window: number | string | null
  used: number | string | null
  estimated?: boolean
  source: string
}

function contextReading(
  usedPercent: number | null, remainingPercent: number | null, window: ContextReading['window'],
  used: ContextReading['used'], source: string, estimated = false,
): ContextReading | undefined {
  const percent = usedPercent ?? remainingPercent
  return percent == null ? undefined : { percent, remaining: usedPercent == null, window, used, estimated, source }
}

function signalSample(state: string): 0 | 1 | null {
  return state === 'fresh' ? 1 : state === 'stale' ? 0 : null
}

export function useTerminalPanes(projectPath: string | null, enabled: boolean) {
  return useLinchMootResponse<{ rows: readonly PaneRow[] }>('fleet', 'terminal-panes', { project_path: projectPath }, enabled, SIGNAL_POLL_MS)
}

export function useSeatSignals(projectPath: string | null, agents: readonly AgentRow[], enabled: boolean) {
  const frames = useLinchMootResponse<{ items: readonly WatchedSession[] }>('fleet', 'terminal-frames', { project_path: projectPath }, enabled, SIGNAL_POLL_MS)
  const inventory = useLinchMootResponse<{ inventory_fresh: boolean; sessions: readonly WatchedSession[] }>('fleet', 'terminal-inventory', undefined, enabled, SIGNAL_POLL_MS)
  const history = useLinchMootResponse<{ items: readonly SignalHistoryRow[] }>(
    'fleet', 'terminal-history', { project_path: projectPath, limit: SIGNAL_HISTORY_LIMIT }, enabled, SIGNAL_POLL_MS,
  )
  const panes = useTerminalPanes(projectPath, enabled)
  const summary = useLinchMootResponse<{ seats: readonly SummarySeat[] }>('fleet', 'summary', { project_path: projectPath }, enabled)
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000, enabled)
  const signedIn = session.data?.authenticated === true && !session.isError
  const agentIds = enabled ? agents.map(agent => agent.agent_id) : []
  const operatorReads = useQueries({ queries: agentIds.map(agentId => {
    const path = linchmootRequest('agents', 'context', { agent_id: agentId })
    return {
      queryKey: ['api-response', path],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<{ ok: boolean; rows: readonly ContextRow[] }>(path, signal),
      enabled: signedIn,
      refetchInterval: CONTEXT_POLL_MS,
      retry: false,
    }
  }) })

  const context = new Map<string, ContextReading>()
  for (const result of operatorReads) {
    if (!signedIn || result.isError || result.data?.ok !== true) continue
    for (const row of result.data.rows) {
      if (row.context_state !== 'fresh') continue
      const reading = contextReading(row.percent_used, row.percent_remaining, row.context_window_tokens, row.used_tokens, 'LinchMoot live seat context', row.used_tokens_estimated)
      if (reading) context.set(row.agent_id, reading)
    }
  }
  const agentsById = new Map(agents.map(agent => [agent.agent_id, agent]))
  const models = new Map<string, SeatModel>()
  const paneRows = new Map<string, PaneRow>()
  for (const row of panes.data?.rows ?? []) {
    if (!row.agent_id) continue
    const seat = agentsById.get(row.agent_id)
    if (!seat || seat.tmux_session !== row.session) continue
    paneRows.set(row.agent_id, row)
    const model = seatModel(seat, row)
    if (model) models.set(row.agent_id, model)
    if (context.has(row.agent_id) || row.activity === 'unknown' || row.reading_status !== 'read') continue
    const reading = contextReading(row.context_used_pct, row.context_left_pct, row.context_window, row.used, 'LinchMoot terminal pane')
    if (reading) context.set(row.agent_id, reading)
  }

  const needsNative = (providers: readonly string[]) => enabled && !panes.pending && agents.some(agent =>
    providers.includes(agent.name_provider ?? '') && !context.has(agent.agent_id))
  const claude = useLiveResponse<{ ok: boolean; rows: readonly NativeContext[] }>(CLAUDE_CONTEXT, CONTEXT_POLL_MS, needsNative(['claude', 'deepseek']))
  const codex = useLiveResponse<{ ok: boolean; rows: readonly NativeContext[] }>(CODEX_CONTEXT, CONTEXT_POLL_MS, needsNative(['codex']))
  const errors = [
    ...(signedIn ? operatorReads.map(result => result.error?.message) : []),
    claude.error?.message,
    codex.error?.message,
  ].filter(Boolean)
  const contextError = [...new Set(errors)].join(' · ')
  useEffect(() => {
    if (enabled && contextError) logError(new Error(contextError), { source: 'LinchMoot Fleet context' })
  }, [enabled, contextError])
  for (const result of [claude, codex]) {
    if (!enabled || result.isError || result.data?.ok !== true) continue
    for (const row of result.data.rows) {
      if (!row.agent_id || !agentsById.has(row.agent_id) || row.session_state !== 'live' || context.has(row.agent_id)) continue
      const reading = contextReading(row.used_percentage, row.remaining_percentage, row.model_context_window ?? row.context_window_size ?? null, row.total_tokens ?? null, 'Palimpsest live session context')
      if (reading) context.set(row.agent_id, reading)
    }
  }

  const watched = new Map<string, WatchedSession>()
  if (inventory.data?.inventory_fresh) {
    for (const row of inventory.data.sessions) if (row.agent_id && !row.exclusion_reason) watched.set(row.agent_id, row)
  }
  for (const row of frames.data?.items ?? []) if (row.agent_id) watched.set(row.agent_id, row)
  const samples = new Map<string, { terminal: Array<0 | 1 | null>; tools: Array<0 | 1 | null> }>()
  // The provider orders readings newest first within each agent. Draw oldest first.
  for (const row of (history.data?.items ?? []).slice().reverse()) {
    if (!agentsById.has(row.agent_id) || !watched.has(row.agent_id)) continue
    const series = samples.get(row.agent_id) ?? { terminal: [], tools: [] }
    series.terminal.push(signalSample(row.terminal_movement_state))
    series.tools.push(signalSample(row.tool_activity_state))
    samples.set(row.agent_id, series)
  }
  return {
    watched,
    samples,
    inventoryAvailable: inventory.data?.inventory_fresh === true || frames.data !== null,
    seats: new Map((summary.data?.seats ?? []).map(seat => [seat.agent_id, seat])),
    context,
    models,
    paneRows,
  }
}

function signalAge(seconds: number | null | undefined): string | null {
  return seconds == null ? null : `${Math.round(seconds)}s ago`
}

export function withServedSignals(row: AgentRow, signals: ReturnType<typeof useSeatSignals>): AgentRow {
  const session = signals.watched.get(row.agent_id)
  const task = signals.seats.get(row.agent_id)
  const history = signals.samples.get(row.agent_id)
  return {
    ...row,
    ...session,
    terminal_frame_samples: history?.terminal ?? session?.terminal_frame_samples ?? row.terminal_frame_samples,
    tool_call_samples: history?.tools ?? session?.tool_call_samples ?? row.tool_call_samples,
    terminal_watched: session ? true : signals.inventoryAvailable ? false : row.terminal_watched,
    terminal_movement_age_display: signalAge(session?.terminal_movement_age_seconds) ?? row.terminal_movement_age_display,
    tool_activity_age_display: signalAge(session?.tool_activity_age_seconds) ?? row.tool_activity_age_display,
    task_status: task && task.task_id === row.activity_reason?.task_id ? task.task_status : row.task_status,
  }
}
