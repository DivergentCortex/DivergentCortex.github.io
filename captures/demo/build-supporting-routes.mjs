// Build the supporting Synapse routes from the fictional project, task and thread fixtures.
// Usage: node captures/demo/build-supporting-routes.mjs <output-directory>
// The existing route files supply field names and container shapes. Output goes to a staging directory.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const served = resolve(here, '../../web/pages/synapse/config')
const outputArg = process.argv[2]
assert.ok(outputArg, 'Pass a staging directory')
const output = resolve(outputArg)
assert.notEqual(output, served, 'Use a staging directory outside the served config')
mkdirSync(output, { recursive: true })
assert.notEqual(realpathSync(output), realpathSync(served), 'Use a staging directory outside the served config')

const read = (dir, name) => JSON.parse(readFileSync(join(dir, name + '.json'), 'utf8'))
const projects = read(here, 'projects').views.list.response.projects
const tasks = read(here, 'served/tasks').views.list
const messages = read(here, 'thread').views.messages.all_projects.response.items
const end = messages.at(-1).created_at
const DAY_MILLISECONDS = 24 * 60 * 60 * 1000
const asTimestamp = value => Date.parse(value.replace(' ', 'T') + 'Z')
const dayStart = asTimestamp(end) - DAY_MILLISECONDS
const isRecent = value => value && asTimestamp(value) >= dayStart && asTimestamp(value) <= asTimestamp(end)
const advisor = messages.find(row => row.sender_role === 'advisor')?.sender_id
const home = projects.find(row => row.project_path.endsWith('/myelindrite')).project_path
assert.ok(advisor, 'Demo thread must have an advisor')

const routeNames = ['fleet', 'sessions', 'advisor', 'research']
const contracts = process.env.SYNAPSE_DEMO_CONTRACT_DIR ?? served
const schemas = Object.fromEntries(routeNames.map(name => [name, read(contracts, name).views]))
const arrayCountKeys = new Set(['available', 'count', 'returned', 'total', 'current_count', 'earlier_count'])
const terminal = new Set(['resolved', 'retired', 'superseded', 'invalid'])

function emptyShape(schema) {
  return Object.fromEntries(Object.entries(schema).map(([key, value]) => {
    if (Array.isArray(value)) return [key, []]
    if (value && typeof value === 'object' && key !== 'service_version') return [key, emptyShape(value)]
    if (arrayCountKeys.has(key)) return [key, 0]
    if (key === 'ok' || key === 'complete') return [key, true]
    return [key, null]
  }))
}

function routeViews(route, projectResponses, keyed = {}) {
  return Object.fromEntries(Object.entries(schemas[route]).map(([name, schema]) => {
    const extra = keyed[name] ?? {}
    const indexes = Object.fromEntries(Object.keys(schema).filter(key => key.startsWith('by_')).map(key => [key, extra[key] ?? {}]))
    if (!schema.response) return [name, indexes]
    const reads = projects.map(({ project_path }) => ({
      project_path,
      query: { project_path },
      response: { ...emptyShape(schema.response), ...projectResponses(project_path, name) },
    }))
    const [primary, ...captures] = reads
    return [name, { query: primary.query, response: primary.response, captures, ...indexes }]
  }))
}

const messageLists = new Map(projects.map(({ project_path }) => [
  project_path, messages.filter(row => row.project_path === project_path),
]))
const onlineSeats = Object.values(read(here, 'online-seats')).flat()
const observations = read(here, 'seat-observations')
const rosterFile = read(resolve(here, '../../web/pages/synapse/config/data/post_api'), 'agents').views.roster
const roster = [rosterFile, ...rosterFile.captures].flatMap(view => view.response.items)
const taskLists = new Map([tasks, ...tasks.captures].map(read => [read.query.project_path, read.response.items]))
const decide = row => ({
  decision_id: row.message_id, project_path: row.project_path, author_id: row.sender_id,
  decision_text: row.body, rationale: null, consequences: null,
  source_message_id: row.message_id, created_at: row.created_at,
})
const resolutions = messages.filter(row => row.kind === 'decision').map(decide)

function terminalReadings(project, view) {
  const seats = roster.filter(seat => project === null || seat.project_path === project)
  if (view === 'terminal-panes') return { rows: seats.map(seat => {
    const sample = observations[seat.agent_id]
    return {
      agent_id: seat.agent_id, session: seat.tmux_session, project_path: seat.project_path,
      harness: sample.harness, model_displayed: sample.model, effort_displayed: sample.effort ?? null,
      reading_status: 'read', reading_age_seconds: 3, reading_stale_seconds: 45,
      activity: seat.activity, state: 'idle', generation_hash: seat.tmux_session,
      context_used_pct: sample.percent_used ?? null, context_left_pct: sample.percent_left ?? null,
      context_window: sample.context_window, used: sample.used ?? null, last_seen_at: seat.last_activity_at,
    }
  }) }
  const sessions = seats.map(seat => {
    const sample = observations[seat.agent_id]
    const moving = sample.movement === 'fresh'
    return {
      agent_id: seat.agent_id, tmux_session: seat.tmux_session, project_path: seat.project_path,
      terminal_movement_state: sample.movement, terminal_movement_label: moving ? 'Moving' : 'Unchanged',
      terminal_movement_value_state: moving ? 'good' : 'neutral',
      terminal_movement_age_seconds: sample.movement_age,
      tool_activity_state: 'unknown', tool_activity_label: 'No sample',
    }
  })
  if (view === 'terminal-inventory') return { inventory_fresh: true, sessions }
  return { items: sessions }
}

function fleetResponse(project, name) {
  const work = project === null ? [...taskLists.values()].flat() : taskLists.get(project) ?? []
  const active = work.filter(row => row.owner_id && ['in_progress', 'review', 'reviewing', 'rework'].includes(row.status))
  const done = work.filter(row => row.status === 'resolved' && isRecent(row.completed_at))
  const remaining = work.filter(row => !terminal.has(row.status))
  const seats = Array.from(new Map(active.map(row => [row.owner_id, {
    agent_id: row.owner_id, task_id: row.task_id, task_status: row.status,
    task_title: row.title, state: row.status, display_name: row.owner_id,
  }])).values())
  const recentMessages = project === null ? messages : messageLists.get(project)
  switch (name) {
    case 'terminal-panes':
    case 'terminal-inventory':
    case 'terminal-frames':
      return terminalReadings(project, name)
    case 'summary':
      return {
        seats, as_of: end, total_seats: onlineSeats.filter(id => project === null || id.startsWith(project.split('/').at(-1) + '-')).length,
        working_seats: seats.filter(row => row.state === 'in_progress').length,
        reviewing_seats: seats.filter(row => ['review', 'reviewing'].includes(row.state)).length,
      }
    case 'services':
      return { services: [
        { id: 'synapse-coordinator', name: 'Synapse coordinator', status: 'running', transport: null, memory_mb: null },
        { id: 'terminal-watcher', name: 'Terminal watcher', status: 'running', transport: null, memory_mb: null },
        { id: 'review-dispatch', name: 'Review dispatch', status: 'running', transport: null, memory_mb: null },
      ] }
    case 'health':
      return { server_time: end, projects: projects.length, tasks: [...taskLists.values()].flat().length,
        thread_messages: messages.length, health_status: { overall: 'healthy' } }
    case 'decisions': {
      const items = project === home ? resolutions : resolutions.filter(row => row.project_path === project)
      return { items, page: 1, available: items.length, returned: items.length }
    }
    case 'work-status':
      return {
        active_now: active,
        done_24h: { tasks: done, task_count: done.length, thread_count: null, threads_resolved: null },
        remaining: {
          tasks: remaining, by_phase: null, task_count: remaining.length,
          message_count: recentMessages.length, messages_awaiting: null,
        },
      }
    default:
      return {}
  }
}

function advisorResponse(project, name) {
  const thread = messageLists.get(project)
  const conversation = thread.filter(row => row.sender_id === advisor || row.caused_by_agent_id === advisor ||
    row.pending_recipients.includes(advisor) || row.read_recipients.includes(advisor))
  const pending = conversation.filter(row => row.operator_unread)
  const opened = conversation.filter(row => !row.operator_unread)
  const alerts = (taskLists.get(project) ?? []).filter(row => row.needs_operator && !terminal.has(row.status))
  switch (name) {
    case 'agents':
      return { agents: project === home ? [{ agent_id: advisor, display_name: 'Advisor', activity: 'working',
        runtime_presence: 'online', routing_suppressed: false, advisor_reachable: true, capabilities: [] }] : [] }
    case 'conversation':
      return { agent_id: advisor, total: conversation.length, messages: conversation.map(row => ({
        message_id: row.message_id, sender_id: row.sender_id,
        recipient_id: [...row.pending_recipients, ...row.read_recipients][0] ?? null,
        body: row.body, kind: row.kind, created_at: row.created_at, attachments: row.attachments,
      })) }
    case 'unread-state':
      return { agent_id: advisor, latest_message_id: conversation.at(-1)?.message_id ?? null,
        last_read_message_id: opened.at(-1)?.message_id ?? null, unread_count: pending.length }
    case 'attention':
      return { current: alerts.map(row => ({ task_id: row.task_id, title: row.title })), current_count: alerts.length,
        earlier_count: 0, available: alerts.length, returned: alerts.length }
    default:
      return {}
  }
}

const groupedSessions = Map.groupBy(messages.filter(row => row.session_id != null), row => row.session_id)
const sessionDetails = {}, sessionRecaps = {}, sessionAgents = {}
const sessionLists = new Map(projects.map(row => [row.project_path, []]))
for (const [session_id, rows] of groupedSessions) {
  const first = rows[0]
  const projectPaths = new Set(rows.map(row => row.project_path))
  const summary = {
    session_id, project_path: first.project_path, created_at: first.created_at, label: first.topic,
    status: null, phase: null, proposal_to: null, proposal_by: null, proposal_at: null,
    proposal_votes_json: null, proposal_escalated: null, recap_summary: null, recap_json: null,
    superseded_at: null, superseded_by: null, prior_phase: null, is_paused: null,
    proposal_round_id: null, proposal_eligible_ids: null, recap_thread_count: rows.length,
    recap_handoff_count: null, recap_phase_at_close: null,
  }
  for (const project of projectPaths) sessionLists.get(project)?.push(summary)
  const query = { session_id }
  sessionDetails[session_id] = { query, response: { ok: true, session: summary, service_version: null } }
  sessionRecaps[session_id] = { query, response: { ok: true, recap: null, service_version: null } }
  const bySender = new Map(rows.filter(row => row.sender_id !== 'synapse-operator' && row.sender_id !== 'synapse-system').map(row => [row.sender_id, row]))
  sessionAgents[session_id] = { query, response: {
    ok: true, service_version: null, agents: [...bySender.values()].map(row => ({
      agent_id: row.sender_id, display_name: row.sender_display_name, role: row.sender_role,
      model_provider: row.sender_model_provider, last_seen_at: row.created_at, status: null,
      transport: null, tmux_session: null, joined_at: null, left_at: null,
      role_at_join: null, enrollment_source: null, enrolled_by: null,
    })),
  } }
}

function sessionResponse(project, name) {
  if (name === 'list') {
    const sessions = sessionLists.get(project)
    return { sessions, available: sessions.length, returned: sessions.length }
  }
  if (name === 'summary') {
    const decisions = resolutions.filter(row => row.project_path === project)
    const tasks_shipped = (taskLists.get(project) ?? []).filter(row => row.status === 'resolved' && isRecent(row.completed_at))
    return { project_path: project, decisions, tasks_shipped,
      counts: { decisions: decisions.length, handoffs: 0, tasks_shipped: tasks_shipped.length } }
  }
  return {}
}

const researchRows = messages.filter(row => row.kind === 'problem_brief').map(row => ({
  research_id: row.message_id, project_path: row.project_path, created_by: row.sender_id, created_at: row.created_at,
  source_kind: 'thread', source_path: null, title: row.topic, body: row.body, revision_count: 1, task_id: row.ref_task_id,
}))
function researchResults(items) {
  return { ok: true, items, returned: items.length, available: items.length, complete: true,
    continuation: null, service_version: null }
}
const researchDetails = {}
const researchByTask = {}
for (const record of researchRows) {
  const { research_id, project_path, task_id, created_by, created_at, title, body } = record
  const revision = { revision_id: research_id, revision_seq: 1, title, body, author_id: created_by, created_at }
  const associations = task_id == null ? [] : [{
    association_id: research_id, research_id, project_path, target_kind: 'task',
    task_id, message_id: research_id, created_by, created_at,
  }]
  researchDetails[research_id] = { query: { research_id, project_path }, response: {
    ok: true, record, revision, citations: [], associations, history: [revision],
    returned_revisions: 1, available_revisions: 1, complete: true, service_version: null,
  } }
  if (task_id != null) {
    const items = researchRows.filter(other => other.task_id === task_id)
    researchByTask[task_id] = { query: { project_path, task_id }, response: researchResults(items) }
  }
}

const viewBodies = {
  fleet: routeViews('fleet', fleetResponse),
  advisor: routeViews('advisor', advisorResponse),
  sessions: routeViews('sessions', sessionResponse, {
    detail: { by_session_id: sessionDetails },
    recap: { by_session_id: sessionRecaps },
    agents: { by_session_id: sessionAgents },
    active: { by_project_path: Object.fromEntries(projects.map(({ project_path }) => [
      project_path, { query: { project_path }, response: { ok: true, session: null, service_version: null } },
    ])) },
  }),
  research: routeViews('research', project => researchResults(researchRows.filter(row => row.project_path === project)), {
    search: { by_task_id: researchByTask },
    detail: { by_research_id: researchDetails },
  }),
}

for (const view of ['summary', 'health', 'services', 'terminal-panes', 'terminal-inventory', 'terminal-frames']) {
  const target = viewBodies.fleet[view]
  target.all_projects = { query: {}, response: { ...emptyShape(schemas.fleet[view].response), ...fleetResponse(null, view) } }
}

for (const name of routeNames) {
  const destination = join(output, name + '.json')
  const body = { route: '/api/synapse/' + name, capture: { run: 'synapse-demo', api: '/api/synapse' }, views: viewBodies[name] }
  writeFileSync(destination, JSON.stringify(body, null, 2) + '\n')
}
console.log(`Staged ${routeNames.length} routes for ${projects.length} demo projects and ${groupedSessions.size} thread sessions.`)
