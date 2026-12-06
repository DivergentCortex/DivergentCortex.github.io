// Usage: node captures/demo/build-demo-agents.mjs <output.json>
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const contractPath = process.env.SYNAPSE_DEMO_CONTRACT_DIR
const { views: contract } = contractPath
  ? JSON.parse(readFileSync(contractPath + '/agents.json', 'utf8'))
  : read('../../web/pages/synapse/config/data/post_api/agents.json')
const { views: projects } = read('./projects.json')
const { views: tasks } = read('./served/tasks.json')
const { views: thread } = read('./thread.json')
const messages = thread.messages.all_projects.response.items
const taskLists = [tasks.list, ...tasks.list.captures]
const online = new Set(Object.values(read('./online-seats.json')).flat())
const projectRows = projects.list.response.projects
const version = projects.list.response.service_version
const seatIDs = [...online]
const observations = read('./seat-observations.json')
const outputSamples = read('./seat-output-samples.json')
const heldStatuses = new Set(['claimed', 'in_progress', 'review', 'reviewing', 'rework'])
const taskRows = taskLists.flatMap(({ response }) => response.items)
const idleSeats = new Set(['axon-axon-maestro-i1-claude', 'office-2026-powershell-7-expert-i1-gemini'])

const allSeats = seatIDs.map(agent_id => {
  const project = projectRows.find(({ project_path }) => agent_id.startsWith(project_path.split('/').at(-1) + '-'))
  assert.ok(project, agent_id)
  const name_project = project.project_path.split('/').at(-1)
  assert.ok(observations[agent_id], agent_id)
  const message = messages.find(row => row.sender_id === agent_id)
  assert.ok(message, agent_id)
  const name_agent = message.sender_persona
  const model_provider = String(message.sender_model_provider).toLowerCase()
  const isOnline = online.has(agent_id)
  const heldTask = taskRows.find(task => task.owner_id === agent_id && heldStatuses.has(task.status))
  const activity = idleSeats.has(agent_id) ? 'idle' : heldTask?.status === 'review' || heldTask?.status === 'reviewing' ? 'reviewing' : 'working'
  const group = activity === 'idle' ? 'idle' : 'working'
  return {
    agent_id,
    project_path: project.project_path,
    display_name: message.sender_display_name,
    role: message.sender_role,
    persona: name_agent,
    model_provider,
    name_project,
    name_agent,
    name_instance: agent_id.match(/-(i\d+)-/)?.[1] ?? null,
    name_provider: message.sender_presentation.runtime_client,
    last_seen_at: message.created_at,
    last_seen_display: message.created_at,
    last_activity_at: message.created_at,
    status: isOnline ? 'active' : 'offline',
    runtime_presence: isOnline ? 'online' : 'offline',
    activity,
    activity_group: group,
    activity_reason: { code: activity, summary: heldTask?.title ?? message.topic, task_id: heldTask?.task_id ?? null },
    task_status: heldTask?.status ?? null,
    task_review_attempts: heldTask?.review_attempts ?? null,
    lifecycle: 'active',
    tmux_session: 'demo-' + agent_id,
    terminal_watched: true,
    quiet_display: activity === 'idle' ? 'On standby' : null,
    surface: 'terminal',
    running_version: null,
    last_activity_tool: null,
  }
})

function emptyResponse(response) {
  return Object.fromEntries(Object.entries(response).map(([key, value]) => {
    if (key === 'ok' || key === 'complete') return [key, true]
    if (key === 'service_version') return [key, version]
    if (Array.isArray(value)) return [key, []]
    if (['total', 'available', 'returned'].includes(key)) return [key, 0]
    return [key, null]
  }))
}

function roster(items, query) {
  const groups = [...new Set(items.map(seat => seat.activity_group))]
  return {
    ...emptyResponse(contract.roster.response), items, page: query.page ?? null, page_size: query.page_size ?? null,
    total: items.length, available: items.length, returned: items.length,
    group_counts: groups.map(activity_group => ({ activity_group, count: items.filter(seat => seat.activity_group === activity_group).length })),
    idle_agent_ids: items.filter(seat => seat.activity_group === 'idle').map(seat => seat.agent_id),
  }
}

function scopedReads(pick) {
  return projectRows.map(({ project_path }) => {
    const query = { project_path, agent_id: null }
    return { project_path, query, response: pick(project_path, query) }
  })
}

const views = Object.fromEntries(Object.entries(contract).map(([name, view]) => {
  const response = emptyResponse(view.response)
  if (!Object.hasOwn(view.query, 'project_path')) return [name, { query: { agent_id: null }, response }]
  const [first, ...captures] = scopedReads(() => response)
  return [name, { query: first.query, response, captures }]
}))
const [firstRoster, ...rosterCaptures] = scopedReads((path, query) => roster(allSeats.filter(seat => seat.project_path === path), query))
const onlineQuery = { only_online: 'true', page: 1, page_size: 100 }
views.roster = {
  query: firstRoster.query, response: firstRoster.response, captures: rosterCaptures,
  online: { query: onlineQuery, response: roster(allSeats.filter(seat => online.has(seat.agent_id)), onlineQuery) },
}
// Save the exact requests made by Visage's Fleet filters, including the project-scoped variants.
const fleetGroups = new Map([
  [null, 'working'], ['active', 'working'], ['stalled', 'stalled'],
  ['idle', 'idle'], ['attention', 'attention'], ['offline', 'offline'],
])
views.roster.fleet = [null, ...projectRows.map(project => project.project_path)].flatMap(project_path =>
  [...fleetGroups].map(([activity_group, fixtureGroup]) => {
    const query = { only_online: activity_group !== 'offline', page_size: 100 }
    if (project_path !== null) query.project_path = project_path
    if (activity_group !== null) query.activity_group = activity_group
    const scoped = allSeats.filter(seat => project_path === null || seat.project_path === project_path)
    const items = scoped.filter(seat => activity_group === null ? online.has(seat.agent_id) : seat.activity_group === fixtureGroup)
    return { query, response: roster(items, query) }
  })
)
views.readiness.by_agent_id = Object.fromEntries(allSeats.map(seat => [
  seat.agent_id,
  {
    query: { project_path: seat.project_path, agent_id: seat.agent_id },
    response: { ...emptyResponse(contract.readiness.response), agent_id: seat.agent_id, ready: online.has(seat.agent_id) },
  },
]))

const tokenCount = value => value ? Number.parseInt(value, 10) * 1000 : null
views.context.by_agent_id = Object.fromEntries(allSeats.map(seat => {
  const sample = observations[seat.agent_id]
  const rows = [{
    agent_id: seat.agent_id, context_state: 'fresh',
    percent_used: sample.percent_used ?? null, percent_remaining: sample.percent_left ?? null,
    context_window_tokens: tokenCount(sample.context_window), used_tokens: tokenCount(sample.used),
    used_tokens_estimated: false, captured_at: seat.last_activity_at,
  }]
  return [seat.agent_id, { query: { agent_id: seat.agent_id },
    response: { ...emptyResponse(contract.context.response), rows, returned: rows.length, available: rows.length } }]
}))

views.tokens.by_agent_id = Object.fromEntries(allSeats.map(seat => {
  const work = taskRows.flatMap(task => tasks.ledger.by_task_id[task.task_id].response.ledger
    .filter(entry => entry.type === 'W' && entry.author_id === seat.agent_id).map(entry => ({ task, entry })))
  const reviewedTasks = taskRows.filter(task => tasks.reviews.by_task_id[task.task_id].response.reviews
    .some(review => review.reviewer_id === seat.agent_id))
  const item = {
    agent_id: seat.agent_id,
    tasks_worked: new Set(work.map(({ task }) => task.task_id)).size,
    tasks_resolved: taskRows.filter(task => task.owner_id === seat.agent_id && task.status === 'resolved').length,
    tasks_reviewed: reviewedTasks.length,
    work_submissions: work.length,
    rework_submissions: null,
    assigned_total_tokens_observed_sum: null, assigned_output_tokens_observed_sum: outputSamples[seat.agent_id].on_tasks, active_work_seconds: null,
  }
  return [seat.agent_id, { query: { agent_id: seat.agent_id },
    response: { ...emptyResponse(contract.tokens.response), items: [item], returned: 1, available: 1 } }]
}))

function itemsResponse(view, items) {
  return { ...emptyResponse(contract[view].response), items, returned: items.length, available: items.length }
}

const performance = allSeats.map(seat => {
  const owned = taskRows.filter(task => task.owner_id === seat.agent_id)
  const completed = owned.filter(task => task.status === 'resolved')
  const reviews = completed.map(task => tasks.reviews.by_task_id[task.task_id].response.reviews).filter(rows => rows.length > 0)
  const firstPass = reviews.filter(rows => rows.some(row => row.verdict === 'PASS') && rows.every(row => row.verdict !== 'REWORK')).length
  const reworkVerdicts = reviews.flat().filter(row => row.verdict === 'REWORK').length
  const held = completed.filter(task => task.claimed_at && task.completed_at).map(task =>
    (Date.parse(task.completed_at.replace(' ', 'T') + 'Z') - Date.parse(task.claimed_at.replace(' ', 'T') + 'Z')) / 1000
  ).filter(seconds => Number.isFinite(seconds) && seconds >= 0).sort((a, b) => a - b)
  const middle = Math.floor(held.length / 2)
  const median = held.length === 0 ? null : held.length % 2 ? held[middle] : (held[middle - 1] + held[middle]) / 2
  const reworkSubmissions = owned.reduce((count, task) => {
    const entries = tasks.ledger.by_task_id[task.task_id].response.ledger
    return count + entries.filter(entry => entry.type === 'W' && entry.author_id === seat.agent_id &&
      entries.some(previous => previous.verdict === 'REWORK' && previous.created_at < entry.created_at)).length
  }, 0)
  return {
    agent_persona: seat.persona, model_provider: seat.model_provider, project_path: seat.project_path,
    project_name: projectRows.find(project => project.project_path === seat.project_path).display_name,
    tasks_completed: completed.length, reviewed_completed_tasks: reviews.length, first_pass_tasks: firstPass,
    first_pass_rate_pct: reviews.length ? Math.round(100 * firstPass / reviews.length) : null,
    rework_rounds: reworkVerdicts, rework_submissions: reworkSubmissions, median_held_time: median,
    avg_review_iterations: null, avg_completion_time: null,
    tasks_measured: owned.length,
    ...outputSamples[seat.agent_id],
  }
})
const performanceView = 'performance'
views.performance = {
  query: {}, response: itemsResponse(performanceView, performance),
  captures: projectRows.map(({ project_path }) => ({
    project_path, query: { project_path },
    response: itemsResponse(performanceView, performance.filter(item => item.project_path === project_path)),
  })),
}
const percentage = (part, total) => total ? Math.round(100 * part / total) : null
const perResolved = (tokens, resolved) => resolved ? Math.round(tokens / resolved) : null
const scoreboard = performance.map(row => ({
  agent_persona: row.agent_persona, model_provider: row.model_provider,
  tasks_resolved: row.tasks_completed, tasks_reviewed: row.reviewed_completed_tasks, first_pass_pct: row.first_pass_rate_pct,
  tasks_measured: row.tasks_measured, output_tokens_on_tasks: row.on_tasks, output_tokens_no_task: row.no_task,
  output_tokens_per_resolved_task: perResolved(row.on_tasks, row.tasks_completed),
  first_pass_band: null, median_held_time_resolved: row.median_held_time,
  no_task_output_pct: percentage(row.no_task, row.on_tasks + row.no_task),
  no_task_band: null, rework_submissions: row.rework_submissions,
})).sort((a, b) => b.tasks_resolved - a.tasks_resolved)
const highestOutput = Math.max(...scoreboard.map(row => row.output_tokens_per_resolved_task ?? 0))
for (const row of scoreboard) {
  row.output_per_task_pct_of_max = row.output_tokens_per_resolved_task === null
    ? null : percentage(row.output_tokens_per_resolved_task, highestOutput)
}
const outputOnTasks = scoreboard.reduce((total, row) => total + row.output_tokens_on_tasks, 0)
const outputWithoutTask = scoreboard.reduce((total, row) => total + row.output_tokens_no_task, 0)
const resolvedCount = scoreboard.reduce((total, row) => total + row.tasks_resolved, 0)
views.scoreboard = { query: {}, response: itemsResponse('scoreboard', scoreboard) }
views['scoreboard-summary'] = { query: {}, response: itemsResponse('scoreboard-summary', [{
  agents_on_board: scoreboard.length,
  agents_resolving: scoreboard.filter(row => row.tasks_resolved > 0).length,
  tasks_resolved: resolvedCount,
  output_tokens_on_tasks: outputOnTasks,
  output_tokens_no_task: outputWithoutTask,
  output_tokens_per_resolved_task: perResolved(outputOnTasks, resolvedCount),
  no_task_output_pct: percentage(outputWithoutTask, outputOnTasks + outputWithoutTask),
  segments_waiting: 0,
}]) }

const taskOwners = new Set(taskLists.flatMap(({ response }) => response.items).map(task => task.owner_id).filter(Boolean))
for (const owner of taskOwners) assert.ok(seatIDs.includes(owner), `No demo seat for task owner ${owner}`)
for (const project of projectRows) {
  assert.equal(views.roster.online.response.items.filter(seat => seat.project_path === project.project_path).length, project.active_agents)
}
const output = process.argv[2]
assert.ok(output, 'Pass a staged output path')
writeFileSync(output, JSON.stringify({ route: '/api/synapse/agents', views }, null, 2) + '\n')
console.log(`Staged ${allSeats.length} seats in ${projectRows.length} projects with ${Object.keys(views).length} views`)
