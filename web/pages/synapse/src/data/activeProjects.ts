import { projectColor } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { readRosterByProject } from './rosterViews'
import type { SynapseCaptures } from './slices'

/** One served `projects.list_active` item, exactly as served. */
interface ServedActiveProject { project_path: string; display_name: string; activity_group: string; seats: number }
interface ServedActiveProjects { items: readonly ServedActiveProject[] }

/** One project the Watch strip and the lanes show: the served active-project item, the served group counts of that project's roster, and the identity colour token for its served name. */
export interface ProjectRow extends ServedActiveProject {
  project_color: string
  group_counts: readonly { activity_group: string; count: number }[]
}

/**
 * The projects the service lists as active, in served order, each with the served group counts of its roster looked up by
 * `project_path`. Null when the capture does not carry `list_active`, which is not the same as a served empty list.
 */
export function readActiveProjects(captures: SynapseCaptures): readonly ProjectRow[] | null {
  const served = (captures.projects as Record<string, unknown>).list_active as ServedActiveProjects | undefined
  if (served === undefined || served === null) return null
  const roster = readRosterByProject(captures)
  return served.items.map(item => ({
    ...item,
    project_color: projectColor(item.display_name),
    group_counts: roster?.[item.project_path]?.group_counts ?? [],
  }))
}
