// Build the supporting Synapse routes from the fictional project, task and thread fixtures.
// Usage: node captures/demo/build-supporting-routes.mjs <output-directory>
// The existing route files supply field names and container shapes. Output goes to a staging directory.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const served = resolve(here, '../../web/pages/synapse/config/data/post_api')
const outputArg = process.argv[2]
assert.ok(outputArg, 'Pass a staging directory')
const output = resolve(outputArg)
assert.notEqual(output, served, 'Use a staging directory outside the served config')
mkdirSync(output, { recursive: true })
assert.notEqual(realpathSync(output), realpathSync(served), 'Use a staging directory outside the served config')

const read = (dir, name) => JSON.parse(readFileSync(join(dir, name + '.json'), 'utf8'))
const projects = read(here, 'projects').views.list.response.projects
const tasksViews = read(here, 'served/tasks').views
const tasks = tasksViews.list
const messages = read(here, 'thread').views.messages.all_projects.response.items
const end = messages[0].created_at
assert.ok(end >= messages.at(-1).created_at, 'Demo thread must be ordered newest-first')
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
const onlineSet = new Set(onlineSeats)
const observations = read(here, 'seat-observations')
const rosterFile = read(resolve(here, '../../web/pages/synapse/config/data/post_api'), 'agents').views.roster
const roster = [rosterFile, ...rosterFile.captures].flatMap(view => view.response.items)
const taskLists = new Map([tasks, ...tasks.captures].map(read => [read.query.project_path, read.response.items]))
const latestToolByAgent = new Map()
function recordTool(agentId, at, tool) {
  if (!agentId || !at || !tool) return
  const current = latestToolByAgent.get(agentId)
  if (!current || at >= current.at) latestToolByAgent.set(agentId, { at, tool })
}
for (const row of messages) recordTool(row.sender_id, row.created_at, 'post_to_thread')
for (const entry of Object.values(tasksViews.ledger?.by_task_id ?? {})) {
  for (const item of entry.response.ledger ?? []) {
    if (item.type === 'W') recordTool(item.author_id, item.created_at, 'record_task_work')
    else if (item.type === 'H') recordTool(item.author_id, item.created_at, 'write_handoff')
  }
}
for (const entry of Object.values(tasksViews.operations?.by_task_id ?? {})) {
  for (const op of entry.response.items ?? []) recordTool(op.observed_agent_id, op.created_at, op.tool_name)
}
function formatAge(seconds) {
  if (seconds == null || !Number.isFinite(seconds)) return null
  const rounded = Math.max(0, Math.round(seconds))
  if (rounded < 60) return `${rounded}s ago`
  if (rounded < 3600) return `${Math.round(rounded / 60)}m ago`
  const hours = Math.floor(rounded / 3600)
  const minutes = Math.round((rounded % 3600) / 60)
  return minutes > 0 ? `${hours}h ${minutes}m ago` : `${hours}h ago`
}
// Story-authored rationale and consequences for each Roadmap decision (null where no rationale was stated in the thread).
const decisionDetails = {
  41036: {
    rationale: null,
    consequences: 'office-2026 builds #3118 through #3121 with no pilot before full review; axon waits until the #3104 24h sample ends at 12:10 tomorrow to launch axon-axon-maestro-i1-claude for #3108; one Claude slot and one Gemini slot stay reserved.',
  },
  41063: {
    rationale: 'Design #3108 rev 2 meets all three constraints on paper, and section 6 gives reviewers concrete failure modes to check against the #3104 baseline.',
    consequences: 'Implementation goes to axon-axon-maestro-i1-claude as #3112 (snapshot store, gate, journal, load harness) and failure-mode tests go to axon-mcp-developer-i1-codex as #3113; both land together in one joint huginn and muninn review targeting gate p95 under 5ms with no durability loss.',
  },
  41073: {
    rationale: null,
    consequences: 'Fleet stays capped at 7 seats (2 Claude, 2 Codex, 2 Gemini, 1 Grok) with one Gemini and one Grok slot reserved for threat-analysis; work needing a full provider queues until a seat stands down, and no short-lived helper seats are launched outside the table.',
  },
  41121: {
    rationale: 'Security is investigating malware on WS-FIN-014 and the surrounding finance/HR VLAN (10.40.12.0/23) has not been cleared; some pilot machines may sit on it.',
    consequences: 'No pilot deployment is created (even disabled) under #3126; #3121, #3125 and #3129 continue as planned; office-2026-sccm-engineer-i1-codex lists which pilot machines sit on 10.40.12.0/23 so the sweep reports on them first.',
  },
  41122: {
    rationale: 'Active malware investigation on the finance/HR VLAN (10.40.12.0/23), and the 22-machine Office 2026 - Pilot collection may include machines on it.',
    consequences: '#3126 is held from 17:22 with no pilot or subset test deployment created; #3121, #3125 and #3129 continue; pilot machines count as cleared only after threat-analysis marks them clean, and final release waits for the operator decision in the morning.',
  },
  41143: {
    rationale: 'Both Gemini slots are in use (#3140/#3141 and #3125) under the two-Gemini provider cap; the VLAN sweep does not depend on #3143 and unopened mail copies cannot spread further, so waiting costs time rather than safety.',
    consequences: '#3143 stays queued instead of launching a third Gemini agent and starts on a second session of threat-analysis-security-engineer-i1-gemini when the first Gemini slot frees up.',
  },
  41146: {
    rationale: 'Indicators posted at 17:39 allow tracking containment, sweep, mail search, clean-up and close-out independently while prioritizing the 48-machine VLAN sweep because both the pilot decision and the operator question depend on it.',
    consequences: '#3140 stays open for root cause and spread finding while four child tasks move independently: #3141 runs first, #3143 queues for a Gemini slot, #3144 waits on #3141 and the #3140 review, and #3145 tracks SD-4412 close-out.',
  },
  41354: {
    rationale: 'Source content matches content/manifest.sha256; a hash mismatch on a 1.9 GB transfer started at 23:12 over links throttled to 64 kbps from 22:00 points to cut transfers rather than bad content, so continuing retries stalls #3125 overnight.',
    consequences: '#3125 narrows to validating the 11 healthy DPs, running one branch-DP lab install and building a prestage fallback file for review; new task #3147 goes to office-2026-sccm-engineer-i1-codex after 06:00 to redistribute DP-BR-04, DP-BR-09 and DP-BR-12; the #3126 pilot hold is unchanged.',
  },
  41356: {
    rationale: 'A hash mismatch on a 1.9 GB file during the WAN throttle window is a cut transfer until shown otherwise, and splitting lets the healthy-DP validation finish overnight.',
    consequences: '#3125 finishes on the 11 healthy DPs, one branch-DP lab install and a prestaged fallback file; #3147 shifts DP-BR-04, DP-BR-09 and DP-BR-12 redistribution to office-2026-sccm-engineer-i1-codex after 06:00; the #3126 pilot hold is unchanged.',
  },
  41395: {
    rationale: 'Neither reviewer is overridden: huginn PASS stands for hot path, durability and back-pressure, while muninn REWORK identifies a real fail-open in the code under review that must be fixed in #3112 rather than deferred.',
    consequences: '#3112 returns to axon-axon-maestro-i1-claude for R1 (keep the active lease until replaced, fail closed on null or expired lease, restrict ALLOW_PENDING to explicit bootstrapping); axon-mcp-developer-i1-codex adds the onBeforeLoad case to #3113; both reviewers re-review R1, with mandatory handoff if context passes 80%.',
  },
  41399: {
    rationale: 'PolicyStore.reload() cleared the active lease at evaluator.ts:151 before loading its replacement and returned ALLOW_PENDING during the ~40ms window (reproduced with an onBeforeLoad hook); neither reviewer is overridden and the fail-open is fixed in-task while huginn verified PASS (4.2ms p95) stands.',
    consequences: '#3112 returns for R1 scoped to closing the reload and null-lease fail-open window with ALLOW_PENDING behind an explicit bootstrapping flag; both reviewers inspect R1; axon-axon-maestro-i1-claude hands off to axon-mcp-developer-i1-codex if context passes 80%.',
  },
  41570: {
    rationale: 'The morning operator decision on the Office 2026 pilot rests on the #3140 interim spread finding and the #3149 WS-FIN-021 confirmation, while #3112 R1 has no overnight deadline and loses nothing by waiting an hour.',
    consequences: 'Huginn reviews #3140 first, #3149 second, and #3112 R1 third in the morning review queue.',
  },
}

const decide = row => {
  const details = decisionDetails[row.message_id] ?? { rationale: null, consequences: null }
  return {
    decision_id: row.message_id, project_path: row.project_path, author_id: row.sender_id,
    decision_text: row.body, rationale: details.rationale, consequences: details.consequences,
    source_message_id: row.message_id, created_at: row.created_at,
  }
}
const resolutions = messages.filter(row => row.kind === 'decision').map(decide)

// Canonical Synapse advisor capabilities (synapse/src/data/advisor.py VALID_CAPABILITIES / DEFAULT_ON),
// matching the authority exercised by the demo advisor across the four story projects.
const advisorCapabilities = [
  ['advisor_assign_task', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_change_status', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_create_task', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_edit_task', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_fleet_scope', true, 'operator', 'Operator grant', 'Revoke grant'],
  ['advisor_manage_handoffs', false, 'default', 'Not granted', 'Grant authority'],
  ['advisor_post', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_post_as_operator', false, 'default', 'Not granted', 'Grant authority'],
  ['advisor_read', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_reconcile', true, 'default', 'Role baseline', 'Revoke baseline'],
  ['advisor_relocate_task', false, 'default', 'Not granted', 'Grant authority'],
  ['advisor_steer', true, 'operator', 'Operator grant', 'Revoke grant'],
].map(([capability, effective_enabled, source, authority_state, action_label]) => ({
  capability, enabled: effective_enabled, effective_enabled, source, authority_state, action_label,
  granted_at: null, expires_at: null, revoked_at: null, launch_reset: false,
}))

function buildSweepCsv() {
  const pilotHosts = new Set(['WS-FIN-003', 'WS-FIN-008', 'WS-FIN-011', 'WS-FIN-021', 'WS-HR-002', 'WS-HR-007'])
  const patchWindowDropped = new Set(['WS-FIN-018', 'WS-FIN-022', 'WS-FIN-026'])
  const mailRecipientsUnopened = new Set(['WS-FIN-004', 'WS-FIN-019', 'WS-HR-003'])
  const cleanBatches = [
    ['2026-12-02 19:30:18', 41212, ['WS-FIN-001', 'WS-FIN-002', 'WS-FIN-005', 'WS-FIN-006', 'WS-HR-001', 'WS-HR-004']],
    ['2026-12-02 20:58:22', 41259, ['WS-FIN-009', 'WS-FIN-010', 'WS-FIN-017', 'WS-HR-005', 'WS-HR-010', 'WS-HR-012']],
    ['2026-12-02 23:40:12', 41339, ['WS-FIN-012', 'WS-FIN-016', 'WS-FIN-024', 'WS-HR-008', 'WS-HR-011', 'WS-HR-015']],
    ['2026-12-03 02:15:06', 41435, ['WS-FIN-003', 'WS-FIN-004', 'WS-FIN-007', 'WS-FIN-008', 'WS-FIN-011']],
    ['2026-12-03 04:50:31', 41556, ['WS-FIN-015', 'WS-FIN-019', 'WS-HR-003']],
    ['2026-12-03 05:40:18', 41578, ['WS-FIN-013', 'WS-FIN-020', 'WS-HR-006']],
  ]
  const cleanInfo = new Map()
  for (const [checkedAt, messageId, hosts] of cleanBatches) {
    for (const host of hosts) cleanInfo.set(host, { checkedAt, messageId })
  }
  const csvField = value => {
    const text = String(value ?? '')
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
  }
  const rows = [
    '# VLAN 10.40.12.0/23 sweep at 2026-12-03 07:12 (#3141): 31/48 checked (29 clean, 1 needs a second look, 1 offline), 16 not checked (powered off), 1 contained (WS-FIN-014); 2 additional servers clean (FS-02, PRN-01)',
    'host,group,pilot,status,checkpoint_at,checkpoint_message_id,notes',
  ]
  const workstations = [
    ...Array.from({ length: 30 }, (_, index) => [`WS-FIN-${String(index + 1).padStart(3, '0')}`, 'finance']),
    ...Array.from({ length: 18 }, (_, index) => [`WS-HR-${String(index + 1).padStart(3, '0')}`, 'hr']),
  ]
  for (const [host, group] of workstations) {
    const pilot = pilotHosts.has(host) ? '1' : '0'
    if (host === 'WS-FIN-014') {
      rows.push([host, group, pilot, 'contained', '2026-12-02 16:44:00', 41109,
        'Source host for DET-77031 / SD-4412; network contained; triage package collected under #3144'].map(csvField).join(','))
    } else if (host === 'WS-FIN-021') {
      rows.push([host, group, pilot, 'needs a second look', '2026-12-03 02:15:06', 41435,
        'Pilot machine; PrintSyncCheck utility confirmed benign on 37 hosts under #3149 pending review'].map(csvField).join(','))
    } else if (host === 'WS-HR-007') {
      rows.push([host, group, pilot, 'offline', '2026-12-02 21:09:51', 41265,
        'Pilot machine; owner on leave; last check-in 2026-11-23 17:12; rule SWEEP-3141-ON-CHECKIN armed'].map(csvField).join(','))
    } else if (cleanInfo.has(host)) {
      const { checkedAt, messageId } = cleanInfo.get(host)
      const note = mailRecipientsUnopened.has(host)
        ? 'All four checks negative; mail copy unopened and purged under #3143'
        : pilot === '1'
          ? 'Pilot machine; all four checks negative'
          : 'All four checks negative'
      rows.push([host, group, pilot, 'clean', checkedAt, messageId, note].map(csvField).join(','))
    } else {
      const note = patchWindowDropped.has(host)
        ? 'Powered down after patch window before hash search reached host; queued for 07:30 logon'
        : pilot === '1'
          ? 'Pilot machine; powered off overnight; queued for 07:30 logon'
          : 'Powered off overnight; queued for 07:30 logon'
      rows.push([host, group, pilot, 'not checked', '', 41588, note].map(csvField).join(','))
    }
  }
  rows.push(['FS-02', 'server', '0', 'additional, clean', '2026-12-02 22:31:10', 41316,
    'File server clean; no malware hash or attachment on any share'].map(csvField).join(','))
  rows.push(['PRN-01', 'server', '0', 'additional, clean', '2026-12-02 22:31:10', 41316,
    'Print server clean; no connections from WS-FIN-014 after 15:47'].map(csvField).join(','))
  return rows.join('\n') + '\n'
}

const sweepCsv = buildSweepCsv()
const advisorAttachments = {
  'vlan-10.40.12-sweep-0712.csv': {
    query: { name: 'vlan-10.40.12-sweep-0712.csv' },
    response: {
      ok: true,
      name: 'vlan-10.40.12-sweep-0712.csv',
      mime: 'text/csv',
      caption: 'Sweep sheet at 07:12, 31 of 48 checked',
      bytes: Buffer.byteLength(sweepCsv, 'utf8'),
      sha256: createHash('sha256').update(sweepCsv).digest('hex'),
      content: sweepCsv,
      service_version: null,
    },
  },
}

function terminalReadings(project, view) {
  const seats = roster.filter(seat => project === null || seat.project_path === project)
  if (view === 'terminal-panes') {
    const rows = seats.map(seat => {
      const sample = observations[seat.agent_id]
      const isOnline = onlineSet.has(seat.agent_id)
      return {
        agent_id: seat.agent_id, session: seat.tmux_session, project_path: seat.project_path,
        harness: sample.harness, model_displayed: sample.model, effort_displayed: sample.effort ?? null,
        reading_status: isOnline ? 'read' : 'offline',
        reading_age_seconds: isOnline ? 3 : sample.movement_age, reading_stale_seconds: 45,
        activity: seat.activity, state: isOnline ? seat.activity : 'offline', generation_hash: seat.tmux_session,
        context_used_pct: sample.percent_used ?? null, context_left_pct: sample.percent_left ?? null,
        context_window: sample.context_window, used: sample.used ?? null, last_seen_at: seat.last_seen_at ?? seat.last_activity_at,
      }
    })
    return { rows, returned: rows.length, available: rows.length, complete: true }
  }
  const sessions = seats.map(seat => {
    const sample = observations[seat.agent_id]
    const isOnline = onlineSet.has(seat.agent_id)
    const moving = isOnline && sample.movement === 'fresh'
    const lastTool = latestToolByAgent.get(seat.agent_id) ?? null
    const toolAge = lastTool ? Math.max(0, Math.round((asTimestamp(end) - asTimestamp(lastTool.at)) / 1000)) : null
    return {
      agent_id: seat.agent_id, tmux_session: seat.tmux_session, project_path: seat.project_path,
      ...(isOnline ? {} : { exclusion_reason: 'stood_down' }),
      terminal_movement_state: moving ? 'fresh' : 'stale',
      terminal_movement_label: moving ? 'Moving' : 'Unchanged',
      terminal_movement_value_state: moving ? 'good' : 'neutral',
      terminal_movement_age_seconds: sample.movement_age,
      terminal_movement_age_display: formatAge(sample.movement_age),
      terminal_frame_samples: null,
      tool_activity_state: moving ? 'fresh' : 'stale',
      tool_activity_label: moving ? 'Recent tool use' : 'No recent calls',
      tool_activity_value_state: moving ? 'good' : 'quiet',
      tool_activity_age_seconds: toolAge,
      tool_activity_age_display: formatAge(toolAge),
      tool_call_samples: null,
      tool_last_name: lastTool?.tool ?? null,
    }
  })
  if (view === 'terminal-inventory') {
    const activeCount = sessions.filter(row => !row.exclusion_reason).length
    return {
      sampled_at: end, inventory_fresh: true,
      terminal_session_count: activeCount, registered_session_count: activeCount,
      excluded_session_count: sessions.length - activeCount, sessions,
    }
  }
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
  const scopedOnline = roster.filter(seat => onlineSet.has(seat.agent_id) && (project === null || seat.project_path === project))
  const workingSeats = scopedOnline.filter(seat => seat.activity === 'working').map(seat => seat.agent_id)
  const reviewingSeats = scopedOnline.filter(seat => seat.activity === 'reviewing').map(seat => seat.agent_id)
  const idleSeats = scopedOnline.filter(seat => seat.activity === 'idle').map(seat => seat.agent_id)
  const recentMessages = project === null ? messages : messageLists.get(project)
  switch (name) {
    case 'terminal-panes':
    case 'terminal-inventory':
    case 'terminal-frames':
      return terminalReadings(project, name)
    case 'summary':
      return {
        seats, as_of: end, total_seats: scopedOnline.length,
        working_seats: workingSeats.length,
        reviewing_seats: reviewingSeats.length,
        idle_seats: idleSeats.length,
        stalled_seats: 0,
        documentation_seats: 0,
        syncing_seats: 0,
        unknown_seats: 0,
        buckets: {
          total: { count: scopedOnline.length, seats: scopedOnline.map(seat => seat.agent_id) },
          working: { count: workingSeats.length, seats: workingSeats },
          reviewing: { count: reviewingSeats.length, seats: reviewingSeats },
          idle: { count: idleSeats.length, seats: idleSeats },
          stalled: { count: 0, seats: [] },
          documentation: { count: 0, seats: [] },
          sync: { count: 0, seats: [] },
          unknown: { count: 0, seats: [] },
        },
        terminal_inventory: terminalReadings(project, 'terminal-inventory'),
      }
    case 'services':
      return { services: [
        { id: 'synapse-coordinator', name: 'Synapse coordinator', status: 'running', transport: null, memory_mb: null },
        { id: 'terminal-watcher', name: 'Terminal watcher', status: 'running', transport: null, memory_mb: null },
        { id: 'review-dispatch', name: 'Review dispatch', status: 'running', transport: null, memory_mb: null },
      ] }
    case 'health':
      return { server_time: end, projects: projects.length, agents: onlineSeats.length, tasks: [...taskLists.values()].flat().length,
        thread_messages: messages.length, health_status: { overall: 'healthy' } }
    case 'decisions': {
      const items = project === home ? resolutions : resolutions.filter(row => row.project_path === project)
      return { items, page: 1, available: items.length, returned: items.length }
    }
    case 'work-status':
      return {
        active_now: active,
        done_24h: {
          tasks: done, task_count: done.length,
          thread_count: recentMessages.filter(row => isRecent(row.created_at)).length,
          threads_resolved: recentMessages.filter(row => isRecent(row.created_at) && row.status === 'resolved').length,
        },
        remaining: {
          tasks: remaining, by_phase: null, task_count: remaining.length,
          message_count: recentMessages.length,
          messages_awaiting: recentMessages.filter(row => row.response_requested === 1 && row.status === 'open').length,
        },
      }
    default:
      return {}
  }
}

function recipientId(entry) {
  return typeof entry === 'string' ? entry : entry?.agent_id ?? null
}

function attentionMessage(project, task) {
  const sameProject = messages.find(row => row.project_path === project && row.ref_task_id === task.task_id && row.kind === 'decision')
  const anyProject = messages.find(row => row.ref_task_id === task.task_id && row.kind === 'decision')
  const source = sameProject ?? anyProject
  assert.ok(source, `No authored decision message found for needs_operator task #${task.task_id}`)
  return {
    message_id: source.message_id,
    sender_id: source.sender_id,
    body: source.body,
    created_at: source.created_at,
    attachments: source.attachments ?? [],
    task_id: task.task_id,
    project_path: task.project_path,
    session_id: source.session_id ?? null,
  }
}

function advisorResponse(project, name) {
  const thread = messageLists.get(project)
  const conversation = thread.filter(row => row.sender_id === advisor || row.caused_by_agent_id === advisor ||
    row.pending_recipients.includes(advisor) || row.read_recipients.includes(advisor))
  const pending = conversation.filter(row => row.operator_unread)
  const opened = conversation.filter(row => !row.operator_unread)
  const scopeTasks = project === home ? [...taskLists.values()].flat() : (taskLists.get(project) ?? [])
  const alerts = scopeTasks.filter(row => row.needs_operator && !terminal.has(row.status))
  switch (name) {
    case 'agents':
      return { agents: project === home ? [{ agent_id: advisor, display_name: 'Advisor', activity: 'working',
        runtime_presence: 'online', routing_suppressed: false, advisor_reachable: true, capabilities: advisorCapabilities }] : [] }
    case 'conversation':
      return { agent_id: advisor, total: conversation.length, messages: conversation.map(row => ({
        message_id: row.message_id, sender_id: row.sender_id,
        recipient_id: recipientId([...row.pending_recipients, ...row.read_recipients][0]),
        body: row.body, kind: row.kind, created_at: row.created_at, attachments: row.attachments,
      })) }
    case 'unread-state':
      return { agent_id: advisor, latest_message_id: conversation.at(-1)?.message_id ?? null,
        last_read_message_id: opened.at(-1)?.message_id ?? null, unread_count: pending.length }
    case 'attention': {
      const items = alerts.map(task => attentionMessage(project, task))
      const active_session_id = items[0]?.session_id ?? null
      const current = items.map(({ session_id: _sessionId, ...message }) => message)
      return { active_session_id, current, earlier: [], current_count: current.length,
        earlier_count: 0, available: current.length, returned: current.length, complete: true }
    }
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
  advisor: {
    ...routeViews('advisor', advisorResponse, {
      attachment: { by_name: advisorAttachments },
    }),
    attachment: { by_name: advisorAttachments },
  },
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
