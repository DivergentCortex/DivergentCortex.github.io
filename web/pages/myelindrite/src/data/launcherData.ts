import agentsConfig from '../../config/agents.json'
import projectsConfig from '../../config/projects.json'
import helpConfig from '../../config/help.config.json'
import example from '../../config/data/example/launcher.json'
import capturedAgents from '../../config/data/post_api/agents.json'

export { capturedAgents }
import type { AgentConfig, CardHelp, CardId, LauncherExample } from './types'

/** The three served config files and the example endpoint response, read once and unchanged. */
export const launcherExample = example as unknown as LauncherExample
export const launcher = launcherExample.launcher
export const agents = agentsConfig as unknown as Record<string, AgentConfig>
export const projectNames = projectsConfig as unknown as Record<string, { name?: string }>
export const cardHelp = (helpConfig as unknown as { cards: Record<CardId, CardHelp> }).cards
export const dialogText = (helpConfig as unknown as { dialog: Record<string, string> }).dialog

/** Agent persona as the config names it; the key is shown when the config has none. */
export function agentPersona(key: string): string {
  return agents[key]?.persona ?? key
}

export function agentPlugin(key: string): string {
  return agents[key]?.plugin ?? ''
}
