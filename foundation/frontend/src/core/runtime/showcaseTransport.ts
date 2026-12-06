import { readPalimpsestShowcase } from '../../../../../web/pages/palimpsest/data/showcase.ts'
import { createCaptureReader, readViewFromFile, type ViewParams } from '../data/captureSource.ts'

const directory = '/web/pages/synapse/config/data/post_api/'
const operatorSession = '/api/synapse/operator/session'
const scopedFleetViews = new Set(['health', 'services', 'summary', 'terminal-inventory', 'terminal-frames', 'terminal-panes', 'terminal-history'])
let reader: ReturnType<typeof createCaptureReader> | undefined

type Row = Record<string, unknown>
type ItemResponse = Row & { items: Row[] }
const posts: Row[] = []
const advisorPosts: Row[] = []
const edits = new Map<number, Row>()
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
  return modelCatalog ??= fetch(new URL('/web/pages/synapse/config/showcase-models.json', window.location.origin)).then(response => {
    if (!response.ok) throw new Error('The demo model catalog is unavailable.')
    return response.json()
  })
}


function captures() {
  return reader ??= createCaptureReader({ source: 'json', json: new URL(directory, window.location.origin).href })
}

async function read<T>(route: string, view: string, params: ViewParams) {
  const result = await captures().readView<T>(route, view, params)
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
  const replayUntil = params.replay_until === undefined ? null : Number(params.replay_until)
  if (replayUntil !== null && !Number.isSafeInteger(replayUntil)) throw new Error('Invalid incident replay point.')
  const local = replayUntil === null ? posts.filter(post => !project || post.project_path === project).slice().reverse() : []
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

async function taskList(params: Record<string, string>) {
  const source = await read<ItemResponse>('tasks', 'list', { project_path: params.project_path })
  const term = params.q?.trim().toLowerCase()
  const items = source.items.filter(item =>
    (!params.status || item.status === params.status) &&
    (!params.owner_id || item.owner_id === params.owner_id) &&
    (!term || [item.task_id, item.title, item.owner_id].some(value => String(value ?? '').toLowerCase().includes(term.replace(/^#/, '')))))
  return listPage(source, items, params)
}

async function primary<T>(route: string, view: string, params: Record<string, string>) {
  const file = await captures().loadRoute(route)
  const seed = file.views?.[view] as { query?: Record<string, string> } | undefined
  const result = readViewFromFile<T>(file, view, {
    ...(seed?.query ?? {}),
    ...(params.project_path ? { project_path: params.project_path } : {}),
  })
  if (!result.ok) throw new Error(result.message)
  return result.response
}

export async function readShowcaseResponse(path: string): Promise<unknown> {
  const url = new URL(path, window.location.origin)
  if (url.pathname.startsWith('/upstream/palimpsest/')) return readPalimpsestShowcase(url)
  if (url.pathname === operatorSession) return { authenticated: true, demo: true }
  if (url.pathname === '/api/synapse/settings/codex-compaction') {
    const source = await read<Row>('settings', 'codex-compaction', {})
    const enabled = settingsOverrides.get('notify.sweep.codex_auto_compaction_enabled')
    return enabled === undefined ? source : { ...source, worker_state: enabled === 'true' ? 'enabled' : 'disabled' }
  }
  if (url.pathname === '/api/synapse/settings/catalog') {
    const source = await read<Catalog>('settings', 'catalog', {})
    return { ...source, groups: source.groups.map(group => ({
      ...group, items: group.items.map(item => ({
        ...item, effective_value: settingsOverrides.get(item.key) ?? item.effective_value,
      })),
    })) }
  }
  if (url.pathname === '/upstream/synapse/api/dispatch/fleet') {
    const source = await read<{ ok: boolean; gates: Record<string, Row> }>('dispatch', 'fleet', {})
    const gates = Object.fromEntries(Object.entries(source.gates).map(([stage, gate]) => [
      stage, dispatchOverrides.has(stage) ? { ...gate, enabled: dispatchOverrides.get(stage), set_by: 'Demo operator' } : gate,
    ]))
    return { ...source, gates }
  }
  if (url.pathname === '/api/synapse/operator/codex-models') return showcaseModels()
  const match = /^\/upstream\/synapse\/api\/synapse\/([a-z-]+)$/.exec(url.pathname)
  const view = url.searchParams.get('view')
  if (!match || !view) throw new Error('This request has no demo response.')

  const route = match[1]
  url.searchParams.delete('view')
  const params = Object.fromEntries(url.searchParams)
  if (route === 'thread' && view === 'messages') return threadMessages(params)
  if (route === 'tasks' && view === 'list' && params.project_path) return taskList(params)
  if (route === 'agents' && view === 'roster' && params.q && params.project_path) {
    const source = await read<ItemResponse>(route, view, { project_path: params.project_path, agent_id: null })
    return listPage(source, source.items.filter(seat => seat.agent_id === params.q), params)
  }
  if (route === 'projects' && params.project_path && Object.hasOwn(projectSettingColumns, view)) {
    const source = await read<Row>(route, view, params)
    const enabled = projectSettings.get(view + ':' + params.project_path)
    return enabled === undefined ? source : { ...source, [projectSettingColumns[view]]: enabled }
  }
  if (route === 'advisor' && !params.project_path) {
    const source = await primary<Row>(route, view, params)
    if (view !== 'conversation') return source
    const messages = [...(source.messages as Row[] ?? []), ...advisorPosts]
    return { ...source, messages, total: messages.length }
  }

  if (route === 'fleet' && view === 'terminal-panes') {
    const captured = await captures().readView<{ rows: Row[] }>(route, view, params)
    if (!captured.ok) throw new Error(captured.message)
    return { ...captured.response, rows: captured.response.rows.map(row => ({ ...row, ...paneOverrides.get(String(row.agent_id)) })) }
  }

  const result = await captures().readView(route, view, params)
  if (result.ok) return result.response
  if (route === 'fleet' && scopedFleetViews.has(view)) return primary(route, view, params)
  if (route === 'agents' && view === 'roster' && params.only_online === 'true' && !params.page) {
    return read(route, view, { ...params, page: '1' })
  }
  if (route === 'agents' && params.agent_id && (view === 'tokens' || view === 'context')) return primary(route, view, params)
  throw new Error('This view has no matching demo response.')
}

export async function writeShowcaseResponse(path: string, payload: object, method: 'POST' | 'PATCH'): Promise<unknown> {
  if (path === operatorSession + '/refresh' && method === 'POST') return { csrf_token: 'local-showcase' }
  const body = payload as Row
  if (method === 'POST' && path === '/api/synapse/settings/override') {
    const source = await read<Catalog>('settings', 'catalog', {})
    const item = source.groups.flatMap(group => group.items).find(entry => entry.key === body.key)
    const valid = item?.value_type === 'boolean' ? typeof body.value === 'boolean'
      : item?.value_type === 'integer' ? Number.isSafeInteger(body.value)
      : typeof body.value === 'string'
    if (!item?.global_editable || !valid) throw new Error('Choose an editable demo setting and a valid value.')
    settingsOverrides.set(item.key, String(body.value))
    return { ok: true }
  }
  const dispatch = /^\/api\/synapse\/settings\/dispatch\/(review|sync|documentation)$/.exec(path)
  if (method === 'POST' && dispatch && typeof body.enabled === 'boolean') {
    dispatchOverrides.set(dispatch[1], body.enabled)
    return { ok: true }
  }
  const setting = /^\/api\/synapse\/settings\/project\/([a-z_]+)$/.exec(path)?.[1].replaceAll('_', '-')
  if (method === 'POST' && setting && Object.hasOwn(projectSettingColumns, setting)
    && typeof body.project_path === 'string' && typeof body.enabled === 'boolean') {
    await read('projects', setting, { project_path: body.project_path })
    projectSettings.set(setting + ':' + body.project_path, body.enabled)
    return { ok: true }
  }
  const compact = /^\/api\/synapse\/agents\/([^/]+)\/compact$/.exec(path)
  if (method === 'POST' && (compact || path === '/api/synapse/session-input/send')) {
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
      last_seen_at: new Date(now.getTime() + 1).toISOString(),
    })
    return { ok: true, result: 'delivered', target_session: pane.session, created_at: now.toISOString() }
  }
  if (typeof body.body !== 'string' || !body.body.trim()) throw new Error('This action is unavailable in the demo.')
  if (path === '/api/synapse/thread/message' && method === 'POST') {
    const registry = await read<{ projects: { project_path: string; display_name: string }[] }>('projects', 'list', {})
    const project = registry.projects.find(candidate => candidate.project_path === body.project_path)
    if (!project || typeof body.topic !== 'string' || typeof body.kind !== 'string') throw new Error('Choose a demo project.')
    const message_id = nextMessageId--
    posts.push({
      message_id, body: body.body, topic: body.topic, kind: body.kind, ref_message_id: body.ref_message_id,
      project_path: project.project_path, project_name: project.display_name, created_at: new Date().toISOString(),
      sender_id: 'synapse-operator', sender_display_name: 'Demo operator', sender_role: 'operator',
      is_sent: true, operator_unread: false, response_requested: false, unread_agent_count: 0,
    })
    return { ok: true, message_id }
  }
  if (path === '/api/synapse/advisor/message' && method === 'POST') {
    const conversation = await primary<{ agent_id: string }>('advisor', 'conversation', {})
    if (body.agent_id !== conversation.agent_id) throw new Error('Choose the demo advisor.')
    const message_id = nextMessageId--
    advisorPosts.push({ message_id, sender_id: 'dashboard-operator', body: body.body, created_at: new Date().toISOString() })
    return { ok: true, message_id }
  }
  const edit = /^\/api\/synapse\/thread\/(-?\d+)$/.exec(path)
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
