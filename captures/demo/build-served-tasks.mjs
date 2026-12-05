// Assemble captures/demo/served/tasks.json in the served layout (route, capture, views{query, response,
// captures, by_*}) from the built flat demo captures/demo/tasks.json, the same way build-projects.mjs
// builds projects.json. Kinds are copied from the real served file's vocabulary.
// Usage: node captures/demo/build-served-tasks.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const t = JSON.parse(readFileSync(join(HERE, 'tasks.json'), 'utf8'))
const real = JSON.parse(readFileSync(join(HERE, '../../web/pages/synapse/config/tasks.json'), 'utf8'))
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

// Task-id views: the seed is the first story task; every story task is addressable through by_task_id.
const STORY = Object.keys(t.detail_slices).map(Number)
const SEED_TASK = STORY[0]
const slice = (id) => t.detail_slices[id]
const notes = (id) => ({ ok: true, task_id: id, notes: [], requested: 200, returned: 0, available: 0, complete: true,
  limited_by: null, returned_bytes: 0, continuation: null, service_version: null })
const revision = (id) => {
  const l = slice(id).ledger, cur = l.revisions.find(r => r.label === l.current_revision) ?? l.revisions.at(-1)
  return { ok: true, revision: { ...cur, ...l.effective_specification }, view_version: l.view_version, service_version: null }
}
const changes = (id) => ({ items: [], task_id: id, complete: true, returned: 0, available: 0,
  revision_id: slice(id).ledger.effective_specification.revision_id, snapshot_id: 0, continuation: null, service_version: null })
function taskView(make, extraQuery = () => ({})) {
  const entry = (id) => ({ query: { task_id: id, project_path: projectOf(id), ...extraQuery(id) }, response: make(id) })
  const ids = make === detailOf ? Object.keys(t.detail).map(Number) : STORY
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
    'efficiency-summary': scoped(p => { const rows = t.list_by_project[p].items, res = rows.filter(r => r.status === 'resolved')
      return { ok: true, projects: [{ project_path: p, resolved_task_count: res.length, reviewed_task_count: res.length,
        resolved_with_pass_and_no_recorded_rework_count: res.length, resolved_without_recorded_reviews_count: 0,
        resolved_with_pass_and_no_recorded_rework_rate_pct_of_reviewed: res.length ? 100 : null, avg_review_entry_count: 2,
        avg_rework_verdict_count: 0, avg_created_to_resolved_seconds: null, avg_claimed_to_resolved_seconds: null }],
        unavailable_metrics: real.views['efficiency-summary'].response.unavailable_metrics, service_version: null } }),
    'duplicate-summary': scoped(() => ({ ok: true, projects: [], service_version: null })),
  },
  not_captured: real.not_captured,
}
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
console.log(`views ${Object.keys(out.views).length}; tasks ${allItems.length}; story by_task_id ${Object.keys(out.views.ledger.by_task_id).length}; detail by_task_id ${Object.keys(out.views.detail.by_task_id).length}; seed task ${SEED_TASK}`)
console.log(`wrote ${OUT}`)
