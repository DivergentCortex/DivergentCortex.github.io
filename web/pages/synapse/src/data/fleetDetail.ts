import type { AgentRow } from '../boards/FleetBoard'
import { postApiCaptures } from './postApi'
import { readAgentDetails, readOnlineRoster, readRosterByProject, type AgentDetail } from './rosterViews'

const details = readAgentDetails(postApiCaptures)

/** One seat's served roster row, looked up by `agent_id` in the captured online roster and then in each captured project roster. */
export function readSeatRow(agent_id: string): AgentRow | null {
  const online = readOnlineRoster(postApiCaptures).items.find(item => item.agent_id === agent_id)
  if (online) return online
  for (const project of Object.values(readRosterByProject(postApiCaptures) ?? {})) {
    const row = project.items.find(item => item.agent_id === agent_id)
    if (row) return row
  }
  return null
}

/** The captured token, readiness and owned-task responses for one seat, or null when the capture holds none of them. */
export function readSeatDetail(agent_id: string): AgentDetail | null {
  return details[agent_id] ?? null
}
