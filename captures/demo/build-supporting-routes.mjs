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
        { id: 'synapse-coordinator', name: 'Synapse coordinator', status: 'running', transport: 'http+sse', memory_mb: 142 },
        { id: 'terminal-watcher', name: 'Terminal watcher', status: 'running', transport: 'tmux-poll', memory_mb: 48 },
        { id: 'review-dispatch', name: 'Review dispatch', status: 'running', transport: 'pg-notify', memory_mb: 64 },
      ] }
    case 'daemon-status':
      return { running: true, pids: [41012], log_path: '/var/log/synapse/synapse-demo.log' }
    case 'approval-alerts': {
      const officePath = '/srv/fleet/it-ops/office-2026'
      const include = project === null || project === home || project === officePath
      const items = include ? [{
        alert_id: 41122,
        task_id: 3126,
        project_path: officePath,
        title: "Pilot deployment of Office 2026 to collection 'Office 2026 - Pilot'",
        status: 'awaiting_operator',
        requested_by: advisor,
        requested_at: end,
        ref_thread_message_id: 41650,
        hold_message_id: 41122,
        summary: '31 of 48 VLAN workstations checked (29 clean; 6 pilot machines on VLAN: 3 clean, WS-FIN-021 pending #3149 review, WS-HR-002 unchecked, WS-HR-007 offline). Awaiting operator decision: release pilot to cleared machines now or wait for full sweep.',
      }] : []
      return { items, returned: items.length, available: items.length, complete: true, continuation: null }
    }
    case 'file-locks': {
      const officePath = '/srv/fleet/it-ops/office-2026'
      const include = project === null || project === home || project === officePath
      const items = include ? [{
        lock_id: 41168,
        task_id: 3121,
        queued_task_id: 3125,
        project_path: officePath,
        file_path: 'src/Detect-Office2026.ps1',
        holder_id: 'office-2026-sccm-engineer-i1-codex',
        queued_requester_id: 'office-2026-powershell-7-expert-i1-gemini',
        status: 'released',
        acquired_at: '2026-12-02 18:01:27',
        denied_at: '2026-12-02 18:14:03',
        released_at: '2026-12-02 18:38:14',
        granted_to_queued_at: '2026-12-02 18:38:16',
        lease_seconds: 1800,
        ref_thread_message_id: 41168,
        release_message_id: 41178,
        summary: 'Lock on src/Detect-Office2026.ps1 held by sccm-engineer for #3121 (-Quiet switch, a91f3d0); request by powershell-7-expert (#3125) queued at 18:14 (#41168) and granted on release at 18:38 (#41178).',
      }] : []
      return { items, count: items.length }
    }
    case 'token-burn': {
      const officePath = '/srv/fleet/it-ops/office-2026'
      const include = project === null || project === home || project === officePath
      const episodes = include ? [{
        episode_id: 41345,
        task_id: 3125,
        project_path: officePath,
        agent_id: 'office-2026-powershell-7-expert-i1-gemini',
        status: 'resolved',
        severity: 'warning',
        tokens_burned: 1180000,
        window_minutes: 20,
        started_at: '2026-12-02 23:31:00',
        detected_at: '2026-12-02 23:51:26',
        resolved_at: '2026-12-03 00:04:18',
        ref_thread_message_id: 41345,
        advisor_message_id: 41346,
        summary: '1.18M tokens in 20 minutes (23:31-23:51) with 0 file changes, 0 commits, 0 posts, and 37 repeated reads of distribution status for All Branch DPs. Resolved by advisor splitting throttled DPs into #3147 (#41354).',
      }] : []
      return {
        activated: true,
        alerts: episodes,
        legacy_presentations: [],
        attention_alerts: [],
        dashboard_alerts: episodes,
        dashboard_legacy_presentations: [],
        episodes,
        dashboard_episodes: episodes,
        panel_summary: include
          ? { state: 'resolved', label: '1 resolved episode', episode_count: 1 }
          : { state: 'clear', label: 'No active episodes', episode_count: 0 },
      }
    }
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

// Authored session metadata for the 7 story sessions (derived strictly from stand-down and recap thread rows).
const sessionMeta = {
  12: {
    status: 'active', phase: 'consensus', is_paused: false,
    proposal_to: 'synapse-operator', proposal_by: advisor, proposal_at: end,
    recap_handoff_count: 1, recap_phase_at_close: null, closed_at: null,
    recap_summary: 'Overnight fleet coordination across Threat (#3140/#3141/#3143/#3149), Office 2026 (#3118-#3129/#3147/#3148) and Axon (#3104/#3108/#3112/#3113). Provider cap held across the 7-seat roster; 2 seats stood down overnight; awaiting operator decision on #3126 pilot release (#41650).',
  },
  14: {
    status: 'closed', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 1, recap_phase_at_close: 'consensus', closed_at: '2026-12-03 06:55:20',
    recap_summary: 'Completed #3108 rev 2 design and #3112 R0/R1 PolicyGate implementation (p95 31.0ms to 4.4ms; closed reload fail-open). Crossed 81% context at 06:38, recorded Handoff H1 (#41613) to axon-mcp-developer-i1-codex, and stood down at 06:55:20 (#41633).',
  },
  15: {
    status: 'active', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 1, recap_phase_at_close: null, closed_at: null,
    recap_summary: 'Completed #3104 24h latency sample (418,212 calls) and #3113 failure-mode test suite (46/46). Accepted Handoff H1 on #3112 R1 at 06:52 (#41625), verified 2,000 calls/s harness (p95 4.4ms, 0 ALLOW_PENDING), and submitted R1 to huginn and muninn at 07:09 (#41643).',
  },
  16: {
    status: 'active', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 0, recap_phase_at_close: null, closed_at: null,
    recap_summary: 'Shipped #3120 detection/install, #3121 uninstall (fixed exit code 3010 in R1), #3129 collections, and #3148 internet macro blocking (29/29 Pester). Distributing final branch DP on #3147 and staged unlinked exclude collection for #3126 pilot decision (#41649).',
  },
  17: {
    status: 'closed', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 0, recap_phase_at_close: 'consensus', closed_at: '2026-12-03 04:08:14',
    recap_summary: 'Shipped #3118/#3119 config/content layout, shared Resolve-SetupExitCode helper, and reduced #3125 (11 healthy DPs validated, branch lab install, prestage fallback) after midnight split (#41354). Stood down at 04:08:14 (#41532), freeing Gemini slot for #3143.',
  },
  18: {
    status: 'active', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 0, recap_phase_at_close: null, closed_at: null,
    recap_summary: 'Confirmed WS-FIN-014 containment (#3140, DET-77031), detonated Q4_Invoice_Adjustments.docm in sandbox, swept 31/48 VLAN hosts (#3141: 29 clean, WS-FIN-021 second look #3149 in review, WS-HR-007 offline), and submitted #3140 interim finding to huginn (#41618).',
  },
  21: {
    status: 'closed', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 0, recap_phase_at_close: 'consensus', closed_at: '2026-12-03 05:04:20',
    recap_summary: 'Released from Gemini cap queue at 04:12 (#41537) for #3143 mail search. Located 4 deliveries, verified 3 unopened, purged 3 copies (job 7781), blocked invoice-portal-billing.example, folded addendum into #3140, and closed session 21 at 05:04 (#41567).',
  },
}
const activeSessionByProject = {
  '/srv/fleet/cortex-plugins/myelindrite': 12,
  '/srv/fleet/cortex-mcp/axon': 15,
  '/srv/fleet/it-ops/office-2026': 16,
  '/srv/fleet/it-ops/threat-analysis': 18,
}
const rosterById = new Map(roster.map(seat => [seat.agent_id, seat]))

const groupedSessions = Map.groupBy(messages.filter(row => row.session_id != null), row => row.session_id)
const sessionDetails = {}, sessionRecaps = {}, sessionAgents = {}
const sessionSummaryById = new Map()
const sessionLists = new Map(projects.map(row => [row.project_path, []]))
for (const [session_id, rows] of groupedSessions) {
  const newest = rows[0]
  const oldest = rows.at(-1)
  const meta = sessionMeta[session_id] ?? {
    status: 'active', phase: 'consensus', is_paused: false,
    proposal_to: null, proposal_by: null, proposal_at: null,
    recap_handoff_count: 0, recap_phase_at_close: null, closed_at: null, recap_summary: null,
  }
  const projectPaths = new Set(rows.map(row => row.project_path))
  const summary = {
    session_id, project_path: newest.project_path, created_at: oldest.created_at, label: newest.topic,
    status: meta.status, phase: meta.phase, proposal_to: meta.proposal_to, proposal_by: meta.proposal_by,
    proposal_at: meta.proposal_at, proposal_votes_json: null, proposal_escalated: false,
    recap_summary: meta.recap_summary, recap_json: null,
    superseded_at: null, superseded_by: null, prior_phase: null, is_paused: meta.is_paused,
    proposal_round_id: null, proposal_eligible_ids: null, recap_thread_count: rows.length,
    recap_handoff_count: meta.recap_handoff_count, recap_phase_at_close: meta.recap_phase_at_close,
  }
  sessionSummaryById.set(session_id, summary)
  for (const project of projectPaths) sessionLists.get(project)?.push(summary)
  const query = { session_id }
  sessionDetails[session_id] = { query, response: { ok: true, session: summary, service_version: null } }
  sessionRecaps[session_id] = { query, response: {
    ok: true,
    recap: meta.recap_summary ? {
      session_id, summary: meta.recap_summary, thread_count: rows.length,
      handoff_count: meta.recap_handoff_count, phase_at_close: meta.recap_phase_at_close,
      generated_at: newest.created_at,
    } : null,
    service_version: null,
  } }
  const bySender = new Map(rows.filter(row => row.sender_id !== 'synapse-operator' && row.sender_id !== 'synapse-system').map(row => [row.sender_id, row]))
  sessionAgents[session_id] = { query, response: {
    ok: true, service_version: null, agents: [...bySender.values()].map(row => {
      const seat = rosterById.get(row.sender_id)
      const isOnline = onlineSet.has(row.sender_id) && meta.status === 'active'
      return {
        agent_id: row.sender_id, display_name: row.sender_display_name, role: row.sender_role,
        model_provider: row.sender_model_provider, last_seen_at: row.created_at,
        status: isOnline ? 'online' : 'offline', transport: 'mcp',
        tmux_session: seat?.tmux_session ?? null, joined_at: oldest.created_at,
        left_at: meta.closed_at, role_at_join: row.sender_role,
        enrollment_source: 'launcher', enrolled_by: advisor,
      }
    }),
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
    const handoffs = project === home || project === '/srv/fleet/cortex-mcp/axon' ? 1 : 0
    return { project_path: project, decisions, tasks_shipped,
      counts: { decisions: decisions.length, handoffs, tasks_shipped: tasks_shipped.length } }
  }
  return {}
}

// Story-sourced research dossiers for real-work projects (threat-analysis, axon, office-2026).
// Per Operator 96319 and Advisor DM 131009, myelindrite carries no self-work research dossier.
const authoredDossiers = [
  {
    research_id: 41137,
    project_path: '/srv/fleet/it-ops/threat-analysis',
    task_id: 3140,
    author_id: 'threat-analysis-security-engineer-i1-gemini',
    created_at: '2026-12-02 17:39:47',
    revision_count: 2,
    source_path: 'evidence/3140/WS-FIN-014-triage.zip',
    title: 'DET-77031 / SD-4412 malware containment and delivery analysis (WS-FIN-014)',
    summary: 'WS-FIN-014 contained at 16:44 after emailed macro Q4_Invoice_Adjustments.docm dropped syncsvc.ps1 and registered \\UpdaterTasks\\OfficeSyncCheck; stage-2 download from 198.51.100.44:8443 blocked with 0 bytes returned; 3 other mailbox copies purged unopened (#3143); no evidence of spread across 31/48 checked VLAN machines.',
    body: [
      'Incident: Service desk ticket SD-4412 (merged with duplicate SD-4419 / #3146), detection DET-77031 on WS-FIN-014.',
      '',
      'Confirmed indicators (#41137):',
      '- File: C:\\Users\\Public\\Libraries\\syncsvc.ps1 (SHA-256 4e7a19c0b2d85f3a61e09c7d2b4f8a15e6c3d90a7b12f4e85d6c1a093b7e2f64).',
      '- Scheduled task: \\UpdaterTasks\\OfficeSyncCheck (unsigned action, every 30 min as logged-on user, registered 16:41:52).',
      '- Command line: powershell.exe -NoP -W Hidden -EncodedCommand ... (decodes to download https://198.51.100.44:8443/s/upd.bin to %TEMP%\\upd.bin and run via rundll32).',
      '- External host: 198.51.100.44:8443 (literal IP, no reverse DNS). First run killed at 16:42:03; host network-contained at 16:44.',
      '',
      'Delivery and sandbox detonation (#41375, #41405):',
      '- Received 16:38:20 from accounts@invoice-portal-billing.example (domain registered 6 days prior), attachment Q4_Invoice_Adjustments.docm (184 KB, SHA-256 b91d27e4f0c3a85e16d9472fa0b3c58e21d7604f9a3e5bc18d02f7a6e4c19b35).',
      '- Isolated sandbox detonation confirmed AutoOpen VBA macro runs only on Enable Content click and drops byte-identical syncsvc.ps1; stage-2 upd.bin never arrived because proxy and perimeter firewall blocked 198.51.100.44 with 0 bytes returned (#41222, #41254).',
      '',
      'Scope and mail purge (#41308, #41316, #41560, #41578):',
      '- WS-FIN-014 user holds no local or domain admin rights; 0 remote 4624/4625 logons from WS-FIN-014; file server FS-02 and print server PRN-01 verified clean.',
      '- Mail search (#3143) found 4 deliveries (WS-FIN-014, WS-FIN-004, WS-FIN-019, WS-HR-003); 3 other copies never opened, purged via job 7781, sender domain blocked at gateway.',
      '- VLAN 10.40.12.0/23 sweep (#3141) at 07:12: 31/48 checked (29 clean, WS-FIN-021 benign pending #3149 review, WS-HR-007 offline with SWEEP-3141-ON-CHECKIN armed), 16 powered off overnight, WS-FIN-014 contained. Interim finding under huginn review 2117 (#41618).',
    ].join('\n'),
    citations: [41137, 41222, 41316, 41405, 41560, 41578],
  },
  {
    research_id: 41579,
    project_path: '/srv/fleet/it-ops/threat-analysis',
    task_id: 3149,
    author_id: 'threat-analysis-security-engineer-i1-gemini',
    created_at: '2026-12-03 05:44:37',
    revision_count: 1,
    source_path: 'sweep/vlan-10.40.12.csv',
    title: 'WS-FIN-021 second-look confirmation: PrintSyncCheck scheduled task (#3149)',
    summary: 'Unsigned scheduled task \\UpdaterTasks\\PrintSyncCheck on pilot host WS-FIN-021 confirmed as legitimate PrintBridge Spooler Helper 4.2.1 deployed 2025-10-02 across 37 hosts matching label-driver inventory 1:1; proposed clean pending huginn review.',
    body: [
      'Trigger (#41435): During the 02:00 patch window sweep, pilot machine WS-FIN-021 returned unsigned scheduled task \\UpdaterTasks\\PrintSyncCheck launching C:\\Program Files\\PrintBridge\\spool_helper.exe.',
      '',
      'Verification findings (#41451, #41466, #41579):',
      '- Binary and installer: PrintBridge Spooler Helper 4.2.1; signed vendor installer deployed PrintBridge Label Driver 4.2 on 2025-10-02 09:14 by the software deployment service account (14 months prior to DET-77031).',
      '- Fleet prevalence: Identical task and binary hash present on 37 machines across 4 subnets, matching PrintBridge Label Driver software inventory 1:1 with zero occurrences on machines without the driver.',
      '- Runtime behavior: Network connections strictly to print server PRN-01, no child processes beyond spoolsv.exe interaction, last 30 runs exited 0.',
      '- Comparison against DET-77031: Different binary, different hash, different author, registered 14 months earlier; folder \\UpdaterTasks\\ is shared by four legitimate vendor updaters on the host. Submitted to huginn review behind #3140 (#41580).',
    ].join('\n'),
    citations: [41435, 41451, 41466, 41579],
  },
  {
    research_id: 41047,
    project_path: '/srv/fleet/cortex-mcp/axon',
    task_id: 3104,
    author_id: 'axon-mcp-developer-i1-codex',
    created_at: '2026-12-02 12:14:36',
    revision_count: 1,
    source_path: 'bench/policy-gate-24h-baseline.csv',
    title: 'Axon PolicyGate 24h latency split baseline (#3104)',
    summary: '24h sample of 418,212 tool calls (peak 42 calls/s at 10:40): total PolicyGate.check() p95 31.0ms, driven 95% by synchronous audit write (p95 29.6ms, p99 55.0ms) vs in-memory evaluation (p50 0.4ms, p95 1.9ms, p99 4.1ms).',
    body: [
      'Instrumentation (#41025): Added axon_policy_eval_seconds, axon_policy_audit_write_seconds (0.5ms to 250ms buckets), and axon_policy_decisions_total around PolicyGate.check().',
      '',
      '24-hour measurement window (12:10 Dec 1 to 12:10 Dec 2, #41047):',
      '- Volume: 418,212 tool calls, peak 42 calls/s at 10:40.',
      '- Policy evaluation half: p50 0.4ms, p95 1.9ms, p99 4.1ms.',
      '- Audit write half: p50 5.8ms, p95 29.6ms, p99 55.0ms (95% of total gate p95).',
      '- Total PolicyGate.check(): p95 31.0ms.',
      '',
      'Decision baseline (#41049): Advisor resolved #3104 on the sample result and set the acceptance bar for #3108/#3112 at gate p95 under 5ms at peak load with zero durability loss for mutations.',
    ].join('\n'),
    citations: [41022, 41025, 41047, 41049],
  },
  {
    research_id: 41062,
    project_path: '/srv/fleet/cortex-mcp/axon',
    task_id: 3108,
    author_id: 'axon-axon-maestro-i1-claude',
    created_at: '2026-12-02 14:20:52',
    revision_count: 2,
    source_path: 'docs/design/two-phase-policy.md',
    title: 'Two-phase policy evaluation architecture and failure-mode design (#3108 rev 2)',
    summary: 'Accepted rev 2 design separating lock-free PolicySnapshot evaluation (generation-checked lease with STALE_LEASE retry) from an async 4096-slot bounded audit journal (2s back-pressure ceiling, mutation wait on fsync); R1 closed PolicyStore.reload() fail-open window.',
    body: [
      'Architecture (#41057, #41060, #41062, #41063):',
      '- Phase 1 (hot path): evaluate(call, leaseGeneration) reads an immutable PolicySnapshot keyed by lease.generation with zero I/O or await; generation mismatch returns STALE_LEASE and retries once before failing closed.',
      '- Phase 2 (durability): Bounded 4096-slot audit journal (~90s headroom at 42 calls/s, ~6 MB memory) flushes asynchronously; mutations await journal fsync before executing; ring-full applies a 2s back-pressure ceiling before returning PolicyDenied(journal_backpressure).',
      '',
      'Review split and R1 hardening (#41387, #41399, #41640):',
      '- R0 achieved p95 4.2ms (huginn PASS 2107), but muninn REWORK 2108 caught a ~40ms fail-open window where PolicyStore.reload() cleared activeLease before loading the replacement and returned ALLOW_PENDING.',
      '- R1 swapped activeLease with one assignment after validation, made null/expired leases fail closed (ALLOW_PENDING restricted to explicit bootstrapping cleared in finally), and ordered PolicyStore.init() ahead of transport.listen().',
      '- R1 load harness on e5c81fa (2,000 calls/s, 1s reloads, 60s): p95 4.4ms, p99 9.1ms, 0 calls without evaluated lease, 0 ALLOW_PENDING after bootstrap, 1,907 STALE_LEASE retries, suite 46/46.',
    ].join('\n'),
    citations: [41057, 41060, 41062, 41063, 41399, 41640],
  },
  {
    research_id: 41487,
    project_path: '/srv/fleet/it-ops/office-2026',
    task_id: 3148,
    author_id: 'office-2026-sccm-engineer-i1-codex',
    created_at: '2026-12-03 03:14:55',
    revision_count: 1,
    source_path: 'src/OfficeSecurity.Values.psd1',
    title: 'Office 2026 internet-origin macro security hardening (#3148)',
    summary: 'Machine-policy registry hardening (12 values across Word, Excel and PowerPoint in OfficeSecurity.Values.psd1) blocking internet-origin macros without notification after WS-FIN-014 .docm detonation; tested live against Q4_Invoice_Adjustments.docm on LAB-W11-02.',
    body: [
      'Cross-team trigger (#41411, #41415): After threat-analysis confirmed WS-FIN-014 was infected via Q4_Invoice_Adjustments.docm AutoOpen macro, #3148 closed the gap in the Office 2026 SCCM package before pilot release.',
      '',
      'Policy implementation (#41453, #41487, #41499):',
      '- Value table src/OfficeSecurity.Values.psd1 writes 12 machine-policy registry values (4 per app for Word, Excel and PowerPoint) under HKLM:\\SOFTWARE\\Policies\\Office\\16.0\\<app>\\Security via Configure-OfficeSecurity.ps1 after Resolve-SetupExitCode returns 0 or 3010.',
      '- Enforces BlockContentExecutionFromInternet=1, VBA warnings disable-without-notification for internet files, AllowTrustedLocationsOnTheNetwork=0, and removal of user-writable local trusted locations.',
      '',
      'Verification and review (#41499, #41515, #41516, #41521):',
      '- Tested on isolated LAB-W11-02 against live Q4_Invoice_Adjustments.docm (both direct and copied onto \\\\FS-02\\finance\\templates): no Enable Content button shown and zero child processes started by WINWORD.EXE; Pester 29/29.',
      '- Passed both huginn (2114) and muninn (2115); policy values are intentionally retained across uninstall so a future reinstall cannot reopen macro exposure.',
    ].join('\n'),
    citations: [41411, 41453, 41487, 41499, 41515, 41516],
  },
]

const researchRows = authoredDossiers.map(d => ({
  research_id: d.research_id,
  project_path: d.project_path,
  author_id: d.author_id,
  created_by: d.author_id,
  created_at: d.created_at,
  source_kind: 'thread',
  source_path: d.source_path,
  title: d.title,
  summary: d.summary,
  body: d.body,
  revision_count: d.revision_count,
  task_id: d.task_id,
}))
function researchResults(items) {
  return { ok: true, items, returned: items.length, available: items.length, complete: true,
    continuation: null, service_version: null }
}
const researchDetails = {}
const researchByTask = {}
for (const dossier of authoredDossiers) {
  const record = researchRows.find(r => r.research_id === dossier.research_id)
  const { research_id, project_path, task_id, author_id, created_at, title, summary, body, revision_count } = record
  const revision = { revision_id: research_id, revision_seq: revision_count, title, summary, body, author_id, created_at }
  const citations = dossier.citations.map((message_id, index) => ({
    citation_id: research_id * 10 + index + 1,
    research_id,
    source_kind: 'thread_message',
    message_id,
    verified: true,
  }))
  const associations = task_id == null ? [] : [{
    association_id: research_id, research_id, project_path, target_kind: 'task',
    task_id, message_id: research_id, created_by: author_id, created_at,
  }]
  researchDetails[research_id] = { query: { research_id, project_path }, response: {
    ok: true, record, revision, citations, associations, history: [revision],
    returned_revisions: 1, available_revisions: revision_count, complete: true, service_version: null,
  } }
  if (task_id != null) {
    const items = researchRows.filter(other => other.task_id === task_id)
    researchByTask[task_id] = { query: { project_path, task_id }, response: researchResults(items) }
  }
}

// Illustrative telemetry readings consistent with the 5-online / 7-seat demo fleet (marked illustrative: true).
const telemetryViews = {
  postgres: {
    query: {},
    response: {
      ok: true,
      telemetry: {
        connection_model: 'pooled (psycopg3)',
        database_name: 'synapse_demo',
        max_connections: 100,
        total_connections: 14,
        active_queries: 2,
        idle_connections: 12,
        waiting_connections: 0,
        saturation_percent: 14,
      },
    },
  },
  'event-bus': {
    query: {},
    response: {
      ok: true,
      telemetry: {
        notification_queue_saturation_percent: 3,
        listener_connections: 6,
        delivery_latency_ms: null,
        delivery_latency_available: false,
        delivery_latency_status: 'Delivery latency is not measured in the demo.',
      },
    },
  },
  modules: {
    query: {},
    response: {
      ok: true,
      module_health: {
        process_start_time: '2026-12-01 08:55:00',
        total_modules_tracked: 12,
        diverged_count: 0,
        diverged_modules: [],
        modules: {},
        affected_runtimes_summary: [],
      },
    },
  },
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
    active: { by_project_path: Object.fromEntries(projects.map(({ project_path }) => {
      const sid = activeSessionByProject[project_path]
      return [project_path, { query: { project_path }, response: { ok: true, session: sessionSummaryById.get(sid) ?? null, service_version: null } }]
    })) },
  }),
  research: routeViews('research', project => researchResults(researchRows.filter(row => row.project_path === project)), {
    search: { by_task_id: researchByTask },
    detail: { by_research_id: researchDetails },
  }),
}

for (const view of ['summary', 'health', 'services', 'daemon-status', 'approval-alerts', 'file-locks', 'token-burn', 'terminal-panes', 'terminal-inventory', 'terminal-frames']) {
  const target = viewBodies.fleet[view]
  target.all_projects = { query: {}, response: { ...emptyShape(schemas.fleet[view].response), ...fleetResponse(null, view) } }
}

for (const name of routeNames) {
  const destination = join(output, name + '.json')
  const body = { route: '/api/synapse/' + name, capture: { run: 'synapse-demo', api: '/api/synapse' }, views: viewBodies[name] }
  writeFileSync(destination, JSON.stringify(body, null, 2) + '\n')
}
writeFileSync(
  join(output, 'telemetry.json'),
  JSON.stringify({
    route: '/api/synapse/telemetry',
    capture: { run: 'synapse-demo', api: '/api/synapse', illustrative: true },
    views: telemetryViews,
  }, null, 2) + '\n',
)
console.log(`Staged ${routeNames.length + 1} routes for ${projects.length} demo projects, ${groupedSessions.size} thread sessions, and ${researchRows.length} research dossiers.`)
