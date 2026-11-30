import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import { readViewFor, readViewReads } from './postApi'
import type { AgentDetail, AgentReadiness } from './rosterViews'

/** One seat's served roster row, found by `agent_id` in each captured project's `agents?view=roster` response, in file order. */
export function readSeatRow(agent_id: string): AgentRow | null {
  for (const read of readViewReads('agents', 'roster')) {
    const row = (read.response as { items?: readonly AgentRow[] }).items?.find(item => item.agent_id === agent_id)
    if (row) return row
  }
  return null
}

/** The seat's token record and readiness check from its own project's reads, or null when the capture holds neither. */
export function readSeatDetail(agent_id: string, project_path: string | null): AgentDetail | null {
  const tokensResponse = readViewFor<{ items?: readonly AgentTokens[] }>('agents', 'tokens', { project_path })
  const tokens = tokensResponse?.items?.find(item => item.agent_id === agent_id) ?? null
  const readiness = readViewFor<AgentReadiness>('agents', 'readiness', { project_path, agent_id })
  if (!tokens && !readiness) return null
  return { ok: true, agent_id, tokens, readiness, tasks: null }
}
