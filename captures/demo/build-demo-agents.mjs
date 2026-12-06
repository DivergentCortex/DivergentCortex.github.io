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
const observations = read('./seat-observations.json')
const seatIDs = Object.keys(observations)
const outputSamples = read('./seat-output-samples.json')
const heldStatuses = new Set(['claimed', 'in_progress', 'review', 'reviewing', 'rework'])
const taskRows = taskLists.flatMap(({ response }) => response.items)

function latestSynapseTool(agent_id) {
  const events = []
  for (const row of messages) {
    if (row.sender_id === agent_id) events.push({ at: row.created_at, tool: 'post_to_thread' })
  }
  for (const task of taskRows) {
    for (const entry of tasks.ledger.by_task_id[task.task_id].response.ledger) {
      if (entry.author_id !== agent_id) continue
      if (entry.type === 'W') events.push({ at: entry.created_at, tool: 'record_task_work' })
      else if (entry.type === 'H') events.push({ at: entry.created_at, tool: 'write_handoff' })
    }
  }
  events.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
  return events.at(-1)?.tool ?? null
}

function reworkSubmissionCount(agent_id, owned) {
  return owned.reduce((count, task) => {
    const entries = tasks.ledger.by_task_id[task.task_id].response.ledger
    return count + entries.filter(entry => entry.type === 'W' && entry.author_id === agent_id &&
      entries.some(previous => previous.verdict === 'REWORK' && previous.created_at < entry.created_at)).length
  }, 0)
}

function resolvedHeldSeconds(completed) {
  return completed.filter(task => task.claimed_at && task.completed_at).map(task =>
    (Date.parse(task.completed_at.replace(' ', 'T') + 'Z') - Date.parse(task.claimed_at.replace(' ', 'T') + 'Z')) / 1000
  ).filter(seconds => Number.isFinite(seconds) && seconds >= 0).sort((a, b) => a - b)
}

const firstPassBand = (pct, reviewed) => reviewed < 3 || pct === null ? null : pct >= 75 ? 'ok' : pct >= 50 ? 'warning' : 'critical'
const noTaskBand = pct => pct === null ? null : pct < 25 ? 'ok' : pct < 50 ? 'warning' : 'critical'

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
  const standDown = messages.find(row => row.caused_by_agent_id === agent_id && /has left the project/i.test(row.body))
  const standDownReason = standDown?.body.match(/Stood down[^.]*\.?/i)?.[0] ?? 'Stood down'
  const heldTasks = taskRows.filter(task => task.owner_id === agent_id && heldStatuses.has(task.status))
  const heldTask = heldTasks[0]
  const activity = !isOnline ? 'offline' : heldTask?.status === 'review' || heldTask?.status === 'reviewing' ? 'reviewing' : 'working'
  const group = !isOnline ? 'offline' : 'working'
  const name_instance = agent_id.match(/-(i\d+)-/)?.[1] ?? null
  const lastSeenAt = !isOnline && standDown ? standDown.created_at : message.created_at
  const runtimeClient = message.sender_presentation.runtime_client
  return {
    agent_id,
    project_path: project.project_path,
    display_name: message.sender_display_name,
    role: message.sender_role,
    persona: name_agent,
    model_provider,
    name_project,
    name_agent,
    name_instance,
    instance_no: name_instance ? Number.parseInt(name_instance.slice(1), 10) : null,
    seat_key: [name_project, name_agent, runtimeClient].filter(Boolean).join('-'),
    name_provider: runtimeClient,
    last_seen_at: lastSeenAt,
    last_seen_display: lastSeenAt,
    last_activity_at: message.created_at,
    status: isOnline ? 'active' : 'offline',
    runtime_presence: isOnline ? 'online' : 'offline',
    activity,
    activity_group: group,
    activity_reason: !isOnline
      ? { code: 'offline', summary: standDownReason, task_id: null }
      : { code: activity, summary: heldTask?.title ?? message.topic, task_id: heldTask?.task_id ?? null },
    task_status: isOnline ? (heldTask?.status ?? null) : null,
    task_review_attempts: isOnline ? (heldTask?.review_attempts ?? null) : null,
    relief: {
      eligible: isOnline && heldTasks.length === 0,
      refused_reason: !isOnline ? 'Seat is offline' : heldTasks.length ? 'Seat holds active work' : null,
      holds_work: heldTasks.length > 0,
      task_ids: heldTasks.map(task => task.task_id),
    },
    lifecycle: isOnline ? 'active' : 'offline',
    tmux_session: 'demo-' + agent_id,
    terminal_watched: isOnline,
    quiet_display: !isOnline ? (standDown ? `Stood down ${standDown.created_at.slice(11, 16)}` : 'Offline') : null,
    surface: 'terminal',
    running_version: null,
    diverged_count: null,
    last_activity_tool: latestSynapseTool(agent_id),
    ...(runtimeClient === 'codex' && {
      model: observations[agent_id].model,
      codex_controls: {
        eligible: isOnline,
        reason: isOnline ? 'Terminal watched' : 'Seat is offline',
        reload_eligible: isOnline,
        reload_reason: isOnline ? 'Terminal watched' : 'Seat is offline',
      },
    }),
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
views.readiness.by_agent_id = Object.fromEntries(allSeats.map(seat => {
  const isOnline = online.has(seat.agent_id)
  return [
    seat.agent_id,
    {
      query: { project_path: seat.project_path, agent_id: seat.agent_id },
      response: {
        ...emptyResponse(contract.readiness.response),
        agent_id: seat.agent_id,
        ready: isOnline,
        reason: isOnline ? null : seat.activity_reason?.summary ?? null,
      },
    },
  ]
}))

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
  const owned = taskRows.filter(task => task.owner_id === seat.agent_id)
  const completed = owned.filter(task => task.status === 'resolved')
  const held = resolvedHeldSeconds(completed)
  const work = taskRows.flatMap(task => tasks.ledger.by_task_id[task.task_id].response.ledger
    .filter(entry => entry.type === 'W' && entry.author_id === seat.agent_id).map(entry => ({ task, entry })))
  const reviewedTasks = owned.filter(task => tasks.reviews.by_task_id[task.task_id].response.reviews.length > 0)
  const item = {
    agent_id: seat.agent_id,
    tasks_worked: new Set(work.map(({ task }) => task.task_id)).size,
    tasks_resolved: completed.length,
    tasks_reviewed: reviewedTasks.length,
    work_submissions: work.length,
    rework_submissions: reworkSubmissionCount(seat.agent_id, owned),
    assigned_total_tokens_observed_sum: null,
    assigned_output_tokens_observed_sum: outputSamples[seat.agent_id].on_tasks,
    active_work_seconds: held.length ? Math.round(held.reduce((sum, seconds) => sum + seconds, 0)) : null,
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
  const reviewedCompleted = completed.filter(task => tasks.reviews.by_task_id[task.task_id].response.reviews.length > 0)
  const reviews = reviewedCompleted.map(task => tasks.reviews.by_task_id[task.task_id].response.reviews)
  const firstPass = reviews.filter(rows => rows.some(row => row.verdict === 'PASS') && rows.every(row => row.verdict !== 'REWORK')).length
  const reworkVerdicts = reviews.flat().filter(row => row.verdict === 'REWORK').length
  const held = resolvedHeldSeconds(completed)
  const middle = Math.floor(held.length / 2)
  const median = held.length === 0 ? null : held.length % 2 ? held[middle] : (held[middle - 1] + held[middle]) / 2
  const avgCompletion = held.length === 0 ? null : Math.round(held.reduce((sum, seconds) => sum + seconds, 0) / held.length)
  const avgReviewIterations = reviewedCompleted.length === 0 ? null
    : Math.round((reviewedCompleted.reduce((sum, task) => sum + (task.review_attempts ?? 1), 0) / reviewedCompleted.length) * 100) / 100
  const reworkSubmissions = reworkSubmissionCount(seat.agent_id, owned)
  return {
    agent_persona: seat.persona, model_provider: seat.model_provider, project_path: seat.project_path,
    project_name: projectRows.find(project => project.project_path === seat.project_path).display_name,
    tasks_completed: completed.length, reviewed_completed_tasks: reviews.length, first_pass_tasks: firstPass,
    first_pass_rate_pct: reviews.length ? Math.round(100 * firstPass / reviews.length) : null,
    rework_rounds: reworkVerdicts, rework_submissions: reworkSubmissions, median_held_time: median,
    avg_review_iterations: avgReviewIterations, avg_completion_time: avgCompletion,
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
const scoreboard = performance.map(row => {
  const noTaskPct = percentage(row.no_task, row.on_tasks + row.no_task)
  return {
    agent_persona: row.agent_persona, model_provider: row.model_provider,
    tasks_resolved: row.tasks_completed, tasks_reviewed: row.reviewed_completed_tasks, first_pass_pct: row.first_pass_rate_pct,
    tasks_measured: row.tasks_measured, output_tokens_on_tasks: row.on_tasks, output_tokens_no_task: row.no_task,
    output_tokens_per_resolved_task: perResolved(row.on_tasks, row.tasks_completed),
    first_pass_band: firstPassBand(row.first_pass_rate_pct, row.reviewed_completed_tasks),
    median_held_time_resolved: row.median_held_time,
    no_task_output_pct: noTaskPct,
    no_task_band: noTaskBand(noTaskPct),
    rework_submissions: row.rework_submissions,
  }
}).sort((a, b) => b.tasks_resolved - a.tasks_resolved)
const highestOutput = Math.max(...scoreboard.map(row => row.output_tokens_per_resolved_task ?? 0))
for (const row of scoreboard) {
  row.output_per_task_pct_of_max = row.output_tokens_per_resolved_task === null
    ? null : percentage(row.output_tokens_per_resolved_task, highestOutput)
}
const outputOnTasks = scoreboard.reduce((total, row) => total + row.output_tokens_on_tasks, 0)
const outputWithoutTask = scoreboard.reduce((total, row) => total + row.output_tokens_no_task, 0)
const resolvedCount = scoreboard.reduce((total, row) => total + row.tasks_resolved, 0)
const fleetNoTaskPct = percentage(outputWithoutTask, outputOnTasks + outputWithoutTask)
views.scoreboard = { query: {}, response: itemsResponse('scoreboard', scoreboard) }
views['scoreboard-summary'] = { query: {}, response: itemsResponse('scoreboard-summary', [{
  agents_on_board: scoreboard.length,
  agents_resolving: scoreboard.filter(row => row.tasks_resolved > 0).length,
  tasks_resolved: resolvedCount,
  output_tokens_on_tasks: outputOnTasks,
  output_tokens_no_task: outputWithoutTask,
  output_tokens_per_resolved_task: perResolved(outputOnTasks, resolvedCount),
  no_task_output_pct: fleetNoTaskPct,
  no_task_band: noTaskBand(fleetNoTaskPct),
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
