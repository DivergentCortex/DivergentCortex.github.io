/**
 * The read switch: one call, readView(route, view, params), answers a page from a captured route file, an illustrative
 * scenario file, or the live API, as the page's source setting says. Responses are returned exactly as served.
 *
 * Route file layout (one file per route): `{route, capture: {run, api}, views, not_captured}`. Inside `views.<view>`
 * every answer is `{query, response}`, and an answer can sit at `views.<view>` itself (the primary read), in
 * `views.<view>.captures[]`, or under a keyed map such as `by_agent_id`, `by_task_id`, `by_status[project][status]`,
 * `by_project_path`, `by_session_id`, `by_handoff_id`, `by_research_id`, `online` or `all_projects`. The walk finds an
 * answer wherever it sits; it never descends into a response.
 *
 * This file has no React and no page imports, so `node --test` loads it directly.
 */

export type CaptureSourceName = 'json' | 'api' | 'scenario'

/** A request's parameters, as the query of a captured answer records them. */
export type ViewParams = Readonly<Record<string, string | number | boolean | null | undefined>>

/**
 * One page's source setting: the source every route reads from, an optional override per route, and the base each
 * source reads under. `json` and `scenario` are folders holding `<route>.json`; `api` is the path the route name is
 * appended to, as in `/api/linchmoot` + `/agents?view=roster`.
 */
export interface CaptureSourceSettings {
  source: CaptureSourceName
  routes?: Readonly<Record<string, CaptureSourceName>>
  json?: string | null
  scenario?: string | null
  api?: string | null
}

/**
 * A page's `capture_source` entry in config/paths.json with its folders turned into addresses the page can fetch.
 * `toUrl` resolves a repository path, as the page's other config loaders do; the API base is used as written.
 */
export function resolveCaptureSettings(entry: CaptureSourceSettings, toUrl: (repoPath: string) => string): CaptureSourceSettings {
  return {
    ...entry,
    json: entry.json ? toUrl(entry.json) : null,
    scenario: entry.scenario ? toUrl(entry.scenario) : null,
  }
}

interface CaptureAnswer { query: Readonly<Record<string, unknown>>; response: unknown }

export interface CaptureRouteFile {
  route?: string
  capture?: { run?: string | null; api?: string | null; [key: string]: unknown }
  views?: Readonly<Record<string, unknown>>
  not_captured?: Readonly<Record<string, { request?: string; error?: string; reason?: string }>>
}

/** A served response, with the source and file run it came from (run is null for the API and for a file that records none). */
export interface ViewAnswer<T> { ok: true; source: CaptureSourceName; response: T; run: string | null }

/**
 * No response for this request. `not_captured`: the file holds no answer for these parameters, or lists the view as
 * not captured (its reason is given). `unavailable`: the file or the API could not be read.
 */
export interface ViewMissing {
  ok: false
  source: CaptureSourceName
  error: 'not_captured' | 'unavailable'
  message: string
  run: string | null
}

export type ViewResult<T> = ViewAnswer<T> | ViewMissing

/** The source one route reads from: its override when the setting names one, otherwise the page's source. */
export function sourceFor(settings: CaptureSourceSettings, route: string): CaptureSourceName {
  return settings.routes?.[route] ?? settings.source
}

function joinBase(base: string, name: string): string {
  return base.endsWith('/') ? base + name : `${base}/${name}`
}

/** The query string of a request: `view` first, then the parameters in the order given, undefined ones left out. */
export function requestQuery(view: string, params: ViewParams = {}): string {
  const search = new URLSearchParams({ view })
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.append(key, value === null ? '' : String(value))
  }
  return search.toString()
}

/** The address a route is read from under a source: the route file for `json` and `scenario`, the request for `api`. */
export function routeUrl(settings: CaptureSourceSettings, route: string, view: string, params: ViewParams = {}): string {
  const source = sourceFor(settings, route)
  const base = settings[source]
  if (!base) throw new Error(`No ${source} base is set for route ${route}`)
  return source === 'api' ? `${joinBase(base, route)}?${requestQuery(view, params)}` : joinBase(base, `${route}.json`)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Every `{query, response}` answer under one view, the primary read first, then nested answers in file order. */
export function viewAnswers(view: unknown): readonly CaptureAnswer[] {
  const answers: CaptureAnswer[] = []
  const walk = (node: unknown) => {
    if (Array.isArray(node)) {
      node.forEach(walk)
      return
    }
    if (!isRecord(node)) return
    if ('query' in node && 'response' in node && isRecord(node.query)) answers.push({ query: node.query, response: node.response })
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'query' && key !== 'response') walk(value)
    }
  }
  walk(view)
  return answers
}

function sameValue(recorded: unknown, given: string | number | boolean | null): boolean {
  if (recorded === null || given === null) return recorded === given
  return String(recorded) === String(given)
}

/** True when a recorded query has exactly the given parameters: the same names, and the same value for each. */
export function queryEquals(query: Readonly<Record<string, unknown>>, params: ViewParams): boolean {
  const given = Object.entries(params).filter(([, value]) => value !== undefined) as [string, string | number | boolean | null][]
  if (Object.keys(query).length !== given.length) return false
  return given.every(([key, value]) => key in query && sameValue(query[key], value))
}

function notCaptured(source: CaptureSourceName, message: string, run: string | null): ViewMissing {
  return { ok: false, source, error: 'not_captured', message, run }
}

/**
 * The answer a route file holds for one view and exact parameters. Never a lookalike: no exact match is "not captured".
 * An exact answer wins even when `not_captured` also lists the view (the capture records both for some keyed views).
 * Otherwise the reason comes from `not_captured["<view>.<project_path>"]`, then `not_captured["<view>"]`.
 */
export function readViewFromFile<T>(file: CaptureRouteFile, view: string, params: ViewParams = {}, source: CaptureSourceName = 'json'): ViewResult<T> {
  const run = typeof file.capture?.run === 'string' ? file.capture.run : null
  const entry = file.views?.[view]
  const match = entry === undefined ? undefined : viewAnswers(entry).find(answer => queryEquals(answer.query, params))
  if (match) return { ok: true, source, response: match.response as T, run }
  const project = typeof params.project_path === 'string' ? params.project_path : null
  const listed = (project !== null ? file.not_captured?.[`${view}.${project}`] : undefined) ?? file.not_captured?.[view]
  if (listed) return notCaptured(source, `Not captured: ${listed.reason ?? listed.error ?? 'the capture lists this view as not captured'}`, run)
  if (entry === undefined) return notCaptured(source, `Not captured: ${file.route ?? 'this route'} has no ${view} view`, run)
  return notCaptured(source, `Not captured for these parameters: ${requestQuery(view, params)}`, run)
}

export interface CaptureReader {
  readonly settings: CaptureSourceSettings
  /** The response for one view and exact parameters from the route's source. Resolves to a missing result rather than rejecting. */
  readView<T>(route: string, view: string, params?: ViewParams): Promise<ViewResult<T>>
  /** The `capture.run` a route's file records, null for the API source or a file that records none. */
  readRun(route: string): Promise<string | null>
  /**
   * A route's whole file from its `json` or `scenario` source, for a page that loads its routes before it renders and
   * then answers each view with readViewFromFile. Rejects for the `api` source, which has no file, and when the file
   * cannot be read.
   */
  loadRoute(route: string): Promise<CaptureRouteFile>
}

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>

/** The API's own error message, when the body carries one. */
async function apiMessage(url: string, response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null)
  const error = isRecord(body) ? body.error : null
  if (isRecord(error) && typeof error.message === 'string') return error.message
  return `${url} responded ${response.status}`
}

/**
 * A reader for one page's setting. A route file is fetched the first time a view of it is needed and kept for the
 * page's life; a failed fetch is forgotten so the next read tries again. The API source fetches each request.
 */
export function createCaptureReader(settings: CaptureSourceSettings, fetcher: Fetcher = (url, init) => fetch(url, init)): CaptureReader {
  const files = new Map<string, Promise<CaptureRouteFile>>()

  function loadFile(url: string): Promise<CaptureRouteFile> {
    const cached = files.get(url)
    if (cached) return cached
    const promise = fetcher(url, { cache: 'no-store', headers: { Accept: 'application/json' } }).then(async response => {
      if (!response.ok) throw new Error(`${url} responded ${response.status}`)
      return (await response.json()) as CaptureRouteFile
    })
    promise.catch(() => files.delete(url))
    files.set(url, promise)
    return promise
  }

  async function readView<T>(route: string, view: string, params: ViewParams = {}): Promise<ViewResult<T>> {
    const source = sourceFor(settings, route)
    let url: string
    try {
      url = routeUrl(settings, route, view, params)
    } catch (error) {
      return { ok: false, source, error: 'unavailable', message: (error as Error).message, run: null }
    }
    if (source === 'api') {
      try {
        const response = await fetcher(url, { headers: { Accept: 'application/json' } })
        if (!response.ok) return { ok: false, source, error: 'unavailable', message: await apiMessage(url, response), run: null }
        return { ok: true, source, response: (await response.json()) as T, run: null }
      } catch (error) {
        return { ok: false, source, error: 'unavailable', message: (error as Error).message, run: null }
      }
    }
    try {
      return readViewFromFile<T>(await loadFile(url), view, params, source)
    } catch (error) {
      return { ok: false, source, error: 'unavailable', message: (error as Error).message, run: null }
    }
  }

  async function readRun(route: string): Promise<string | null> {
    if (sourceFor(settings, route) === 'api') return null
    try {
      const file = await loadFile(routeUrl(settings, route, ''))
      return typeof file.capture?.run === 'string' ? file.capture.run : null
    } catch {
      return null
    }
  }

  function loadRoute(route: string): Promise<CaptureRouteFile> {
    if (sourceFor(settings, route) === 'api') return Promise.reject(new Error(`Route ${route} reads from the API, which has no route file`))
    try {
      return loadFile(routeUrl(settings, route, ''))
    } catch (error) {
      return Promise.reject(error)
    }
  }

  return { settings, readView, readRun, loadRoute }
}
