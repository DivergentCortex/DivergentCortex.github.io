import agents from '../../config/agents.json'
import fleet from '../../config/fleet.json'
import help from '../../config/help.config.json'
import messages from '../../config/messages.json'
import popouts from '../../config/legacy.popouts.json'
import projects from '../../config/projects.json'
import sessions from '../../config/sessions.json'
import strings from '../../config/legacy.strings.json'
import tasks from '../../config/tasks.json'
import type { SynapseCaptures } from './slices'

/** The board reads its display data from the base config JSON files, the one place the site reads. */
export const showcaseCaptures: SynapseCaptures = {
  agents,
  fleet,
  messages,
  projects,
  sessions,
  tasks,
}

/** Page copy and presentation configuration remain separate from API responses. */
export const showcasePageConfig = { help, popouts, strings }
