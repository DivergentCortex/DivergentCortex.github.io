/**
 * The Synapse API captures in config/data/post_api, read as the sampler writes them: one file per route, and under
 * `views` one entry per view holding the request it was read with (`query`), the response as served (`response`), and
 * the same request's responses for the other captured projects (`captures`). Responses are returned exactly as served.
 */
import agentsFile from '../../config/data/post_api/agents.json'
import fleetFile from '../../config/data/post_api/fleet.json'
import projectsFile from '../../config/data/post_api/projects.json'
import threadFile from '../../config/data/post_api/thread.json'

type Query = Readonly<Record<string, unknown>>

/** One response a view holds: the project it was read for (null when the request named none), its request and its response. */
export interface ViewRead { project_path: string | null; query: Query; response: unknown }

interface CapturedView {
  query: Query
  response: unknown
  captures?: readonly { project_path: string; query: Query; response: unknown }[]
}

export type CaptureRoute = 'agents' | 'fleet' | 'projects' | 'thread'

interface CaptureFile { capture?: { run?: string | null }; views: Readonly<Record<string, CapturedView>> }

const files = {
  agents: agentsFile,
  fleet: fleetFile,
  projects: projectsFile,
  thread: threadFile,
} as unknown as Readonly<Record<CaptureRoute, CaptureFile>>

const routes = {
  agents: files.agents.views,
  fleet: files.fleet.views,
  projects: files.projects.views,
  thread: files.thread.views,
} as Readonly<Record<CaptureRoute, Readonly<Record<string, CapturedView>>>>

/** The run stamp a route file records in `capture.run`, null when the file records none. */
export function readCaptureRun(route: string): string | null {
  const run = (files as Readonly<Record<string, CaptureFile | undefined>>)[route]?.capture?.run
  return typeof run === 'string' && run ? run : null
}

/** Every response one view holds, the sampler's primary read first and then each other captured project, in file order. Empty when the file holds no such view. */
export function readViewReads(route: CaptureRoute, view: string): readonly ViewRead[] {
  const captured = routes[route][view]
  if (!captured) return []
  const project_path = typeof captured.query.project_path === 'string' ? captured.query.project_path : null
  return [
    { project_path, query: captured.query, response: captured.response },
    ...(captured.captures ?? []).map(read => ({ project_path: read.project_path, query: read.query, response: read.response })),
  ]
}

/** The response a view holds for a request whose parameters include every given one, such as a project and an agent. Null when no captured request matches. */
export function readViewFor<T>(route: CaptureRoute, view: string, match: Query): T | null {
  const read = readViewReads(route, view).find(candidate => Object.entries(match).every(([key, value]) => candidate.query[key] === value))
  return read ? read.response as T : null
}

/** The sampler's primary response for a view, the one read with its seed request. Null when the file holds no such view. */
export function readPrimaryView<T>(route: CaptureRoute, view: string): T | null {
  const read = readViewReads(route, view)[0]
  return read ? read.response as T : null
}

interface ServedProject { project_path: string; display_name: string | null }

/** The served `display_name` of one project in `projects?view=list`, looked up by `project_path`. Null when the capture does not list it. */
export function readProjectDisplayName(project_path: string | null): string | null {
  const projects = readPrimaryView<{ projects?: readonly ServedProject[] }>('projects', 'list')?.projects ?? []
  return projects.find(project => project.project_path === project_path)?.display_name ?? null
}
