import { projectColor } from '../threads/threadAppearance'
import { readRosterByProject, readWorkingByProject } from './rosterViews'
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
function readProjectRows(captures: SynapseCaptures): readonly { project_path: string; display_name: string | null; project_color?: string }[] {
  const list = (captures.projects as Record<string, unknown>).list as { projects?: readonly { project_path: string; display_name: string | null; project_color?: string }[] } | undefined
  return list?.projects ?? []
}

/**
 * The projects whose served working-roster response returned seats, in served order. Name and color come from the served
 * project row; the active count is that response's served `returned`; the per-group counts are the served group counts
 * of the project's full roster response. A project the working-roster slice does not carry is not served and is not listed.
 */
export function readActiveProjects(captures: SynapseCaptures): ProjectRow[] {
  const served = readProjectRows(captures)
  const all = readRosterByProject(captures)
  const active: ProjectRow[] = []
  for (const [project_path, response] of Object.entries(readWorkingByProject(captures) ?? {})) {
    if (!response.returned) continue
    const row = served.find(project => project.project_path === project_path)
    active.push({
      project_path,
      display_name: row?.display_name ?? null,
      project_color: row?.project_color ?? projectColor(project_path.split('/').pop() ?? project_path),
      active_agents: response.returned,
      group_counts: all?.[project_path]?.group_counts ?? response.group_counts ?? [],
    })
  }
  return active
}

/** The projects whose roster was served but whose working roster the capture does not carry: their working agents are unknown, not zero. */
export function readUnservedWorkingProjects(captures: SynapseCaptures): string[] {
  const working = readWorkingByProject(captures)
  if (working === null) return []
  return Object.keys(readRosterByProject(captures) ?? {}).filter(project_path => !(project_path in working))
}
