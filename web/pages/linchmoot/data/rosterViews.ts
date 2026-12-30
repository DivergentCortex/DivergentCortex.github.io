import type { FleetFilter } from '../boards/fleetFilter'
import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import { useLinchMootResponse } from './liveApi'

export interface OnlineRoster {
  ok: boolean
  items: readonly AgentRow[]
  returned?: number
  available?: number
  complete: boolean
}

export interface ProjectRoster extends OnlineRoster {
  group_counts?: readonly { activity_group: Exclude<FleetFilter, 'all' | 'stalled'>; count: number }[]
}

export function useRoster(project_path: string | null, activity: string | null = null, enabled = true) {
  return useLinchMootResponse<ProjectRoster>('agents', 'roster', {
    project_path, activity_group: activity, only_online: activity !== 'offline', page_size: 100,
  }, enabled)
}

type ServedRosterSeat = AgentRow & { persona?: string | null; presentation?: { runtime_client?: string | null } | null }

export function compactSeatName(agent: AgentRow, projectLabel: string | null): string {
  const name = agent.name_agent ?? agent.display_name ?? agent.agent_id
  if (name !== agent.display_name && name !== agent.agent_id) return name
  const projectDisplay = projectLabel?.toLowerCase().replaceAll(' ', '-')
  const projectSlug = agent.project_path?.split('/').at(-1)?.toLowerCase()
  const prefix = [projectDisplay, projectSlug].find(label => label && name.startsWith(`${label}-`))
  const providerSuffix = agent.name_provider && name.endsWith(`-${agent.name_provider}`) ? `-${agent.name_provider}` : ''
  const withoutScope = name.slice(prefix ? prefix.length + 1 : 0, name.length - providerSuffix.length)
  const instanceSuffix = agent.name_instance ? `-${agent.name_instance}` : ''
  return withoutScope && instanceSuffix && withoutScope.endsWith(instanceSuffix)
    ? withoutScope.slice(0, -instanceSuffix.length) || withoutScope
    : withoutScope || name
}

export function presentRosterSeat(row: ServedRosterSeat, projectName: string | null): AgentRow {
  return {
    ...row,
    name_agent: row.name_agent ?? row.persona ?? row.display_name,
    name_instance: row.name_instance ?? (row.instance_no != null ? `i${row.instance_no}` : null),
    name_project: row.name_project ?? projectName,
    name_provider: row.name_provider ?? row.presentation?.runtime_client ?? null,
  }
}

export interface AgentReadiness {
  ok: boolean
  ready: boolean
  reason: string | null
  agent_id: string | null
  reservation_id: number | null
  first_tool_at: string | null
}

export interface AgentDetail {
  ok: boolean
  agent_id: string
  tokens: AgentTokens | null
  readiness: AgentReadiness | null
  tasks: { items: readonly TaskRow[]; returned: number; total: number; complete: boolean; next_page?: number | null } | null
}
