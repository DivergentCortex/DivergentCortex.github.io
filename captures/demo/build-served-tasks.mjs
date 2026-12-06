// Assemble captures/demo/served/tasks.json in the served layout (route, capture, views{query, response,
// captures, by_*}) from the built flat demo captures/demo/tasks.json, the same way build-projects.mjs
// builds projects.json. Kinds are copied from the real served file's vocabulary.
// Usage: node captures/demo/build-served-tasks.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const t = JSON.parse(readFileSync(join(HERE, 'tasks.json'), 'utf8'))
const messagesData = JSON.parse(readFileSync(join(HERE, 'messages.json'), 'utf8'))
const allThreadMessages = messagesData.messages_all?.items ?? []
const real = JSON.parse(readFileSync(join(HERE, 'served/tasks.json'), 'utf8'))
mkdirSync(join(HERE, 'served'), { recursive: true })
const OUT = join(HERE, 'served', 'tasks.json')

const PATHS = Object.keys(t.list_by_project)
const SEED = PATHS[0]
const ACTIVE = new Set(['claimed', 'in_progress', 'review', 'reviewing', 'documentation', 'rework'])
const allItems = PATHS.flatMap(p => t.list_by_project[p].items)
const projectOf = (id) => allItems.find(r => r.task_id === id)?.project_path

// A project-scoped view: seed response plus one capture per other project.
const scoped = (make) => ({
  query: { project_path: SEED }, response: make(SEED),
  captures: PATHS.slice(1).map(p => ({ project_path: p, query: { project_path: p }, response: make(p) })),
})
const listResp = (items) => ({ ok: true, items, page: 1, page_size: 50, total: items.length, available: items.length,
  returned: items.length, complete: true, next_page: null, continuation: null, view_version: null, service_version: null })

const board = (p) => {
  const rows = t.list_by_project[p].items, lanes = new Map()
  for (const r of rows) { const l = r.board_lane ?? r.lane ?? 'unassigned'; if (!lanes.has(l)) lanes.set(l, []); lanes.get(l).push(r) }
  return { ok: true, project_path: p, items: [...lanes].map(([board_lane, tasks]) => ({ board_lane, task_count: tasks.length, tasks, project_task_count: rows.length })), service_version: null }
}
const bucketOf = (p) => Object.entries(t.attention_by_project[p].counts).filter(([k]) => k !== 'needs_attention').sort((a, b) => b[1] - a[1])[0][0]
const attentionBucket = (p) => {
  const bucket = bucketOf(p)
  const items = t.list_by_project[p].items.filter(r => bucket === 'active' ? ACTIVE.has(r.status)
    : bucket === 'deferred' ? r.status === 'deferred' : bucket === 'blocked_rework' ? r.status === 'rework'
    : bucket === 'in_review' ? ['review', 'reviewing'].includes(r.status) : bucket === 'in_progress' ? r.status === 'in_progress'
    : r.status === 'resolved').map(r => ({ ...r, bucket }))
  return { ok: true, project_path: p, bucket, items, service_version: null }
}

// Task-id views cover both story tasks and background history.
const TASK_IDS = Object.keys(t.detail_slices).map(Number)
const SEED_TASK = Number(real.views.ledger.query.task_id)
const slice = (id) => t.detail_slices[id]
const toMs = (ts) => Date.parse(ts.replace(' ', 'T') + 'Z')
const round2 = (n) => Math.round(n * 100) / 100

const notes = (id) => {
  const s = slice(id)
  const task = s.detail.task
  const items = []
  const seen = new Set()
  const addNote = (author_id, body, created_at, key) => {
    const clean = typeof body === 'string' ? body.trim() : ''
    if (!clean || !created_at) return
    const dedup = `${created_at}|${clean}`
    if (seen.has(dedup)) return
    seen.add(dedup)
    items.push({ note_id: `note-${id}-${key}`, task_id: id, author_id: author_id ?? 'synapse-system', body: clean, created_at })
  }
  for (const x of s.accountability?.ownership_transfers ?? []) {
    addNote(x.transferred_by_id, x.note, x.transferred_at, `xfer-${x.transfer_id}`)
  }
  for (const h of s['status-history']?.status_history ?? []) {
    addNote(h.actor_id, h.rationale, h.changed_at, `hist-${h.history_id}`)
  }
  if (task?.status === 'deferred') {
    for (const m of allThreadMessages) {
      if (m.ref_task_id === id && m.sender_id !== 'synapse-system') {
        addNote(m.sender_id, m.body, m.created_at, `msg-${m.message_id}`)
      }
    }
  }
  items.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.note_id.localeCompare(b.note_id)))
  const returned_bytes = Buffer.byteLength(JSON.stringify(items), 'utf8')
  return {
    ok: true, task_id: id, notes: items, requested: 200, returned: items.length, available: items.length,
    complete: true, limited_by: null, returned_bytes, continuation: null, service_version: null,
  }
}

function efficiencySummary(p) {
  const rows = t.list_by_project[p].items
  const res = rows.filter(r => r.status === 'resolved')
  let reviewed = 0, firstPass = 0, withoutReviews = 0, totalRevEntries = 0, totalRework = 0
  const createdToResolved = []
  const claimedToResolved = []
  for (const r of res) {
    const completedReviews = (slice(r.task_id)?.reviews?.reviews ?? []).filter(v => v.verdict != null)
    if (completedReviews.length === 0) {
      withoutReviews++
    } else {
      reviewed++
      totalRevEntries += completedReviews.length
      const reworkCount = completedReviews.filter(v => v.verdict === 'REWORK').length
      const passCount = completedReviews.filter(v => v.verdict === 'PASS').length
      totalRework += reworkCount
      if (passCount > 0 && reworkCount === 0) firstPass++
    }
    if (r.created_at && r.completed_at) {
      createdToResolved.push(Math.max(0, (toMs(r.completed_at) - toMs(r.created_at)) / 1000))
    }
    if (r.claimed_at && r.completed_at) {
      claimedToResolved.push(Math.max(0, (toMs(r.completed_at) - toMs(r.claimed_at)) / 1000))
    }
  }
  const avg = (arr) => (arr.length ? round2(arr.reduce((sum, v) => sum + v, 0) / arr.length) : null)
  return {
    ok: true,
    projects: [{
      project_path: p,
      resolved_task_count: res.length,
      reviewed_task_count: reviewed,
      resolved_with_pass_and_no_recorded_rework_count: firstPass,
      resolved_without_recorded_reviews_count: withoutReviews,
      resolved_with_pass_and_no_recorded_rework_rate_pct_of_reviewed: reviewed ? round2((firstPass * 100) / reviewed) : null,
      avg_review_entry_count: reviewed ? round2(totalRevEntries / reviewed) : null,
      avg_rework_verdict_count: reviewed ? round2(totalRework / reviewed) : null,
      avg_created_to_resolved_seconds: avg(createdToResolved),
      avg_claimed_to_resolved_seconds: avg(claimedToResolved),
    }],
    unavailable_metrics: real.views['efficiency-summary'].response.unavailable_metrics,
    service_version: null,
  }
}
const revision = (id) => {
  const l = slice(id).ledger, cur = l.revisions.find(r => r.label === l.current_revision) ?? l.revisions.at(-1)
  return { ok: true, revision: { ...cur, ...l.effective_specification }, view_version: l.view_version, service_version: null }
}
const changes = (id) => ({ items: [], task_id: id, complete: true, returned: 0, available: 0,
  revision_id: slice(id).ledger.effective_specification.revision_id, snapshot_id: 0, continuation: null, service_version: null })
function taskView(make, extraQuery = () => ({})) {
  const entry = (id) => ({ query: { task_id: id, project_path: projectOf(id), ...extraQuery(id) }, response: make(id) })
  const ids = make === detailOf ? Object.keys(t.detail).map(Number) : TASK_IDS
  return { ...entry(SEED_TASK), by_task_id: Object.fromEntries(ids.map(id => [id, entry(id)])) }
}
function detailOf(id) { const d = t.detail_slices[id]?.detail ?? t.detail[id]; return { ok: true, task: d.task, view_version: d.view_version, service_version: null } }

const kinds = real.views.kinds.response
const out = {
  route: '/api/synapse/tasks',
  capture: { run: t.capture.run, api: t.capture.api },
  views: {
    list: {
      ...scoped(p => t.list_by_project[p]),
      by_agent_id: Object.fromEntries([...new Set(allItems.map(r => r.owner_id).filter(Boolean))].map(a =>
        [a, { query: { agent_id: a, project_path: SEED }, response: listResp(allItems.filter(r => r.owner_id === a)) }])),
      by_status: Object.fromEntries(PATHS.map(p => [p, Object.fromEntries([...new Set(t.list_by_project[p].items.map(r => r.status))].map(s =>
        [s, { query: { project_path: p, status: s, page: 1, page_size: 10 }, response: listResp(t.list_by_project[p].items.filter(r => r.status === s)) }]))])),
    },
    board: scoped(board),
    lanes: scoped(() => t.lanes),
    attention: scoped(p => t.attention_by_project[p]),
    'attention-bucket': { ...scoped(attentionBucket), query: { project_path: SEED, bucket: bucketOf(SEED) } },
    filters: scoped(p => t.filter_options_by_project[p]),
    detail: taskView(detailOf),
    notes: taskView(notes),
    reviews: taskView(id => slice(id).reviews),
    'status-history': taskView(id => slice(id)['status-history']),
    accountability: taskView(id => slice(id).accountability),
    ledger: taskView(id => slice(id).ledger),
    revision: taskView(revision, id => ({ revision_ref: slice(id).ledger.current_revision })),
    deferrals: scoped(p => { const rows = t.list_by_project[p].items.filter(r => r.status === 'deferred')
      return { rows, returned: rows.length, available: rows.length, complete: true, continuation: null, service_version: null } }),
    kinds: scoped(() => kinds),
    operations: taskView(id => slice(id).operations),
    'revision-changes': taskView(changes, id => ({ revision_id: slice(id).ledger.effective_specification.revision_id })),
    'efficiency-summary': scoped(efficiencySummary),
    'duplicate-summary': scoped(() => ({ ok: true, projects: [], service_version: null })),
  },
  not_captured: real.not_captured,
}
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
console.log(`views ${Object.keys(out.views).length}; tasks ${allItems.length}; ledger by_task_id ${Object.keys(out.views.ledger.by_task_id).length}; detail by_task_id ${Object.keys(out.views.detail.by_task_id).length}; seed task ${SEED_TASK}`)
console.log(`wrote ${OUT}`)
