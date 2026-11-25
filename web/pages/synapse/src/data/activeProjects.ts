import { projectColor } from '../threads/threadAppearance'
import { isWorking, readRosterByProject, workingCount } from './rosterViews'
import type { SynapseCaptures } from './slices'

/** One project the Watch strip and the lanes show, with the counts its served responses carry. */
export interface ProjectRow {
  project_path: string
  display_name: string | null
  project_color?: string
  active_agents: number | null
  group_counts: readonly { activity_group: string; count: number }[]
}

/** The served project rows (`projects.list`); an absent slice is an empty list. */
function readProjectRows(captures: SynapseCaptures): readonly ProjectRow[] {
  const list = (captures.projects as Record<string, unknown>).list as { projects?: readonly ProjectRow[] } | undefined
  return list?.projects ?? []
}

/**
 * The projects whose served roster response lists a seat in the served working group, in served order.
 * Roster presence alone does not make a project active. Name and color come from the served project row;
 * the working count and the per-group counts are the served group counts of that roster response.
 */
export function readActiveProjects(captures: SynapseCaptures): ProjectRow[] {
  const served = readProjectRows(captures)
  const active: ProjectRow[] = []
  for (const [project_path, response] of Object.entries(readRosterByProject(captures) ?? {})) {
    if (!response.items.some(isWorking)) continue
    const row = served.find(project => project.project_path === project_path)
    active.push({
      project_path,
      display_name: row?.display_name ?? null,
      project_color: row?.project_color ?? projectColor(project_path.split('/').pop() ?? project_path),
      active_agents: workingCount(response),
      group_counts: response.group_counts ?? [],
    })
  }
  return active
}
