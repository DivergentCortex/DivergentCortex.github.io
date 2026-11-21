import { showcaseCaptures } from '../../data/showcaseData'
import { readRosterViews, rosterViewKey } from '../../data/rosterViews'
import type { RosterAgent } from '../types'

/** The agents a task can be reassigned to: the supplied roster response for the task's project, none when no response is supplied. */
export function readProjectAgents(project_path: string): readonly RosterAgent[] {
  const view = readRosterViews(showcaseCaptures)[rosterViewKey('all', project_path)]
  return view ? view.groups.flatMap(group => group.items) : []
}
