import { showcaseCaptures } from '../../data/showcaseData'
import { onlineRosterViews, readOnlineRoster, rosterViewKey } from '../../data/rosterViews'
import type { RosterAgent } from '../types'

/** The agents a task can be handed to: the online roster's seats for the task's project, none when the roster holds none. */
export function readProjectAgents(project_path: string): readonly RosterAgent[] {
  const view = onlineRosterViews(readOnlineRoster(showcaseCaptures), new Map<string, string | null>())[rosterViewKey('all', project_path)]
  return view ? view.groups.flatMap(group => group.items) : []
}
