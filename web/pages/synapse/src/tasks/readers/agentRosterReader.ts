import { readRosterByProject } from '../../data/rosterViews'
import type { RosterAgent } from '../types'

/** The seats in the task's project's served roster response; none when the capture holds no roster for it. */
export function readProjectAgents(project_path: string): readonly RosterAgent[] {
  return (readRosterByProject()[project_path]?.items ?? []) as readonly RosterAgent[]
}
