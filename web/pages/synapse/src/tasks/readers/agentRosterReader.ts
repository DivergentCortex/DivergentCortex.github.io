import { showcaseCaptures } from '../../data/showcaseData'
import { readRosterViews, rosterViewKey } from '../../data/rosterViews'
import type { RosterAgent } from '../types'

/** The supplied roster response for the task's project; none when the capture holds no roster view for it. */
export function readProjectAgents(project_path: string): readonly RosterAgent[] {
  const view = readRosterViews(showcaseCaptures)[rosterViewKey('all', project_path)]
  return view ? view.groups.flatMap(group => group.items) : []
}
