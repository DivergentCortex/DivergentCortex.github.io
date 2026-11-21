import agents from '../../config/agents.json'
import fleet from '../../config/fleet.json'
import help from '../../config/help.config.json'
import popouts from '../../config/legacy.popouts.json'
import strings from '../../config/legacy.strings.json'
import messages from '../../config/messages.json'
import projects from '../../config/projects.json'
import sessions from '../../config/sessions.json'
import tasks from '../../config/tasks.json'
import capturedAgents from '../../config/data/post_api/agents.json'
import capturedFleet from '../../config/data/post_api/fleet.json'
import type { SynapseCaptures } from './slices'

/** Local captures have the same response fields as the corresponding live reads. */
export const showcaseCaptures: SynapseCaptures = {
  agents: { ...agents, scoreboard: capturedAgents.scoreboard },
  fleet: { ...fleet, health: capturedFleet.health, services: capturedFleet.services, decisions: capturedFleet.decisions },
  messages, projects, sessions, tasks,
}

/** Page copy and presentation configuration remain separate from API responses. */
export const showcasePageConfig = { help, popouts, strings }
