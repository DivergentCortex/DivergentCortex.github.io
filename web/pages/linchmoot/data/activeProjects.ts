import { useQueries } from '@tanstack/react-query'
import { projectColor } from '@/core/components/ProjectMark'
import { fetchResponse } from '@/core/runtime/useApiRows'
import type { FleetFilter } from '../boards/fleetFilter'
import type { AgentRow } from '../boards/FleetBoard'
import { linchmootRequest, useProjectRegistry } from './liveApi'
import { presentRosterSeat, type ProjectRoster } from './rosterViews'

export interface ProjectRow {
  project_path: string
  display_name: string | null
  active_agents: number | null
  project_color: string
  group_counts: readonly { activity_group: Exclude<FleetFilter, 'all' | 'stalled'>; count: number }[]
  agents: readonly AgentRow[]
}

export function useActiveProjects() {
  const registry = useProjectRegistry()
  const projects = (registry.data?.projects ?? []).filter(project => (project.active_agents ?? 0) > 0)
  const rosterReads = useQueries({ queries: projects.map(project => {
    const path = linchmootRequest('agents', 'roster', { project_path: project.project_path, only_online: true, page_size: 100 })
    return {
      queryKey: ['api-response', path],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<ProjectRoster>(path, signal),
      refetchInterval: 15000,
      retry: false,
    }
  }) })
  return {
    ...registry,
    rows: registry.data ? projects.map((project, index): ProjectRow => {
      const read = rosterReads[index]
      const roster = read.isError || !read.data?.ok ? null : read.data
      return {
        ...project,
        active_agents: project.active_agents ?? null,
        project_color: projectColor(project.display_name ?? project.project_path),
        group_counts: roster?.group_counts ?? [],
        agents: (roster?.items ?? []).map(agent => presentRosterSeat(agent, project.display_name)),
      }
    }) : null,
  }
}
