/**
 * The Synapse API captures, read through the Foundation read switch. config/paths.json names the page's source
 * (`capture_source`): the route files in the page's config folder are fetched once, before the page renders, and every
 * view is then answered from them with readViewFromFile, exactly as served. One file per route; under `views` each
 * view holds the request it was read with (`query`), the response (`response`), the same request for the other captured
 * projects (`captures`, each naming its `project_path`) and keyed reads such as `by_task_id` or `all_projects`.
 */
import paths from '../../../../../config/paths.json'
import {
  createCaptureReader,
  readViewFromFile,
  resolveCaptureSettings,
  sourceFor,
  type CaptureRouteFile,
  type CaptureSourceSettings,
  type ViewParams,
  type ViewResult,
} from '../../../../../foundation/frontend/src/core/data/captureSource'

/** The routes the Synapse page reads. */
export const CAPTURE_ROUTES = ['projects', 'agents', 'fleet', 'tasks', 'sessions', 'thread', 'research', 'advisor'] as const
export type CaptureRoute = typeof CAPTURE_ROUTES[number]

type Query = Readonly<Record<string, unknown>>

/** One response a view holds: the project it was read for (null when the request named none), its request and its response. */
export interface ViewRead { project_path: string | null; query: Query; response: unknown }

interface CapturedView {
  query?: Query
  response?: unknown
  captures?: readonly { project_path: string; query: Query; response: unknown }[]
}

const loaded = new Map<CaptureRoute, CaptureRouteFile>()
const failures = new Map<CaptureRoute, string>()
let settings: CaptureSourceSettings | null = null

/** The page's source setting, its folders resolved against the page address as the other page loaders do. */
function pageSettings(): CaptureSourceSettings {
  if (settings === null) {
    const entry = paths.pages.synapse.capture_source as CaptureSourceSettings
    settings = resolveCaptureSettings(entry, repoPath => new URL('../../../' + repoPath, window.location.href).href)
  }
  return settings
}

/**
 * Fetch every Synapse route file once. Resolves when each has loaded or failed; a failed route answers every view as
 * unavailable with the reason it failed, so the page still renders.
 */
export async function loadPostApi(): Promise<void> {
  const reader = createCaptureReader(pageSettings())
  await Promise.all(CAPTURE_ROUTES.map(async route => {
    try {
      loaded.set(route, await reader.loadRoute(route))
      failures.delete(route)
    } catch (error) {
      failures.set(route, (error as Error).message)
    }
  }))
}

/** Hand the store route files directly, for a check that renders the page outside a browser. */
export function setPostApiFiles(files: Readonly<Partial<Record<CaptureRoute, CaptureRouteFile>>>): void {
  for (const route of CAPTURE_ROUTES) {
    const file = files[route]
    if (file) loaded.set(route, file)
  }
}

/** The response for one view and exact parameters: readView over the loaded route file. */
export function readCaptured<T>(route: CaptureRoute, view: string, params: ViewParams = {}): ViewResult<T> {
  const source = settings ? sourceFor(settings, route) : 'json'
  const file = loaded.get(route)
  if (!file) {
    return { ok: false, source, error: 'unavailable', message: failures.get(route) ?? `The ${route} route file is not loaded`, run: null }
  }
  return readViewFromFile<T>(file, view, params, source)
}

/** The served response for one view and exact parameters, or null when the capture holds none for them. */
export function readCapturedResponse<T>(route: CaptureRoute, view: string, params: ViewParams = {}): T | null {
  const result = readCaptured<T>(route, view, params)
  return result.ok ? result.response : null
}

/** The run stamp a route file records in `capture.run`, null when the file records none or is not loaded. */
export function readCaptureRun(route: string): string | null {
  const run = loaded.get(route as CaptureRoute)?.capture?.run
  return typeof run === 'string' && run ? run : null
}

/** Every per-project response one view holds, the sampler's primary read first and then each other captured project, in file order. Empty when the file holds no such view. */
export function readViewReads(route: CaptureRoute, view: string): readonly ViewRead[] {
  const captured = loaded.get(route)?.views?.[view] as CapturedView | undefined
  if (!captured || captured.query === undefined) return []
  const project_path = typeof captured.query.project_path === 'string' ? captured.query.project_path : null
  return [
    { project_path, query: captured.query, response: captured.response },
    ...(captured.captures ?? []).map(read => ({ project_path: read.project_path, query: read.query, response: read.response })),
  ]
}

/** The response a view holds for one project's own read (its primary or `captures` entry). Null when the capture holds none for that project. */
export function readProjectView<T>(route: CaptureRoute, view: string, project_path: string | null): T | null {
  const read = readViewReads(route, view).find(candidate => candidate.project_path === project_path)
  return read ? read.response as T : null
}

/** The sampler's primary response for a view, the one read with its seed request. Null when the file holds no such view. */
export function readPrimaryView<T>(route: CaptureRoute, view: string): T | null {
  const read = readViewReads(route, view)[0]
  return read ? read.response as T : null
}

/** The projects the capture holds per-project reads for, in the order the agents roster was read. */
export function readCapturedProjectPaths(): readonly string[] {
  return readViewReads('agents', 'roster').flatMap(read => read.project_path === null ? [] : [read.project_path])
}

/** One served `projects?view=list` row, keys as served. */
export interface ServedProject { project_path: string; display_name: string | null; phase?: string | null; is_paused?: boolean | null; active_agents?: number | null; thread_messages?: number | null }

/** The served `projects?view=list` rows, in served order. Empty when the capture holds no list. */
export function readProjectList(): readonly ServedProject[] {
  return readCapturedResponse<{ projects?: readonly ServedProject[] }>('projects', 'list')?.projects ?? []
}

/** The served `display_name` of one project in `projects?view=list`, looked up by `project_path`. Null when the capture does not list it. */
export function readProjectDisplayName(project_path: string | null): string | null {
  return readProjectList().find(project => project.project_path === project_path)?.display_name ?? null
}

/** The scope line Plexus and Fleet show: the served project name, never its path. */
export function viewingLabel(project_path: string | null): string {
  if (project_path === null) return 'Viewing all projects'
  const display_name = readProjectDisplayName(project_path)
  return display_name ? `Viewing ${display_name}` : 'Viewing a project the project list does not name'
}

/** The request the capture recorded for every project at once (`all_projects`): the first page of 100. */
export const ALL_PROJECTS_PAGE = { page: 1, page_size: 100 } as const

/** The request the capture recorded for the online roster (`online`): online seats only, first page of 100. */
export const ONLINE_ROSTER = { only_online: 'true', page: 1, page_size: 100 } as const
