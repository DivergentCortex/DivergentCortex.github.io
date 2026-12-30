import sessionExample from '../config/sessions.json'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { useProjectRegistry } from '../../linchmoot/data/liveApi'
import { presentRosterSeat, useRoster } from '../../linchmoot/data/rosterViews'

export const isShowcaseLauncher = import.meta.env.VITE_SHOWCASE
export const SESSION_HISTORY_REQUEST = '/upstream/palimpsest/api/agent?view=sessions'

export interface SessionRecord {
  provider_session_id: string
  name_agent?: string
  agent_id: string | null
  provider: string | null
  project_path: string | null
  started_at_local: string | null
  ended_at_local: string | null
  attribution_state: string | null
}

export function useSessionHistory() {
  const history = useLiveResponse<{ ok: boolean; rows: readonly SessionRecord[]; returned: number; available: number }>(
    SESSION_HISTORY_REQUEST, 60000, !isShowcaseLauncher,
  )
  if (isShowcaseLauncher) return { data: sessionExample, isError: false, isPending: false, error: null }
  return history
}

export function useLauncherInventory() {
  const roster = useRoster(null)
  const registry = useProjectRegistry()
  const projects = registry.data?.projects ?? []
  const nameProject = (path: string | null) => projects.find(project => project.project_path === path)?.display_name ?? path
  const agents = (roster.data?.items ?? []).map(agent => presentRosterSeat(agent, nameProject(agent.project_path)))
  return { roster, registry, projects, agents, nameProject }
}
