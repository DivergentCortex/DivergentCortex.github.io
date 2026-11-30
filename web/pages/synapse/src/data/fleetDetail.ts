import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import { ONLINE_ROSTER, readCapturedResponse, readViewReads } from './postApi'
import type { AgentDetail, AgentReadiness } from './rosterViews'
import { readSeatSignals, withServedSignals } from './seatSignals'

/** One seat's served roster row, found by `agent_id` in the online roster, then in each captured project's roster, in file order. */
export function readSeatRow(agent_id: string): AgentRow | null {
  const online = readCapturedResponse<{ items?: readonly AgentRow[] }>('agents', 'roster', ONLINE_ROSTER)?.items?.find(item => item.agent_id === agent_id)
  if (online) return withServedSignals(online, readSeatSignals())
  for (const read of readViewReads('agents', 'roster')) {
    const row = (read.response as { items?: readonly AgentRow[] }).items?.find(item => item.agent_id === agent_id)
    if (row) return withServedSignals(row, readSeatSignals())
  }
  return null
}

/**
 * The seat's token record (`agents?view=tokens&agent_id=`) and readiness check (`agents?view=readiness&agent_id=&project_path=`),
 * each the response the capture holds for exactly that request; null when it holds neither.
 */
export function readSeatDetail(agent_id: string, project_path: string | null): AgentDetail | null {
  const tokens = readCapturedResponse<{ items?: readonly AgentTokens[] }>('agents', 'tokens', { agent_id })?.items?.find(item => item.agent_id === agent_id) ?? null
  const readiness = project_path === null ? null : readCapturedResponse<AgentReadiness>('agents', 'readiness', { agent_id, project_path })
  if (!tokens && !readiness) return null
  return { ok: true, agent_id, tokens, readiness, tasks: null }
}
