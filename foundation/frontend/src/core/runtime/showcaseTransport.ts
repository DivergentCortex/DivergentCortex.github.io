import paths from '../../../../../config/paths.json'
import { createCaptureReader, readViewFromFile, viewAnswers, type ViewParams } from '../data/captureSource.ts'
import { rememberMessageTimes, replayCursor, replayTime, statusAsOf, type StatusChange, type TimedMessage } from './showcaseReplay'

export interface ShowcaseHandler {
  read: (url: URL) => Promise<unknown>
  write?: (path: string, method: 'POST' | 'PATCH' | 'PUT', body: object) => Promise<unknown>
}

export interface ShowcaseSkill {
  skill_id: string
  [key: string]: unknown
}

const areaHandlers = new Map<string, ShowcaseHandler>()
let demoSkills: readonly ShowcaseSkill[] = []

/** Register a showcase route prefix from the web layer without Foundation importing page modules. */
export function registerShowcaseTransport(prefix: string, handler: ShowcaseHandler): void {
  areaHandlers.set(prefix, handler)
}

/** Register demo skills catalog from the web layer so Foundation imports no page config. */
export function registerShowcaseSkills(skills: readonly ShowcaseSkill[]): void {
  demoSkills = skills
}

function findAreaHandler(pathname: string): ShowcaseHandler | undefined {
  for (const [prefix, handler] of areaHandlers) {
    if (pathname.startsWith(prefix)) return handler
  }
  return undefined
}

const directory = `/${paths.pages.linchmoot.capture_source.json}`
const operatorSession = '/api/linchmoot/operator/session'
const scopedFleetViews = new Set(['health', 'services', 'summary', 'terminal-inventory', 'terminal-frames', 'terminal-panes', 'terminal-history'])
let reader: ReturnType<typeof createCaptureReader> | undefined

type Row = Record<string, unknown>
type ItemResponse = Row & { items: Row[] }
const posts: Row[] = []
const advisorPosts: Row[] = []
const directPosts: Row[] = []
const relievedAgents = new Set<string>()
const demoMcpServers = [
  { server_name: 'linchmoot', plugin_name: 'Coordination' },
  { server_name: 'awlwrite', plugin_name: 'Workspace tools' },
]
const skillDispatches = new Map<string, number>()
const edits = new Map<number, Row>()
const createdTasks: Row[] = []
const createdTaskBundles = new Map<string, { detail: Row; ledger: Row; status_history: Row; accountability: Row; reviews: Row }>()
let nextTaskId = 3150
const taskRevisions = new Map<string, { sequence: number; specification: Row; entries: Row[] }>()
const taskRevisionKey = (project: unknown, id: unknown) => JSON.stringify([project, Number(id)])
let nextMessageId = -1
const paneOverrides = new Map<string, Row>()
const projectSettings = new Map<string, boolean>()
const dispatchOverrides = new Map<string, boolean>()
const settingsOverrides = new Map<string, string>()
interface CatalogItem { key: string; global_editable: boolean; value_type: string; effective_value: string | null }
interface Catalog { ok: boolean; groups: { heading: string; items: CatalogItem[] }[] }

const projectSettingColumns: Record<string, string> = {
  'auto-sync': 'auto_sync_enabled',
  'auto-wait': 'auto_wait_enabled',
  'review-dispatch': 'review_dispatch_enabled',
  'documentation-dispatch': 'documentation_dispatch_enabled',
}

interface ShowcaseModel { slug: string; display_name: string; efforts: string[] }
let modelCatalog: Promise<{ models: ShowcaseModel[] }> | undefined

function showcaseModels(): Promise<{ models: ShowcaseModel[] }> {
  const origin = typeof window === 'undefined' ? 'http://127.0.0.1' : window.location.origin
  return modelCatalog ??= fetch(new URL('/web/pages/linchmoot/config/showcase-models.json', origin)).then(response => {
    if (!response.ok) throw new Error('The demo model catalog is unavailable.')
    return response.json()
  })
}


let awlwriteReader: ReturnType<typeof createCaptureReader> | undefined
/** Each page reads only its own config folder: aWlWrite's captures live with aWlWrite, every other route with LinchMoot. */
function captures(route?: string) {
  const origin = typeof window === 'undefined' ? 'http://127.0.0.1' : window.location.origin
  if (route === 'awlwrite') return awlwriteReader ??= createCaptureReader({ source: 'json', json: new URL(`/${paths.pages.awlwrite.post_api}`, origin).href })
  return reader ??= createCaptureReader({ source: 'json', json: new URL(directory, origin).href })
}

async function read<T>(route: string, view: string, params: ViewParams) {
  const result = await captures(route).readView<T>(route, view, params)
  if (!result.ok) throw new Error(result.message)
  return result.response
}

function listPage(source: ItemResponse, items: Row[], params: Record<string, string>) {
  const page = Number(params.page ?? 1)
  const page_size = Number(params.page_size ?? source.page_size ?? 50)
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(page_size) || page_size < 1) throw new Error('Invalid demo page.')
  const start = (page - 1) * page_size
  const shown = items.slice(start, start + page_size)
  const complete = start + shown.length >= items.length
  return { ...source, items: shown, page, page_size, returned: shown.length, total: items.length, available: items.length, complete, next_page: complete ? null : page + 1 }
}

async function threadMessages(params: Record<string, string>) {
  const project = params.project_path
  const source = await read<ItemResponse>('thread', 'messages', project ? { project_path: project } : { page: 1, page_size: 100 })
  rememberMessageTimes(source.items as unknown as TimedMessage[])
  const requested = params.replay_until === undefined ? null : Number(params.replay_until)
  if (requested !== null && !Number.isSafeInteger(requested)) throw new Error('Invalid incident replay point.')
  // An explicit replay point (the guided tour's) wins over the page's clock; the clock never hides the visitor's own posts.
  const replayUntil = requested ?? replayCursor()
  const local = requested === null ? posts.filter(post => !project || post.project_path === project).slice().reverse() : []
  const items = [...local, ...source.items].filter(item =>
    (replayUntil === null || Number(item.message_id) <= replayUntil) &&
    (!params.sender_id || item.sender_id === params.sender_id) &&
    (!params.response_requested || Boolean(item.response_requested)))
  const page = listPage(source, items.map(item => ({ ...item, ...edits.get(Number(item.message_id)) })), params)
  const sent = page.items.filter(item => item.is_sent).map(item => item.message_id)
  const unsent = page.items.filter(item => !item.is_sent).map(item => item.message_id)
  const unread = page.items.filter(item => item.operator_unread).map(item => item.message_id)
  return { ...page, copy_projection: { sent_count: sent.length, unsent_count: unsent.length, sent_message_ids: sent,
    unsent_message_ids: unsent, unread_message_ids: unread, unread_count_label: String(unread.length) } }
}

/** The recorded time of the replay clock's point, read from the thread once; null while the clock is released. */
async function replayTimeNow(): Promise<string | null> {
  if (replayCursor() === null) return null
  if (replayTime() === null) {
    const thread = await read<ItemResponse>('thread', 'messages', { page: 1, page_size: 100 })
    rememberMessageTimes(thread.items as unknown as TimedMessage[])
  }
  return replayTime()
}

/** Tasks as the replay clock's point leaves them: those not yet created are withheld, the rest carry the status their recorded changes had reached. */
async function tasksAsOf(rows: Row[], at: string, project_path: string): Promise<Row[]> {
  const created = rows.filter(row => String(row.created_at) <= at)
  return Promise.all(created.map(async row => {
    const history = await read<{ status_history: StatusChange[] }>('tasks', 'status-history', { task_id: row.task_id as number, project_path })
      .catch(() => null)
    const status = history ? statusAsOf(history.status_history, at) : null
    return status === null ? row : { ...row, status }
  }))
}

function createdTasksFor(projectPath: string): Row[] {
  return createdTasks.filter(task => task.project_path === projectPath)
}

async function taskList(params: Record<string, string>) {
  const source = await read<ItemResponse>('tasks', 'list', { project_path: params.project_path })
  const term = params.q?.trim().toLowerCase()
  const at = await replayTimeNow()
  const visible = at === null ? source.items : await tasksAsOf(source.items, at, params.project_path)
  const combined = [...createdTasksFor(params.project_path), ...visible]
  const items = combined.filter(item =>
    (!params.status || item.status === params.status) &&
    (!params.owner_id || item.owner_id === params.owner_id) &&
    (!term || [item.task_id, item.title, item.owner_id].some(value => String(value ?? '').toLowerCase().includes(term.replace(/^#/, '')))))
  return listPage(source, items, params)
}

/** aWlWrite's operation ledger as its service answers it: search and filters first, then the requested page. */
async function awlwriteLedger(params: Record<string, string>) {
  const source = await primary<Row & { rows: Row[] }>('awlwrite', 'ledger', {})
  const limit = Number(params.limit ?? 25)
  const offset = Number(params.offset ?? 0)
  if (!Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(offset) || offset < 0) throw new Error('Invalid demo page.')
  const term = params.search?.trim().toLowerCase()
  const matching = source.rows.filter(row =>
    (!params.tool_name || row.tool_name === params.tool_name) &&
    (!params.provider_family || row.provider_family === params.provider_family) &&
    (!params.status || row.status === params.status) &&
    (!term || [row.tool_name, row.status, row.operation_kind, row.provider_family].some(value => String(value ?? '').toLowerCase().includes(term))))
  const rows = matching.slice(offset, offset + limit)
  const complete = offset + rows.length >= matching.length
  return { ...source, rows, returned: rows.length, available: matching.length, complete, next_offset: complete ? null : offset + rows.length }
}

/** One ledger record, for the drilldown behind Open. */
async function awlwriteOperation(params: Record<string, string>) {
  const source = await primary<Row & { rows: Row[] }>('awlwrite', 'ledger', {})
  const row = source.rows.find(item => String(item.operation_id) === params.operation_id)
  if (!row) throw new Error('This operation has no demo record.')
  return { ok: true, view: source.view, row }
}

async function primary<T>(route: string, view: string, params: Record<string, string>) {
  const file = await captures(route).loadRoute(route)
  const seed = file.views?.[view] as { query?: Record<string, string> } | undefined
  const result = readViewFromFile<T>(file, view, {
    ...(seed?.query ?? {}),
    ...(params.project_path ? { project_path: params.project_path } : {}),
  })
  if (!result.ok) throw new Error(result.message)
  return result.response
}

export async function readShowcaseResponse(path: string): Promise<unknown> {
  const origin = typeof window === 'undefined' ? 'http://127.0.0.1' : window.location.origin
  const url = new URL(path, origin)
  const handler = findAreaHandler(url.pathname)
  if (handler) return handler.read(url)
  if (url.pathname === '/api/linchmoot/mcp-servers') return { servers: demoMcpServers, complete: true }
  if (url.pathname === '/api/linchmoot/skills') return { skills: demoSkills, complete: true }
  if (url.pathname === '/api/linchmoot/skills/recent-usage') return {
    skills: demoSkills.map(({ skill_id }) => ({ skill_id, dispatch_count: skillDispatches.get(skill_id) ?? 0 })),
  }
  if (url.pathname === operatorSession) return { authenticated: true, demo: true }
  if (url.pathname === '/api/linchmoot/settings/codex-compaction') {
    const source = await read<Row>('settings', 'codex-compaction', {})
    const enabled = settingsOverrides.get('notify.sweep.codex_auto_compaction_enabled')
    return enabled === undefined ? source : { ...source, worker_state: enabled === 'true' ? 'enabled' : 'disabled' }
  }
  if (url.pathname === '/api/linchmoot/settings/catalog') {
    const source = await read<Catalog>('settings', 'catalog', {})
    return { ...source, groups: source.groups.map(group => ({
      ...group, items: group.items.map(item => ({
        ...item, effective_value: settingsOverrides.get(item.key) ?? item.effective_value,
      })),
    })) }
  }
  if (url.pathname === '/upstream/linchmoot/api/dispatch/fleet') {
    const source = await read<{ ok: boolean; gates: Record<string, Row> }>('dispatch', 'fleet', {})
    const gates = Object.fromEntries(Object.entries(source.gates).map(([stage, gate]) => [
      stage, dispatchOverrides.has(stage) ? { ...gate, enabled: dispatchOverrides.get(stage), set_by: 'Demo operator' } : gate,
    ]))
    return { ...source, gates }
  }
  if (url.pathname === '/api/linchmoot/operator/codex-models') return showcaseModels()
  const match = /^\/upstream\/linchmoot\/api\/linchmoot\/([a-z-]+)$/.exec(url.pathname)
  const view = url.searchParams.get('view')
  if (!match || !view) throw new Error('This request has no demo response.')

  const route = match[1]
  url.searchParams.delete('view')
  const params = Object.fromEntries(url.searchParams)
  if (route === 'awlwrite' && view === 'ledger') return awlwriteLedger(params)
  if (route === 'awlwrite' && view === 'operation') return awlwriteOperation(params)
  if (route === 'thread' && view === 'messages') return threadMessages(params)
  if (route === 'tasks' && view === 'list' && params.project_path) return taskList(params)
  if (route === 'tasks' && (view === 'detail' || view === 'ledger' || view === 'status-history' || view === 'accountability' || view === 'reviews')) {
    const key = taskRevisionKey(params.project_path, params.task_id)
    const bundle = createdTaskBundles.get(key)
    const bundleField = view === 'status-history' ? 'status_history' : view
    const source = bundle ? bundle[bundleField] : await read<Row>(route, view, params)
    if (view !== 'detail' && view !== 'ledger') return source
    const saved = taskRevisions.get(key)
    if (!saved) return source
    if (view === 'detail') return { ...source, task: { ...(source.task as Row), revision_seq: saved.sequence,
      description: saved.specification.description } }
    const ledgerViews = source.ledger_views as Record<string, Row[]> | undefined
    return { ...source, current_revision: saved.specification.label, effective_specification: saved.specification,
      ledger: [...saved.entries, ...(source.ledger as Row[] ?? [])],
      ledger_views: { ...ledgerViews, R: [...saved.entries, ...(ledgerViews?.R ?? [])] } }
  }
  if (route === 'tasks' && view === 'board' && params.project_path) {
    const source = await read<{ items: { board_lane: string; task_count: number; tasks?: Row[]; project_task_count?: number }[] } & Row>(route, view, params)
    const added = createdTasksFor(params.project_path)
    if (added.length === 0) return source
    const lanes = source.items.map(lane => ({ ...lane, tasks: [...(lane.tasks ?? [])] }))
    for (const task of added) {
      const laneName = String(task.lane ?? 'general')
      const existing = lanes.find(lane => lane.board_lane === laneName)
      if (existing) {
        existing.task_count += 1
        existing.tasks.unshift(task)
      } else {
        lanes.unshift({ board_lane: laneName, task_count: 1, tasks: [task], project_task_count: added.length })
      }
    }
    const projectTotal = (source.items[0]?.project_task_count ?? 0) + added.length
    return { ...source, items: lanes.map(lane => ({ ...lane, project_task_count: projectTotal })) }
  }
  if (route === 'tasks' && view === 'attention' && params.project_path) {
    const source = await read<{ counts: Record<string, number> } & Row>(route, view, params)
    const added = createdTasksFor(params.project_path)
    if (added.length === 0) return source
    const openCount = added.filter(task => !task.owner_id).length
    const activeCount = added.length - openCount
    return {
      ...source,
      counts: {
        ...source.counts,
        active: (source.counts.active ?? 0) + added.length,
        open_unassigned: (source.counts.open_unassigned ?? 0) + openCount,
        in_progress: (source.counts.in_progress ?? 0) + activeCount,
      },
    }
  }
  if (route === 'projects' && view === 'list' && relievedAgents.size > 0) {
    const source = await read<{ projects: (Row & { project_path: string; active_agents?: number | null })[] } & Row>(route, view, params)
    const online = await read<ItemResponse>('agents', 'roster', { only_online: 'true', page_size: '100', page: '1' })
    const removedByProject = new Map<string, number>()
    for (const seat of online.items) {
      if (relievedAgents.has(String(seat.agent_id)) && typeof seat.project_path === 'string') {
        removedByProject.set(seat.project_path, (removedByProject.get(seat.project_path) ?? 0) + 1)
      }
    }
    return {
      ...source,
      projects: source.projects.map(project => {
        const drop = removedByProject.get(project.project_path) ?? 0
        return drop && typeof project.active_agents === 'number'
          ? { ...project, active_agents: Math.max(0, project.active_agents - drop) }
          : project
      }),
    }
  }
  if (route === 'agents' && view === 'roster') {
    const query = params.q && params.project_path ? { project_path: params.project_path, agent_id: null }
      : params.only_online === 'true' && !params.page && !params.project_path ? { ...params, page: '1' } : params
    const roster = await read<ItemResponse>(route, view, query)
    const active = roster.items.filter(seat => !relievedAgents.has(String(seat.agent_id)))
    if (params.q) return listPage(roster, active.filter(seat => seat.agent_id === params.q), params)
    if (active.length === roster.items.length) return roster
    const removed = roster.items.filter(seat => relievedAgents.has(String(seat.agent_id)))
    const groups = roster.group_counts as { activity_group: string; count: number }[] | undefined
    return { ...roster, ...listPage(roster, active, { ...params, page: '1' }), page: roster.page,
      ...(groups ? { group_counts: groups.map(group => ({ ...group,
        count: group.count - removed.filter(seat => seat.activity_group === group.activity_group).length,
      })) } : {}) }
  }
  if (route === 'projects' && params.project_path && Object.hasOwn(projectSettingColumns, view)) {
    const source = await read<Row>(route, view, params)
    const enabled = projectSettings.get(view + ':' + params.project_path)
    return enabled === undefined ? source : { ...source, [projectSettingColumns[view]]: enabled }
  }
  if (route === 'advisor' && view === 'attachment') {
    if (!params.name) throw new Error('This attachment has no demo response.')
    return read<Row>(route, view, { name: params.name })
  }
  if (route === 'advisor' && !params.project_path) {
    if (view === 'attention') {
      const file = await captures().loadRoute(route)
      const source = await primary<Row>(route, view, params)
      const primaryItems = Array.isArray(source.current) ? source.current as Row[] : []
      if (primaryItems.length > 0) return source
      const fallback = viewAnswers(file.views?.[view]).flatMap(answer => {
        const items = (answer.response as Row | undefined)?.current
        return Array.isArray(items) ? items.filter((item): item is Row =>
          typeof (item as Row)?.message_id === 'number' && typeof (item as Row)?.body === 'string') : []
      })
      return { ...source, current: fallback, current_count: fallback.length, returned: fallback.length, available: fallback.length }
    }
    const source = await primary<Row>(route, view, params)
    if (view !== 'conversation') return source
    const messages = [...(source.messages as Row[] ?? []), ...advisorPosts]
    return { ...source, messages, total: messages.length }
  }

  if (route === 'fleet' && !params.project_path && (view === 'terminal-frames' || view === 'terminal-inventory')) {
    const file = await captures().loadRoute(route)
    const key = view === 'terminal-inventory' ? 'sessions' : 'items'
    const responses = viewAnswers(file.views?.[view]).map(answer => answer.response as Row)
    const rows = new Map(responses.flatMap(response => ((response[key] as Row[] | undefined) ?? [])
      .map(row => [row.agent_id, row] as const)))
    return { ok: true, inventory_fresh: responses.some(response => response.inventory_fresh === true),
      [key]: [...rows.values()] }
  }
  if (route === 'fleet' && view === 'terminal-panes') {
    const captured = await captures().readView<{ rows: Row[] }>(route, view, params)
    if (!captured.ok) throw new Error(captured.message)
    return { ...captured.response, rows: captured.response.rows.map(row => ({ ...row, ...paneOverrides.get(String(row.agent_id)) })) }
  }

  const result = await captures(route).readView(route, view, params)
  if (result.ok) return result.response
  if (route === 'fleet' && scopedFleetViews.has(view)) return primary(route, view, params)
  if (route === 'agents' && params.agent_id && (view === 'tokens' || view === 'context')) return primary(route, view, params)
  throw new Error('This view has no matching demo response.')
}

export async function writeShowcaseResponse(path: string, payload: object, method: 'POST' | 'PATCH' | 'PUT'): Promise<unknown> {
  const origin = typeof window === 'undefined' ? 'http://127.0.0.1' : window.location.origin
  const url = new URL(path, origin)
  const handler = findAreaHandler(url.pathname)
  if (handler?.write) return handler.write(path, method, payload)
  if (path === operatorSession + '/refresh' && method === 'POST') return { csrf_token: 'local-showcase' }
  const body = payload as Row
  const relief = /^\/api\/linchmoot\/agents\/([^/]+)\/relieve$/.exec(path)
  if (method === 'POST' && (relief || path === '/api/linchmoot/mcp-servers/reconnect')) {
    const target = relief ? decodeURIComponent(relief[1]) : body.target_agent_id
    const roster = await read<ItemResponse>('agents', 'roster', { only_online: 'true', page_size: '100', page: '1' })
    if (typeof target !== 'string' || relievedAgents.has(target) || !roster.items.some(agent => agent.agent_id === target)) {
      throw new Error('Choose an online demo agent.')
    }
    if (relief) {
      if (body.confirm !== true || typeof body.reason !== 'string' || !body.reason.trim()) throw new Error('Confirm relief and choose a reason.')
      relievedAgents.add(target)
      return { ok: true, relieved: true }
    }
    if (!demoMcpServers.some(server => server.server_name === body.server_name && server.plugin_name === body.plugin_name)) {
      throw new Error('Choose an MCP server from the demo list.')
    }
    await new Promise(resolve => window.setTimeout(resolve, 1300))
    return { ok: true }
  }
  if (method === 'POST' && path === '/api/linchmoot/tasks/demo-create') {
    const { project_path, title, description, lane, priority, owner_id } = body
    const registry = await read<{ projects: { project_path: string; display_name: string | null }[] }>('projects', 'list', {})
    const project = registry.projects.find(candidate => candidate.project_path === project_path)
    if (!project) throw new Error('Choose a demo project.')
    if (typeof title !== 'string' || !title.trim()) throw new Error('Enter a task title.')
    const cleanTitle = title.trim()
    const cleanDescription = typeof description === 'string' && description.trim() ? description.trim() : cleanTitle
    const cleanLane = typeof lane === 'string' && lane.trim() ? lane.trim() : 'general'
    const numericPriority = typeof priority === 'number' && Number.isSafeInteger(priority) && priority >= 1 && priority <= 9 ? priority : 4
    let ownerRow: Row | undefined
    if (typeof owner_id === 'string' && owner_id.trim()) {
      const roster = await read<ItemResponse>('agents', 'roster', { only_online: 'true', page_size: '100', page: '1' })
      ownerRow = roster.items.find(row => row.agent_id === owner_id && !relievedAgents.has(String(row.agent_id)))
      if (!ownerRow) throw new Error('Choose an online demo agent or leave the task unassigned.')
    }
    const task_id = nextTaskId++
    const now = new Date().toISOString()
    const status = ownerRow ? 'claimed' : 'open'
    const revision_id = task_id * 10
    const ownerId = ownerRow ? String(ownerRow.agent_id) : null
    const ownerPresentation = ownerRow ? {
      canonical_agent_id: ownerId,
      display_name: String(ownerRow.display_name ?? ownerId),
      specialty: ownerRow.name_agent ?? null,
      runtime_client: String(ownerRow.name_provider ?? ownerRow.model_provider ?? 'agent'),
      provider: String(ownerRow.model_provider ?? 'unknown'),
      model: String(ownerRow.running_version ?? ownerRow.model_provider ?? 'demo'),
      role: String(ownerRow.role ?? 'specialist'),
    } : null
    const task: Row = {
      task_id,
      project_path: project.project_path,
      project_name: project.display_name ?? project.project_path.split('/').filter(Boolean).at(-1) ?? project.project_path,
      title: cleanTitle,
      description: cleanDescription,
      owner_id: ownerId,
      lane: cleanLane,
      milestone: 'R0',
      roadmap_milestone: null,
      queue_position: null,
      status,
      target_phase: null,
      artifact_path: null,
      review_attempts: 0,
      created_at: now,
      claimed_at: ownerId ? now : null,
      completed_at: null,
      priority: numericPriority,
      needs_operator: false,
      activity_at: now,
      last_activity_at: now,
      updated_at: now,
      created_age: 'just now',
      updated_age: 'just now',
      last_activity_age: 'just now',
      age_severity: 'fresh',
      age_severity_label: 'fresh',
      creator_id: 'synapse-operator',
      revision_id,
      revision_seq: 0,
      stage_executor_id: null,
      stage_executor_ids: [],
      stage_executor_presentation: null,
      owner_presentation: ownerPresentation,
    }
    const specification: Row = {
      revision_id,
      task_id,
      revision_seq: 0,
      label: 'R0',
      change_kind: 'initial',
      title: cleanTitle,
      description: cleanDescription,
      artifact_path: null,
      test_evidence: null,
      parent_revision_id: null,
      caused_by_rework_id: null,
      author_id: 'synapse-operator',
      created_at: now,
    }
    const initialEntry: Row = {
      type: 'R',
      label: 'R0',
      title: 'Initial specification',
      change_kind: 'initial',
      summary: cleanDescription,
      author_id: 'synapse-operator',
      created_at: now,
    }
    const key = taskRevisionKey(project.project_path, task_id)
    createdTasks.unshift(task)
    createdTaskBundles.set(key, {
      detail: {
        ok: true,
        task: { ...task, relations: [], axon_evidence: [], axon_operations: [], manifests: [], attestations: [] },
        view_version: null,
        service_version: null,
      },
      ledger: {
        ok: true,
        task_id,
        current_revision: 'R0',
        effective_specification: specification,
        operational_state: status,
        ledger: [initialEntry],
        ledger_views: { R: [initialEntry] },
        revisions: [specification],
        view_version: null,
        service_version: null,
      },
      status_history: {
        ok: true,
        task_id,
        current_status: status,
        lacks_recorded_authority: false,
        status_history: [
          {
            history_id: task_id * 100,
            previous_status: null,
            new_status: status,
            actor_id: 'synapse-operator',
            rationale: ownerId ? `Created in demo sandbox and assigned to ${ownerId}.` : 'Created in demo sandbox.',
            revisit_trigger: null,
            successor_task_id: null,
            changed_at: now,
          },
        ],
        service_version: null,
      },
      accountability: {
        ok: true,
        task_id,
        project_path: project.project_path,
        status,
        original_builder_id: ownerId,
        current_owner_id: ownerId,
        review_executor_ids: [],
        documentation_executor_ids: [],
        sync_executor_ids: [],
        resolved_at: null,
        resolved_by_id: null,
        ownership_transfers: [],
        service_version: null,
      },
      reviews: { ok: true, task_id, reviews: [], service_version: null },
    })
    return { ok: true, task_id, task }
  }
  if (method === 'POST' && path === '/api/linchmoot/tasks/demo-revision') {
    const { project_path, task_id, addition, revision } = body
    if (typeof project_path !== 'string' || typeof task_id !== 'number' || !Number.isSafeInteger(task_id) ||
        typeof addition !== 'string' || !addition.trim() || typeof revision !== 'string') throw new Error('Enter a specification addition.')
    const params = { task_id, project_path }
    const key = taskRevisionKey(project_path, task_id)
    const ledger = createdTaskBundles.get(key)?.ledger ?? await read<Row>('tasks', 'ledger', params)
    const saved = taskRevisions.get(key)
    const specification = saved?.specification ?? ledger.effective_specification as Row | null
    const current = saved?.specification.label ?? ledger.current_revision
    const sequence = Number(specification?.revision_seq) + 1
    if (!specification || !Number.isSafeInteger(sequence)) throw new Error('This task has no specification to revise.')
    if (current !== revision) throw new Error('The specification changed. Reopen the editor and review the current revision.')
    const label = `R${sequence}`
    const text = addition.trim()
    taskRevisions.set(key, { sequence, specification: { ...specification, label, revision_seq: sequence, change_kind: 'scope',
      description: [specification.description, text].filter(Boolean).join('\n\n') },
      entries: [{ type: 'R', label, title: 'Specification revised', change_kind: 'scope', summary: text,
        against_revision: current, author_id: 'synapse-operator', created_at: new Date().toISOString() }, ...(saved?.entries ?? [])] })
    return { ok: true, revision: label }
  }
  if (method === 'POST' && path === '/api/linchmoot/settings/override') {
    const source = await read<Catalog>('settings', 'catalog', {})
    const item = source.groups.flatMap(group => group.items).find(entry => entry.key === body.key)
    const valid = item?.value_type === 'boolean' ? typeof body.value === 'boolean'
      : item?.value_type === 'integer' ? Number.isSafeInteger(body.value)
      : typeof body.value === 'string'
    if (!item?.global_editable || !valid) throw new Error('Choose an editable demo setting and a valid value.')
    settingsOverrides.set(item.key, String(body.value))
    return { ok: true }
  }
  const dispatch = /^\/api\/linchmoot\/settings\/dispatch\/(review|sync|documentation)$/.exec(path)
  if (method === 'POST' && dispatch && typeof body.enabled === 'boolean') {
    dispatchOverrides.set(dispatch[1], body.enabled)
    return { ok: true }
  }
  const setting = /^\/api\/linchmoot\/settings\/project\/([a-z_]+)$/.exec(path)?.[1].replaceAll('_', '-')
  if (method === 'POST' && setting && Object.hasOwn(projectSettingColumns, setting)
    && typeof body.project_path === 'string' && typeof body.enabled === 'boolean') {
    await read('projects', setting, { project_path: body.project_path })
    projectSettings.set(setting + ':' + body.project_path, body.enabled)
    return { ok: true }
  }
  const compact = /^\/api\/linchmoot\/agents\/([^/]+)\/compact$/.exec(path)
  if (method === 'POST' && (compact || path === '/api/linchmoot/session-input/send')) {
    const target = compact ? decodeURIComponent(compact[1]) : body.target_agent_id
    const { rows } = await read<{ rows: Row[] }>('fleet', 'terminal-panes', {})
    const pane = rows.find(row => row.agent_id === target && row.harness === 'codex')
    if (!pane) throw new Error('Choose a monitored demo Codex seat.')
    if (compact) return { ok: true, attempt_id: nextMessageId-- }
    const command = typeof body.text === 'string' && /^\/model ([\w.-]+) --reasoning=([\w-]+)$/.exec(body.text)
    if (!command || body.submit !== true) throw new Error('The demo accepts model selections for this control.')
    const { models } = await showcaseModels()
    const model = models.find(item => item.slug === command[1] && item.efforts.includes(command[2]))
    if (!model) throw new Error('Choose a model and effort from the demo catalog.')
    const now = new Date()
    paneOverrides.set(String(target), {
      model_displayed: model.display_name, effort_displayed: command[2],
      state: 'idle', reading_status: 'read', reading_age_seconds: 1, reading_stale_seconds: 60,
      last_seen_at: new Date(now.getTime() + 1000).toISOString(),
    })
    return { ok: true, result: 'delivered', target_session: pane.session, created_at: now.toISOString() }
  }
  if (method === 'POST' && (path === '/api/linchmoot/skills/invoke' || path === '/api/linchmoot/command/send-message')) {
    const roster = await read<ItemResponse>('agents', 'roster', { only_online: 'true', page_size: '100', page: '1' })
    const target = path.endsWith('/invoke') ? body.agent_id : body.recipient_id
    if (typeof target !== 'string' || relievedAgents.has(target)
      || !roster.items.some(row => row.agent_id === target && row.lifecycle === 'active')) {
      throw new Error('Choose an active demo agent.')
    }
    if (path.endsWith('/invoke')) {
      const skill = demoSkills.find(({ skill_id }) => skill_id === body.skill_id)
      if (!skill) throw new Error('Choose a skill from the demo catalog.')
      skillDispatches.set(skill.skill_id, (skillDispatches.get(skill.skill_id) ?? 0) + 1)
      return { ok: true }
    }
    if (typeof body.body !== 'string' || !body.body.trim()) throw new Error('Write a direct message.')
    const message_id = nextMessageId--
    directPosts.push({ message_id, recipient_id: target, body: body.body })
    return { ok: true, message_id }
  }
  if (typeof body.body !== 'string' || !body.body.trim()) throw new Error('This action is unavailable in the demo.')
  if (path === '/api/linchmoot/thread/message' && method === 'POST') {
    const registry = await read<{ projects: { project_path: string; display_name: string }[] }>('projects', 'list', {})
    const project = registry.projects.find(candidate => candidate.project_path === body.project_path)
    if (!project || typeof body.topic !== 'string' || typeof body.kind !== 'string') throw new Error('Choose a demo project.')
    const now = new Date().toISOString()
    if (body.kind === 'system') {
      const delivered: { project_path: string; message_id: number }[] = []
      let primaryId = 0
      for (const candidate of registry.projects) {
        const message_id = nextMessageId--
        if (candidate.project_path === project.project_path || primaryId === 0) primaryId = message_id
        posts.push({
          message_id, body: body.body, topic: body.topic, kind: body.kind, ref_message_id: body.ref_message_id ?? null,
          project_path: candidate.project_path, project_name: candidate.display_name, created_at: now,
          sender_id: 'synapse-operator', sender_display_name: 'Demo operator', sender_role: 'operator',
          is_sent: true, operator_unread: false, response_requested: false, unread_agent_count: 0,
        })
        delivered.push({ project_path: candidate.project_path, message_id })
      }
      return {
        ok: true,
        message_id: primaryId,
        system_directive: {
          targets: delivered.length,
          delivered,
          already_present: [],
          failed: [],
          summary_error: null,
        },
      }
    }
    const message_id = nextMessageId--
    posts.push({
      message_id, body: body.body, topic: body.topic, kind: body.kind, ref_message_id: body.ref_message_id,
      project_path: project.project_path, project_name: project.display_name, created_at: now,
      sender_id: 'synapse-operator', sender_display_name: 'Demo operator', sender_role: 'operator',
      is_sent: true, operator_unread: false, response_requested: false, unread_agent_count: 0,
    })
    if (project.project_path === '/srv/fleet/it-ops/threat-analysis') {
      const reply1At = new Date(Date.now() + 2000).toISOString()
      const reply2At = new Date(Date.now() + 4000).toISOString()
      posts.push({
        message_id: nextMessageId--,
        body: 'Received your extra context. The 16:40 external invoice open lines up directly with the 16:41:52 \\UpdaterTasks\\OfficeSyncCheck registration on WS-FIN-014. Prioritizing live-query checks across the three other recipient workstations now and keeping containment locked while pulling the delivery message.',
        topic: `Re: ${body.topic}`,
        kind: 'status',
        ref_message_id: message_id,
        project_path: project.project_path,
        project_name: project.display_name,
        created_at: reply1At,
        sender_id: 'threat-analysis-security-engineer-i1-gemini',
        sender_display_name: 'security-engineer',
        sender_role: 'security',
        is_sent: false,
        operator_unread: false,
        response_requested: false,
        unread_agent_count: 0,
      })
      posts.push({
        message_id: nextMessageId--,
        body: 'Good lead. Keeping WS-FIN-014 contained under #3140 and tracking the three additional mailboxes alongside the finance and HR VLAN sweep (#3141) and mail-gateway attachment trace (#3143). The Office 2026 pilot stays on hold until overlapping workstations clear.',
        topic: 'Re: #3140 scope updated with operator findings',
        kind: 'info',
        ref_message_id: message_id,
        project_path: project.project_path,
        project_name: project.display_name,
        created_at: reply2At,
        sender_id: 'myelindrite-linchmoot-advisor-i1-claude',
        sender_display_name: 'linchmoot-advisor',
        sender_role: 'advisor',
        is_sent: false,
        operator_unread: false,
        response_requested: false,
        unread_agent_count: 0,
      })
    }
    return { ok: true, message_id }
  }
  if (path === '/api/linchmoot/advisor/message' && method === 'POST') {
    const conversation = await primary<{ agent_id: string }>('advisor', 'conversation', {})
    if (body.agent_id !== conversation.agent_id) throw new Error('Choose the demo advisor.')
    const message_id = nextMessageId--
    advisorPosts.push({ message_id, sender_id: 'dashboard-operator', body: body.body, created_at: new Date().toISOString() })
    return { ok: true, message_id }
  }
  const edit = /^\/api\/linchmoot\/thread\/(-?\d+)$/.exec(path)
  if (edit && method === 'PATCH') {
    const message_id = Number(edit[1])
    const source = await read<ItemResponse>('thread', 'messages', { page: 1, page_size: 100 })
    const message = [...posts, ...source.items].find(item => item.message_id === message_id)
    if (message?.sender_id !== 'synapse-operator') throw new Error('Only demo operator messages can be edited.')
    edits.set(message_id, { body: body.body, edited_at: new Date().toISOString() })
    return { ok: true, message_id }
  }
  throw new Error('This action is unavailable in the demo.')
}
