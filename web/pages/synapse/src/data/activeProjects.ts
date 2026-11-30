import { projectColor } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { readProjectList, readViewReads } from './postApi'
import { readRosterByProject } from './rosterViews'
import type { AgentRow } from '../boards/FleetBoard'

/** One project the Watch strip and the lanes show, from the served project list, with the served group counts of that project's roster and the identity colour token for its served name. */
export interface ProjectRow {
  project_path: string
  display_name: string | null
  active_agents: number | null
  project_color: string
  group_counts: readonly { activity_group: string; count: number }[]
  /** The agents that project's roster serves (`items`), in served order. */
  agents: readonly AgentRow[]
}

/**
 * The projects the capture read the board for (a roster read per project), in the order `projects?view=list` serves
 * them, each with its served `display_name` and `active_agents` and its roster's served group counts and agents. The service's
 * active-project list (`list_active`) is not in the capture. Null when the capture holds no project list.
 */
export function readActiveProjects(): readonly ProjectRow[] | null {
  const list = readProjectList()
  if (list.length === 0 && readViewReads('projects', 'list').length === 0) return null
  const roster = readRosterByProject()
  return list.filter(project => roster[project.project_path] !== undefined).map(project => ({
    project_path: project.project_path,
    display_name: project.display_name,
    active_agents: project.active_agents ?? null,
    project_color: projectColor(project.display_name ?? project.project_path),
    group_counts: roster[project.project_path]?.group_counts ?? [],
    agents: roster[project.project_path]?.items ?? [],
  }))
}
