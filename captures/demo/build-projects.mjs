// Assemble captures/demo/projects.json (served as web/pages/synapse/config/projects.json) from the built
// demo tasks and thread. Every count is taken from those two files: project list, per-project roadmap
// (totals, review and blocker counts, current work, blocking items, decisions from the thread's decision
// messages, the pending operator approval) and the per-project settings views, keyed by the demo paths.
// Usage: node captures/demo/build-projects.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const tasks = JSON.parse(readFileSync(join(HERE, 'tasks.json'), 'utf8'))
const thread = JSON.parse(readFileSync(join(HERE, 'messages.json'), 'utf8'))
const OUT = join(HERE, 'projects.json')

const PROJECTS = [
  { key: 'myel', name: 'myelindrite', path: '/srv/fleet/cortex-plugins/myelindrite' },
  { key: 'axon', name: 'axon', path: '/srv/fleet/cortex-mcp/axon' },
  { key: 'office', name: 'office-2026', path: '/srv/fleet/it-ops/office-2026' },
  { key: 'threat', name: 'threat-analysis', path: '/srv/fleet/it-ops/threat-analysis' },
]
// Seats online at 07:15, as the thread leaves them (axon-maestro and powershell-7-expert stood down).
const ONLINE = {
  myel: ['myelindrite-synapse-advisor-i1-claude'],
  axon: ['axon-mcp-developer-i1-codex'],
  office: ['office-2026-sccm-engineer-i1-codex'],
  threat: ['threat-analysis-security-engineer-i1-gemini'],
}
const ADVISOR = 'myelindrite-synapse-advisor-i1-claude'
const OPERATOR = 'synapse-operator'
const TERMINAL = new Set(['resolved', 'retired', 'superseded', 'invalid'])
const messages = thread.messages_all.items

const workRow = (r) => ({ title: r.title, status: r.status, task_id: r.task_id, owner_id: r.owner_id,
  priority: r.priority, milestone: r.milestone, created_at: r.created_at })

function roadmap(p) {
  const rows = tasks.list_by_project[p.path].items
  const resolved = rows.filter(r => r.status === 'resolved').length
  const blocking = rows.filter(r => ['rework', 'deferred'].includes(r.status) || r.needs_operator)
  const current = rows.filter(r => !TERMINAL.has(r.status) && !blocking.includes(r))
    .sort((a, b) => b.priority - a.priority || (a.created_at < b.created_at ? -1 : 1)).slice(0, 10)
  const approval = rows.find(r => r.needs_operator)
  const ask = approval && messages.find(m => m.sender_id === ADVISOR && m.response_requested === 1 && /Question for you/.test(m.body))
  const decisions = messages.filter(m => m.project_path === p.path && m.kind === 'decision')
    .map((m, i) => ({
      summary: m.body.length > 240 ? m.body.slice(0, 240) : m.body, author_id: m.sender_id,
      truncated: m.body.length > 240, created_at: m.created_at, decision_id: m.message_id,
    }))
  return {
    ok: true, project_path: p.path, stage: 'consensus', total_tasks: rows.length, resolved_tasks: resolved,
    resolved_pct: rows.length ? Math.round(resolved * 100 / rows.length) : 0,
    in_review_count: rows.filter(r => ['review', 'reviewing'].includes(r.status)).length,
    blocker_count: blocking.length, approval_required: !!approval,
    proposal_to: approval ? OPERATOR : null, proposal_by: approval ? ADVISOR : null,
    proposal_at: ask ? ask.created_at : null,
    current_work: current.map(workRow), blocking_items: blocking.map(workRow),
    milestones: [...new Set(rows.map(r => r.milestone).filter(Boolean))].sort().map(ms => {
      const inMs = rows.filter(r => r.milestone === ms), done = inMs.filter(r => r.status === 'resolved').length
      return { milestone: ms, total_tasks: inMs.length, resolved_pct: Math.round(done * 100 / inMs.length), resolved_tasks: done }
    }),
    recent_decisions: decisions, service_version: null,
  }
}
const setting = (field, value) => (p) => ({ ok: true, project_path: p.path, [field]: value, service_version: null })
function view(make) {
  // The single-response view is seeded with office-2026: the project carrying the blocked pilot.
  const seed = PROJECTS[2]
  return {
    query: { project_path: seed.path }, response: make(seed),
    captures: PROJECTS.map(p => ({ project_path: p.path, query: { project_path: p.path }, response: make(p) })),
  }
}
const counts = thread.capture.message_sender_kinds_by_project
const out = {
  route: '/api/synapse/projects',
  capture: { run: tasks.capture.run, api: tasks.capture.api },
  views: {
    list: {
      query: {},
      response: {
        ok: true,
        projects: PROJECTS.map(p => ({
          project_path: p.path, display_name: p.name, phase: 'consensus', is_paused: false,
          active_agents: ONLINE[p.key].length, thread_messages: counts[p.path]?.messages ?? 0,
        })),
        active_project: PROJECTS[0].path, service_version: null,
      },
    },
    roadmap: view(roadmap),
    'auto-wait': view(setting('auto_wait_enabled', true)),
    'auto-sync': view(setting('auto_sync_enabled', true)),
    'review-dispatch': view(setting('review_dispatch_enabled', true)),
    'documentation-dispatch': view(setting('documentation_dispatch_enabled', false)),
    'quota-override': view((p) => ({ ok: true, project_path: p.path, review_quota_override_enabled: false,
      is_global_enabled: false, is_project_enabled: false, service_version: null })),
    quiesce: view(() => ({ ok: true, quiesced: false, service_version: null })),
  },
}
writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
for (const c of out.views.roadmap.captures) {
  const r = c.response
  console.log(`${c.project_path}: ${r.total_tasks} tasks, ${r.resolved_tasks} resolved (${r.resolved_pct}%), review ${r.in_review_count}, blockers ${r.blocker_count}, approval ${r.approval_required}, decisions ${r.recent_decisions.length}`)
}
console.log(`wrote ${OUT}`)
