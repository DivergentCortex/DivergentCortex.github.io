/**
 * The grouped-read captures in config/data/post_api, imported one top-level key at a time so only the slices the
 * pop-outs read are bundled. Records keep the capture's own keys and values.
 */
import {
  capture as agentsRunRecord,
  readiness,
  readiness_by_project,
  roster,
  roster_by_project,
  scoreboard,
  tokens,
  tokens_by_project,
} from '../../config/data/post_api/agents.json'
import { capture as projectsRunRecord, list as projectList } from '../../config/data/post_api/projects.json'
import { capture as fleetRunRecord, decisions } from '../../config/data/post_api/fleet.json'
import type { SynapseCaptures } from './slices'

export const postApiCaptures: SynapseCaptures = {
  agents: { roster, roster_by_project, readiness, readiness_by_project, scoreboard, tokens, tokens_by_project },
  projects: { list: projectList },
  tasks: {},
  messages: {},
  sessions: {},
  fleet: { decisions },
}

/** The run stamp each capture file records for itself, keyed by capture file name without its extension. */
export const postApiRuns: Readonly<Record<string, string>> = {
  agents: agentsRunRecord.run,
  projects: projectsRunRecord.run,
  fleet: fleetRunRecord.run,
}

interface ServedProject { project_path: string; display_name: string | null }

/** The served `display_name` of one project in `projects.list`, looked up by `project_path`. Null when the capture does not list it. */
export function readProjectDisplayName(project_path: string | null): string | null {
  const projects = (projectList as unknown as { projects: readonly ServedProject[] }).projects
  return projects.find(project => project.project_path === project_path)?.display_name ?? null
}
