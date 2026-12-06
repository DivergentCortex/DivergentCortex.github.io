// Assemble captures/demo/tasks.json from the task batches in captures/demo/tasks/*.json.
// A batch record carries only what a writer decides: the row (project, title, lane, status, owner,
// times), the revisions, work receipts, review verdicts, ownership transfers and status history.
// Everything else is derived here: ids, ages and severities, milestones, ledgers, Axon operations
// and manifests, every list and view, attention counts, filter options and the capture block, so
// totals, counts and rows always agree. The script ends with the consistency checks and exits
// non-zero when one fails.
// Usage: node captures/demo/build-tasks.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const BATCH_DIR = join(HERE, 'tasks')
const OUT = join(HERE, 'tasks.json')
const MESSAGES = join(HERE, 'messages.json')
const SEAT_OBS = JSON.parse(readFileSync(join(HERE, 'seat-observations.json'), 'utf8'))

const NOW = '2026-12-03 07:15:00'
const VIEW_VERSION = '2026.12.03.4127'
const API = 'http://127.0.0.1:4444'

const PROJECTS = {
  myel: { name: 'myelindrite', path: '/srv/fleet/cortex-plugins/myelindrite' },
  axon: { name: 'axon', path: '/srv/fleet/cortex-mcp/axon' },
  office: { name: 'office-2026', path: '/srv/fleet/it-ops/office-2026' },
  threat: { name: 'threat-analysis', path: '/srv/fleet/it-ops/threat-analysis' },
}
const SEED_PROJECT = 'myel'

// The demo seats, the two reviewers, the system and the operator. Same ids as build-messages.mjs.
const ACTORS = {
  adv: { id: 'myelindrite-synapse-advisor-i1-claude', role: 'advisor', persona: 'synapse-advisor', provider: 'anthropic/claude', client: 'claude' },
  max: { id: 'axon-axon-maestro-i1-claude', role: 'platform', persona: 'axon-maestro', provider: 'anthropic/claude', client: 'claude' },
  dev: { id: 'axon-mcp-developer-i1-codex', role: 'platform', persona: 'mcp-developer', provider: 'openai/codex', client: 'codex' },
  sccm: { id: 'office-2026-sccm-engineer-i1-codex', role: 'infrastructure', persona: 'sccm-engineer', provider: 'openai/codex', client: 'codex' },
  ps7: { id: 'office-2026-powershell-7-expert-i1-gemini', role: 'infrastructure', persona: 'powershell-7-expert', provider: 'google/gemini', client: 'gemini' },
  sec: { id: 'threat-analysis-security-engineer-i1-gemini', role: 'security', persona: 'security-engineer', provider: 'google/gemini', client: 'gemini' },
  api: { id: 'threat-analysis-api-engineer-i1-grok', role: 'integration', persona: 'api-engineer', provider: 'grok', client: 'grok' },
  huginn: { id: 'huginn', role: 'reviewer', persona: 'huginn', provider: 'grok', client: 'grok' },
  muninn: { id: 'muninn', role: 'reviewer', persona: 'muninn', provider: 'grok', client: 'grok' },
  sys: { id: 'synapse-system', role: 'system', persona: null, provider: null, client: 'unknown' },
  op: { id: 'synapse-operator', role: 'operator', persona: null, provider: null, client: 'unknown' },
}
const SEATS = ['adv', 'max', 'dev', 'sccm', 'ps7', 'sec', 'api']

// Every task the thread names, with its status at NOW as the last message about it states.
const STORY = {
  3104: 'resolved', 3108: 'resolved', 3112: 'review', 3113: 'review', 3118: 'resolved', 3119: 'resolved',
  3120: 'resolved', 3121: 'resolved', 3125: 'resolved', 3126: 'deferred', 3148: 'resolved', 3147: 'in_progress',
  3129: 'resolved', 3140: 'reviewing', 3141: 'in_progress', 3149: 'review', 3143: 'resolved', 3144: 'open',
  3145: 'in_progress', 3146: 'retired',
}
const STATUSES = ['claimed', 'deferred', 'documentation', 'in_progress', 'invalid', 'open', 'resolved', 'retired',
  'review', 'reviewing', 'rework', 'superseded', 'sync']
const TERMINAL = new Set(['resolved', 'retired', 'superseded', 'invalid'])
const MID = '\u00b7'

const problems = []
const fail = (msg) => { console.error(`build-tasks: ${msg}`); process.exit(1) }
const toTime = (s) => Date.parse(s.replace(' ', 'T') + 'Z')
const fmt = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ')
const shift = (s, sec) => fmt(toTime(s) + sec * 1000)
const TS = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/
const hash = (s) => createHash('sha256').update(s).digest('hex')
const uuid = (s) => { const h = hash(s); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}` }
const num = (s, mod) => parseInt(hash(s).slice(0, 8), 16) % mod
const actor = (k) => ACTORS[k] ?? fail(`unknown actor ${k}`)
const idOf = (k) => (k == null ? null : actor(k).id)
const presentation = (k) => {
  if (k == null) return null
  const a = actor(k)
  return { role: a.role, model: SEAT_OBS[a.id]?.model ?? 'unavailable', provider: a.provider ?? 'unknown', specialty: a.persona ?? 'unknown',
    display_name: a.id, runtime_client: a.client, canonical_agent_id: a.id }
}
function age(ts) {
  if (!ts) return null
  const s = Math.max(0, (toTime(NOW) - toTime(ts)) / 1000)
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}
function severity(ts) {
  if (!ts) return null
  const h = (toTime(NOW) - toTime(ts)) / 3600000
  return h < 6 ? 'fresh' : h < 72 ? 'aging' : 'stale'
}

// 1. Read the batches and validate each record.
const files = readdirSync(BATCH_DIR).filter(f => f.endsWith('.json')).sort()
if (!files.length) fail(`no batches in ${BATCH_DIR}`)
const tasks = []
for (const f of files) {
  let batch
  try { batch = JSON.parse(readFileSync(join(BATCH_DIR, f), 'utf8')) } catch (e) { fail(`${f}: ${e.message}`) }
  for (const t of batch) tasks.push({ ...t, _file: f })
}
tasks.sort((a, b) => a.id - b.id)
const byId = new Map()
for (const t of tasks) {
  const where = `${t._file} #${t.id}`
  if (byId.has(t.id)) fail(`${where}: duplicate task id`)
  byId.set(t.id, t)
  if (!PROJECTS[t.p]) fail(`${where}: unknown project ${t.p}`)
  if (!STATUSES.includes(t.status)) fail(`${where}: unknown status ${t.status}`)
  for (const k of ['title', 'lane', 'creator', 'created']) if (!t[k]) fail(`${where}: ${k} is required`)
  if (t.creator === 'op') fail(`${where}: the operator creates nothing directly`)
  for (const k of ['owner', 'creator', 'exec']) if (t[k] != null) actor(t[k])
  t.rev ??= []; t.work ??= []; t.reviews ??= []; t.xfer ??= []; t.hist ??= []
  if (!t.rev.length) fail(`${where}: rev[0] (the initial specification) is required`)
  if (t.rev[0].kind !== 'initial') fail(`${where}: rev[0] must be initial`)
  t.rev[0].at ??= t.created
  t.rev[0].by ??= t.creator
  for (const [i, r] of t.rev.entries()) {
    actor(r.by)
    if (!r.desc) fail(`${where}: R${i} has no description`)
  }
  for (const w of t.work) { actor(w.by); if (w.rev == null || !t.rev[w.rev]) fail(`${where}: work at ${w.at} names a missing revision`) }
  for (const v of t.reviews) {
    if (!['huginn', 'muninn'].includes(v.by)) fail(`${where}: review ${v.id} by ${v.by}; only huginn and muninn review`)
    if (!t.rev[v.rev]) fail(`${where}: review ${v.id} names a missing revision`)
  }
  for (const x of t.xfer) { actor(x.to); actor(x.by) }
  for (const h of t.hist) { actor(h[2]); if (!STATUSES.includes(h[1])) fail(`${where}: history status ${h[1]}`) }
  const stamps = [t.created, t.claimed, t.completed, ...t.rev.map(r => r.at), ...t.work.map(w => w.at),
    ...t.reviews.map(v => v.at), ...t.xfer.map(x => x.at), ...t.hist.map(h => h[0])].filter(Boolean)
  for (const s of stamps) if (!TS.test(s) || s > NOW) fail(`${where}: bad timestamp ${s}`)
  t.rev[0].at ??= t.created
  t.rev[0].by ??= t.creator
}

// Story verdicts come from the thread: every review.verdict message in captures/demo/rows is parsed
// (one message may carry several verdicts), and each story review takes its verdict, text and time
// from it. A story review with no verdict message behind it fails the build.
const threadVerdicts = new Map()
const ROWS_DIR = join(HERE, 'rows')
for (const f of readdirSync(ROWS_DIR).filter(f => f.endsWith('.json'))) {
  for (const r of JSON.parse(readFileSync(join(ROWS_DIR, f), 'utf8'))) {
    if (r.topic !== 'review.verdict') continue
    for (const m of r.body.matchAll(/Review verdict (\w+) for task (\d+), review (\d+): ([\s\S]*?)(?=\n+Review verdict \w+ for task|$)/g)) {
      threadVerdicts.set(+m[3], { verdict: m[1], task: +m[2], text: m[4].trim(), at: r.at, key: r.k })
    }
  }
}
for (const t of tasks) {
  if (!STORY[t.id]) continue
  for (const v of t.reviews) {
    const tv = threadVerdicts.get(v.id)
    if (!tv) fail(`#${t.id} review ${v.id} has no review.verdict message in the thread`)
    if (tv.task !== t.id) fail(`review ${v.id} is on #${tv.task} in the thread, #${t.id} in the batch`)
    if (v.verdict && v.verdict !== tv.verdict) fail(`review ${v.id}: batch says ${v.verdict}, thread says ${tv.verdict}`)
    Object.assign(v, { verdict: tv.verdict, text: tv.text, at: tv.at, fromThread: tv.key })
  }
}

const reviewIds = new Map()
for (const t of tasks) for (const v of t.reviews) {
  if (reviewIds.has(v.id)) fail(`review id ${v.id} used by #${reviewIds.get(v.id)} and #${t.id}`)
  reviewIds.set(v.id, t.id)
}

// 2. Ids. Revisions, work receipts, transfers and history rows are numbered across the fleet in task order.
let nextRevision = 5980, nextWork = 9120, nextTransfer = 74310, nextHistory = 16820, nextOp = 18400, nextSeq = 201300
for (const t of tasks) {
  t.rev.forEach((r, i) => { r.seq = i; r.revision_id = nextRevision++; r.at ??= t.created })
  t.rev.forEach((r, i) => { r.parent = i ? t.rev[i - 1].revision_id : null })
  t.work.sort((a, b) => (a.at < b.at ? -1 : 1))
  t.work.forEach((w, i) => { w.seq = i + 1; w.work_id = nextWork++ })
  t.xfer.forEach(x => { x.transfer_id = nextTransfer++ })
  t.hist.forEach(h => { h.history_id = nextHistory++ })
}

// 3. Per-task derived state.
const fullSha = (t, w) => (w.sha ? w.sha + hash(`${t.id}:${w.sha}`).slice(0, 40 - w.sha.length) : null)
const TOOLS = ['axon_surgical_edit', 'axon_commit_file', 'axon_surgical_edit', 'axon_run_script', 'axon_commit_file']
const active = tasks.filter(t => !TERMINAL.has(t.status))
  .sort((a, b) => (b.pri ?? 5) - (a.pri ?? 5) || (a.created < b.created ? -1 : 1))
active.forEach((t, i) => { t.queue ??= i + 1 })
for (const t of tasks) {
  const p = PROJECTS[t.p]
  t.cur = t.rev.at(-1)
  t.path = p.path
  const events = [t.created, t.claimed, t.completed, ...t.rev.map(r => r.at), ...t.work.map(w => w.at),
    ...t.reviews.map(v => v.at), ...t.xfer.map(x => x.at), ...t.hist.map(h => h[0])].filter(Boolean).sort()
  t.updated = t.updated ?? events.at(-1)
  t.submissions = t.hist.filter(h => h[1] === 'review')
  t.attempts = t.submissions.length || new Set(t.reviews.map(v => v.rev)).size
  t.milestone = t.work.length || t.reviews.length
    ? [`R${t.cur.seq}`, `W${t.work.length}`, ...(t.reviews.length ? [`V${t.reviews.length}`] : [])].join(` ${MID} `)
    : null
  if (TERMINAL.has(t.status)) t.queue = null
  t.terminal = TERMINAL.has(t.status)
  // Axon operations: each work receipt is backed by the edits and runs that produced it.
  t.ops = []
  let prev = t.claimed ?? t.created
  for (const w of t.work) {
    const n = 2 + num(`${t.id}:${w.work_id}`, 4)
    const span = Math.max(60, (toTime(w.at) - toTime(prev)) / 1000 - 30)
    const files = (w.artifact ?? t.cur.artifact ?? 'docs/notes.md').split(/;\s*/)
    for (let i = 0; i < n; i++) {
      const at = shift(w.at, -Math.round(span * (n - i) / (n + 1)))
      const edit = uuid(`edit:${t.id}:${w.work_id}:${i}`)
      const tool = TOOLS[(i + num(String(w.work_id), 5)) % TOOLS.length]
      t.ops.push({
        id: nextOp++, seq: (nextSeq += 3 + num(edit, 4)), status: 'APPLIED', edit_id: edit, task_id: t.id,
        work_id: w.work_id, tool_name: tool, created_at: at < t.created ? t.created : at, project_id: p.name,
        receipt_id: uuid(`receipt:${edit}`), request_id: null, updated_at: at < t.created ? t.created : at,
        ref_task_id: null, revision_id: t.rev[w.rev].revision_id,
        operation_kind: tool === 'axon_run_script' ? 'EXECUTION' : 'MUTATION', ref_handoff_id: null,
        schema_version: 'axon.operation-report.v2', admission_state: null,
        resources_count: tool === 'axon_run_script' ? 1 : 1 + num(`${edit}:r`, 4), admission_reason: null,
        disclosure_class: 'review', proposal_version: null, observed_agent_id: idOf(w.by),
        evidence_reference: `axon:evidence:edit:${edit}`, ref_deliberation_id: null,
        path_reference_class: /^(tests|docs)\//.test(files[i % files.length]) ? files[i % files.length].split('/')[0] : 'source',
        ref_direct_message_id: null, ref_thread_message_id: null, _file: files[i % files.length], _rev: w.rev,
      })
    }
    prev = w.at
  }
  t.ops.sort((a, b) => b.seq - a.seq)
}

// 4. Builders for each record shape.
function row(t) {
  const terminal = t.terminal
  const sev = (ts) => (terminal ? null : severity(ts))
  return {
    lane: t.lane, title: t.cur.title ?? t.title, status: t.status, task_id: t.id, owner_id: idOf(t.owner),
    priority: t.pri ?? 5, milestone: t.milestone, claimed_at: t.claimed ?? null, created_at: t.created,
    creator_id: idOf(t.creator), updated_at: t.updated, activity_at: t.updated, created_age: age(t.created),
    description: t.cur.desc, revision_id: t.cur.revision_id, updated_age: age(t.updated),
    age_severity: sev(t.updated), completed_at: t.completed ?? null, project_path: t.path, project_name: PROJECTS[t.p].name,
    revision_seq: t.cur.seq, target_phase: null, artifact_path: t.cur.artifact ?? t.rev.findLast(r => r.artifact)?.artifact ?? null,
    needs_operator: !!t.needs_op, queue_position: t.queue, assignment_time: age(t.claimed),
    review_attempts: t.attempts, last_activity_at: t.updated, last_activity_age: age(t.updated),
    resolved_recently: t.status === 'resolved' && !!t.completed && toTime(NOW) - toTime(t.completed) < 86400000,
    roadmap_milestone: null, stage_executor_id: idOf(t.exec), age_severity_label: sev(t.updated),
    owner_presentation: presentation(t.owner), stage_executor_ids: t.exec ? [idOf(t.exec)] : [],
    created_age_severity: sev(t.created), updated_age_severity: sev(t.updated), updated_status_recorded: true,
    last_activity_age_severity: sev(t.updated), stage_executor_presentation: idOf(t.exec),
  }
}
function manifest(t, op, ctx) {
  const m = {
    task_id: t.id, project_id: op.project_id, receipt_id: op.receipt_id,
    correlation: ctx === 'flat' ? {} : ctx === 'project' ? { ref_task_id: t.id, ref_thread_message_id: null } : { ref_task_id: t.id },
    event_count: 1, manifest_id: op.receipt_id, received_at: shift(op.created_at, 4), ref_task_id: null,
    result_hash: `sha256:${hash(`result:${op.edit_id}`)}`, revision_id: op.revision_id, applied_count: 1,
    manifested_at: null, outcome_count: 1, projection_id: op.receipt_id, rebased_count: 0, conflict_count: 0,
    ledger_last_id: op.edit_id, recovery_count: 0, ref_handoff_id: null, schema_version: 2, ledger_first_id: op.edit_id,
    disclosure_class: 'review', checkpoint_digest: `sha256:${hash(`checkpoint:${op.edit_id}`)}`,
    observed_agent_id: op.observed_agent_id, changed_file_count: op.operation_kind === 'MUTATION' ? 1 : null,
    evidence_reference: op.evidence_reference, ref_deliberation_id: null, unresolved_conflict: false,
    unresolved_recovery: false, file_reference_class: op.path_reference_class, ref_direct_message_id: null,
    ref_thread_message_id: null, revision_superseded_at_receipt: op._rev < t.cur.seq,
  }
  if (ctx !== 'evidence') m.counts_match = true
  return m
}
const opItem = (op, withWork = true) => {
  const { _file, _rev, ...o } = op
  if (!withWork) { delete o.work_id; delete o.schema_version }
  return o
}
function operations(t, limit, withEnvelope) {
  const items = t.ops.slice(0, limit)
  const complete = items.length === t.ops.length
  const last = items.at(-1)
  const o = {
    items: items.map(op => opItem(op)), task_id: t.id, complete, returned: items.length, available: t.ops.length,
    revision_id: null, snapshot_id: 18700 + t.id % 1000,
    continuation: complete ? null : { after_id: last.id, after_seq: last.seq, snapshot_id: 18700 + t.id % 1000 },
    coverage_scope: 'received_reports_only',
  }
  if (withEnvelope) o.service_version = null
  return o
}

// ctx 'detail' is the detail map (carries the *_status/_error fields); 'project' and 'slice' are the
// per-project detail and the detail slice, which the template serves without them.
function taskDetail(t, ctx) {
  const corr = ctx === 'project' ? 'project' : 'flat'
  const mk = (op, evidence) => {
    const m = manifest(t, op, evidence ? (ctx === 'project' ? 'project' : 'ref') : corr)
    if (evidence) delete m.counts_match
    return m
  }
  const revs = [...new Set(t.ops.map(o => o._rev))].sort((a, b) => b - a)
  const allEvidence = revs.map(seq => ({
    revision_id: t.rev[seq].revision_id, revision_seq: seq,
    manifests: t.ops.filter(o => o._rev === seq).map(o => mk(o, true)), attestations: [],
  }))
  // One revision of evidence per page (the latest), as the template serves it.
  const evidence = allEvidence.slice(0, 1)
  const evComplete = evidence.length === allEvidence.length
  const manifests = t.ops.slice(0, 15).map(o => mk(o, false))
  const mComplete = manifests.length === t.ops.length
  const d = {
    ...row(t),
    relations: [],
    axon_evidence: evidence,
    axon_operations: operations(t, 5, false),
    manifests, manifests_returned: manifests.length, manifests_available: t.ops.length, manifests_complete: mComplete,
    manifests_continuation: mComplete ? null : { evidence_manifests_offset: manifests.length },
    manifests_limited_by: mComplete ? null : 'bytes',
    attestations: [], attestations_returned: 0, attestations_available: 0, attestations_complete: true,
    attestations_continuation: null, attestations_limited_by: null,
    axon_evidence_returned: evidence.length, axon_evidence_available: allEvidence.length, axon_evidence_complete: evComplete,
    axon_evidence_continuation: evComplete ? null : { evidence_revisions_offset: evidence.length },
    axon_evidence_limited_by: evComplete ? null : 'bytes',
  }
  if (ctx === 'detail') {
    Object.assign(d, {
      axon_evidence_status: t.ops.length ? 'available' : 'empty', axon_evidence_error: null,
      axon_operations_status: t.ops.length ? 'available' : 'empty', axon_operations_error: null,
    })
  }
  return d
}
const revLabel = (r) => `R${r.seq}`
function reworkState(t) {
  const trigger = t.reviews.findLast(v => v.verdict === 'REWORK')
  const blank = {
    rework_advisor_id: null, rework_previous_owner_id: null, rework_escalation_reason: null, rework_escalated_at: null,
    rework_trigger_verdict_id: null, rework_handoff_id: null, rework_accepted_work_id: null,
    rework_confirmation_work_id: null, rework_confirmed_revision_id: null, rework_confirmed_candidate_sha: null,
    rework_confirmed_verdict_id: null,
  }
  if (!trigger) return blank
  const into = t.hist.find(h => h[1] === 'rework' && h[0] >= trigger.at)
  const after = t.work.filter(w => w.rev > trigger.rev)
  const lastBefore = t.work.filter(w => w.rev === trigger.rev).at(-1)
  return {
    rework_advisor_id: idOf(t.rework?.advisor ?? 'adv'),
    rework_previous_owner_id: idOf(t.rework?.prev ?? lastBefore?.by ?? t.owner),
    rework_escalation_reason: t.rework?.reason ?? `REWORK verdict ${trigger.id} by ${trigger.by} on R${trigger.rev}.`,
    rework_escalated_at: into?.[0] ?? trigger.at,
    rework_trigger_verdict_id: trigger.id,
    rework_handoff_id: t.rework?.handoff ?? null,
    rework_accepted_work_id: after[0]?.work_id ?? null,
    rework_confirmation_work_id: after.at(-1)?.work_id ?? null,
    rework_confirmed_revision_id: t.rev[trigger.rev].revision_id,
    rework_confirmed_candidate_sha: lastBefore ? fullSha(t, lastBefore) : null,
    rework_confirmed_verdict_id: trigger.id,
  }
}
function revisionRow(t, r) {
  return {
    revision_id: r.revision_id, task_id: t.id, revision_seq: r.seq, label: revLabel(r), change_kind: r.kind,
    title: r.title ?? t.title, parent_revision_id: r.parent, caused_by_rework_id: null, author_id: idOf(r.by),
    created_at: r.at,
  }
}
const HANDOFF_DETAILS = {
  731: {
    label: 'H1',
    author: 'max',
    recipient: 'dev',
    at: '2026-12-03 06:39:10',
    ref_thread_message_id: 41613,
    title: 'Handoff H1: context limit (81%) to axon-mcp-developer-i1-codex',
    artifact_path: 'branch policy-two-phase-r1 @ e5c81fa',
    summary: 'Handoff H1 recorded on task #3112 from axon-axon-maestro-i1-claude to axon-mcp-developer-i1-codex at 81% context (486k of 600k). DONE (6): lease swap with no null window (evaluator.ts:142-189), null/expired lease fails closed, bootstrapping ends on first attempt, transport waits for PolicyStore.init(), docs sections 4 and 6, suite 46/46 on branch policy-two-phase-r1 (e5c81fa). OPEN (2): rerun bench/policy-gate.ts with 1s reloads on e5c81fa; write R1 summary mapping each change to muninn finding and submit. CHECK (1): confirm call-before-init test is not flaky with --repeat 50 under --pool=threads. Approved by advisor at 06:41 (#41614); accepted by axon-mcp-developer-i1-codex at 06:52 (#41625/#41627).',
  },
}

function ledgerBundle(t, withWork, withEnvelope) {
  const cur = t.cur
  const entries = t.rev.map(r => {
    const { task_id, ...x } = revisionRow(t, r)
    return { type: 'R', ...x }
  })
  if (withWork) {
    for (const w of t.work) entries.push({
      type: 'W', label: `W${w.seq}`, work_id: w.work_id, work_seq: w.seq, against_revision: `R${w.rev}`,
      revision_id: t.rev[w.rev].revision_id, author_id: idOf(w.by), summary: w.summary,
      artifact_path: w.artifact ?? null, test_evidence: w.tests ?? null, candidate_sha: fullSha(t, w), created_at: w.at,
    })
  }
  if (t.rework?.handoff != null) {
    const h = HANDOFF_DETAILS[t.rework.handoff]
    const xfer = t.xfer.findLast(x => x.note?.includes('Handoff'))
    entries.push({
      type: 'H',
      label: h?.label ?? 'H1',
      handoff_id: t.rework.handoff,
      against_revision: revLabel(cur),
      revision_id: cur.revision_id,
      author_id: idOf(h?.author ?? t.rework.prev ?? t.owner),
      recipient_id: idOf(h?.recipient ?? t.owner),
      title: h?.title ?? `Handoff ${t.rework.handoff}`,
      summary: h?.summary ?? xfer?.note ?? null,
      artifact_path: h?.artifact_path ?? null,
      ref_thread_message_id: h?.ref_thread_message_id ?? null,
      created_at: h?.at ?? xfer?.at ?? t.updated,
    })
  }
  for (const review of t.reviews) entries.push({
    type: review.verdict === 'REWORK' ? 'X' : 'V',
    label: String(review.id), reviewer_id: idOf(review.by), against_revision: `R${review.rev}`,
    verdict: review.verdict, summary: review.text, created_at: review.at,
  })
  entries.sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.type < b.type ? -1 : 1))
  const specTests = cur.tests ?? t.work.filter(w => w.rev === cur.seq && w.tests).at(-1)?.tests ?? t.work.findLast(w => w.tests)?.tests ?? null
  const b = {
    ok: true, task_id: t.id, current_revision: revLabel(cur),
    effective_specification: {
      revision_id: cur.revision_id, task_id: t.id, revision_seq: cur.seq, label: revLabel(cur), change_kind: cur.kind,
      title: cur.title ?? t.title, description: cur.desc, artifact_path: cur.artifact ?? null,
      test_evidence: specTests, parent_revision_id: cur.parent, caused_by_rework_id: null,
      author_id: idOf(cur.by), created_at: cur.at,
    },
    operational_state: {
      status: t.status, owner_id: idOf(t.owner), lane: t.lane, milestone: null, priority: t.pri ?? 5,
      queue_position: t.queue, ...reworkState(t),
    },
    ledger: entries,
    ledger_views: Object.fromEntries(['B', 'R', 'W', 'H', 'V', 'X'].map(type => [type, entries.filter(entry => entry.type === type)])),
    revisions: t.rev.map(r => revisionRow(t, r)),
  }
  if (withEnvelope) { b.view_version = VIEW_VERSION; b.service_version = null }
  return b
}
function accountability(t) {
  const resolvedBy = t.status === 'resolved' ? t.hist.findLast(h => h[1] === 'resolved') : null
  const reviewActors = [...t.reviews.map(v => v.by), ...(t.exec && ['huginn', 'muninn'].includes(t.exec) ? [t.exec] : [])]
  let prevOwner = null
  return {
    ok: true, task_id: t.id, project_path: t.path, status: t.status,
    original_builder_id: idOf(t.xfer[0]?.to ?? t.work[0]?.by ?? t.owner),
    current_owner_id: idOf(t.owner),
    review_executor_ids: [...new Set(reviewActors)].map(idOf),
    documentation_executor_ids: [], sync_executor_ids: [],
    resolved_at: t.status === 'resolved' ? t.completed : null,
    resolved_by_id: resolvedBy ? idOf(resolvedBy[2]) : null,
    ownership_transfers: t.xfer.map(x => {
      const r = { transfer_id: x.transfer_id, previous_owner_id: idOf(prevOwner), new_owner_id: idOf(x.to),
        transferred_by_id: idOf(x.by), transferred_at: x.at, note: x.note }
      prevOwner = x.to
      return r
    }),
    service_version: null,
  }
}
function reviews(t) {
  const rows = t.reviews.map(v => {
    const boundary = t.submissions.filter(h => h[0] <= v.at).at(-1)
    return {
      review_id: v.id, task_id: t.id, verdict: v.verdict, review_text: v.text, model_used: 'agent',
      artifact_path: `${t.path}/.reviews/${PROJECTS[t.p].name}_${v.by}_${t.id}_R${v.rev}.md`,
      review_prompt: v.prompt ?? t.work.filter(w => w.rev === v.rev).at(-1)?.summary ?? t.rev[v.rev].desc,
      runner_pid: null, created_at: v.at, reviewer_id: idOf(v.by), reviewer_persona: v.by,
      reviewer_provider: actor(v.by).provider, reviewer_project: t.path, in_current_cycle: v.rev === t.cur.seq,
      cycle_boundary_at: boundary?.[0] ?? null,
      cycle_boundary_source: boundary ? (t.submissions.indexOf(boundary) ? 'task_resubmitted_for_review' : 'task_submitted_for_review') : null,
    }
  })
  if (t.status === 'reviewing' && t.exec && ['huginn', 'muninn'].includes(t.exec)) {
    const started = t.hist.findLast(h => h[1] === 'reviewing')
    const match = started?.[3]?.match(/\bReview\s+(\d+)\b/i)
    if (started && match && !rows.some(r => r.review_id === Number(match[1]))) {
      const boundary = t.submissions.filter(h => h[0] <= started[0]).at(-1)
      rows.push({
        review_id: Number(match[1]), task_id: t.id, verdict: null,
        review_text: `In progress (${started[0]}): ${started[3]}`, model_used: 'agent',
        artifact_path: null,
        review_prompt: t.work.filter(w => w.rev === t.cur.seq).at(-1)?.summary ?? t.cur.desc,
        runner_pid: null, created_at: started[0], reviewer_id: idOf(t.exec), reviewer_persona: t.exec,
        reviewer_provider: actor(t.exec).provider, reviewer_project: t.path, in_current_cycle: true,
        cycle_boundary_at: boundary?.[0] ?? null,
        cycle_boundary_source: boundary ? (t.submissions.indexOf(boundary) ? 'task_resubmitted_for_review' : 'task_submitted_for_review') : null,
      })
    }
  }
  return { ok: true, task_id: t.id, reviews: rows, service_version: null }
}
function statusHistory(t) {
  let prev = 'open'
  return {
    ok: true, task_id: t.id, current_status: t.status, lacks_recorded_authority: false,
    status_history: t.hist.map(h => {
      const r = { history_id: h.history_id, previous_status: prev, new_status: h[1], actor_id: idOf(h[2]),
        rationale: h[3] ?? null, revisit_trigger: h[5] ?? null, successor_task_id: h[4] ?? null, changed_at: h[0] }
      prev = h[1]
      return r
    }),
    service_version: null,
  }
}

// 5. Lists, views, attention and filter options, all computed from the rows.
const byActivity = (a, b) => (a.updated > b.updated ? -1 : a.updated < b.updated ? 1 : b.id - a.id)
function page(list) {
  const items = [...list].sort(byActivity).map(row)
  return {
    ok: true, items, page: 1, page_size: items.length > 50 ? 100 : 50, total: items.length, returned: items.length,
    complete: true, next_page: null, continuation: { page: 1, page_size: items.length > 50 ? 100 : 50 },
    view_version: VIEW_VERSION, service_version: null,
  }
}
const inProject = (k) => tasks.filter(t => t.p === k)
const presentStatuses = [...new Set([...tasks.map(t => t.status), 'documentation', 'open', 'resolved', 'retired', 'review', 'superseded'])]
  .sort()
const QUERY_TASK = 3141
function views(scope, key) {
  const path = key ? PROJECTS[key].path : PROJECTS[SEED_PROJECT].path
  const own = key ? inProject(key) : inProject(SEED_PROJECT)
  const v = { [`project_path=${path}`]: page(own) }
  for (const s of presentStatuses) {
    v[`status=${s}`] = page(scope.filter(t => t.status === s))
    v[`status=${s}&project_path=${path}`] = page(own.filter(t => t.status === s))
  }
  v[`query=#${QUERY_TASK}`] = page(scope.filter(t => t.id === QUERY_TASK))
  v[`query=${QUERY_TASK}`] = page(scope.filter(t => t.id === QUERY_TASK || String(t.id).includes(String(QUERY_TASK))))
  return v
}
function minutesLabel(ts) {
  const m = Math.round((toTime(NOW) - toTime(ts)) / 60000)
  if (m < 1) return 'Updated just now'
  if (m < 60) return `Updated ${m} minute${m === 1 ? '' : 's'} ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `Updated ${h} hour${h === 1 ? '' : 's'} ago`
  return 'Updated earlier'
}
function attention(list, path) {
  const n = (f) => list.filter(f).length
  const counts = {
    operator_action: n(t => t.needs_op), blocked_rework: n(t => t.status === 'rework'),
    in_review: n(t => ['review', 'reviewing'].includes(t.status)),
    in_progress: n(t => ['claimed', 'in_progress', 'documentation', 'sync'].includes(t.status)),
    resolved_recently: n(t => row(t).resolved_recently), open_unassigned: n(t => t.status === 'open'),
    deferred: n(t => t.status === 'deferred'), historical_unresolved: 0, active: n(t => !t.terminal),
  }
  counts.needs_attention = counts.blocked_rework + counts.operator_action
  const last = list.map(t => t.updated).sort().at(-1) ?? NOW
  return {
    ok: true, project_path: path, counts,
    presentation: {
      change_revision: list.reduce((s, t) => s + t.hist.length + t.rev.length + t.work.length + t.reviews.length, 0),
      change_kind: 'task_change', presentation_state: 'stable', relative_change_label: minutesLabel(last),
      operator_attention_state: counts.operator_action ? 'operator_action' : 'clear',
    },
    service_version: null,
  }
}
function filterOptions(list, path) {
  return {
    ok: true, project_path: path, statuses: STATUSES,
    owners: ['__unassigned__', ...[...new Set(list.map(t => idOf(t.owner)).filter(Boolean))].sort()],
    lanes: [...new Set(list.map(t => t.lane))].sort(),
    milestones: ['__unassigned__', ...[...new Set(list.map(t => t.milestone).filter(Boolean))].sort()],
    age_severities: ['aging', 'fresh', 'stale'],
    service_version: null,
  }
}
const detailEntry = (t) => ({
  ok: true, task: taskDetail(t, 'detail'), ledger_bundle: ledgerBundle(t, true, true),
  accountability: accountability(t), axon_operations: operations(t, 20, true),
  view_version: VIEW_VERSION, service_version: null,
})
const detailProjectEntry = (t) => ({
  ok: true, task: taskDetail(t, 'project'), view_version: VIEW_VERSION, service_version: null,
  ledger_bundle: ledgerBundle(t, true, true), accountability: accountability(t), axon_operations: operations(t, 20, true),
})
const slices = (t) => ({
  detail: { ok: true, task: taskDetail(t, 'slice'), view_version: VIEW_VERSION, service_version: null },
  ledger: ledgerBundle(t, true, true), accountability: accountability(t), operations: operations(t, 20, true),
  reviews: reviews(t), 'status-history': statusHistory(t),
})
const PROJECT_SEEDS = { myel: null, axon: 3112, office: 3126, threat: 3141 }
const projectSeed = (k) => byId.get(PROJECT_SEEDS[k]) ?? inProject(k).sort(byActivity)[0]
const byProject = (f) => Object.fromEntries(Object.keys(PROJECTS).map(k => [PROJECTS[k].path, f(inProject(k), k)]))

// 6. Assemble the file.
const seedPath = PROJECTS[SEED_PROJECT].path
const out = {
  capture: null,
  list: page(tasks),
  attention: attention(inProject(SEED_PROJECT), seedPath),
  lanes: { ok: true, lanes: [...new Set(tasks.map(t => t.lane))].sort(), service_version: null },
  filter_options: filterOptions(inProject(SEED_PROJECT), seedPath),
  detail: Object.fromEntries(tasks.map(t => [String(t.id), detailEntry(t)])),
  list_views: views(tasks, null),
  list_by_project: byProject(list => page(list)),
  attention_by_project: byProject((list, k) => attention(list, PROJECTS[k].path)),
  filter_options_by_project: byProject((list, k) => filterOptions(list, PROJECTS[k].path)),
  detail_by_project: byProject((list, k) => detailProjectEntry(projectSeed(k))),
  unserved: null,
  detail_slices: Object.fromEntries(tasks.map(t => [String(t.id), slices(t)])),
  list_views_by_project: byProject((list, k) => views(list, k)),
}

// 7. Capture metadata and unserved views, keyed by the demo project paths.
const enc = (s) => encodeURIComponent(s)
const leaves = (o) => {
  let served = 0, populated = 0
  const walk = (v) => {
    if (Array.isArray(v)) { if (v.length) walk(v[0]); return }
    if (v && typeof v === 'object') { for (const x of Object.values(v)) walk(x); return }
    served++; if (v != null) populated++
  }
  walk(o)
  return { served, populated }
}
const coverage = (candidates, request, sample) => {
  const { served, populated } = leaves(sample)
  return { candidates, candidates_failed: 0, kept_request: request, fields_served: served, fields_populated: populated,
    fields_null_in_every_candidate: served - populated }
}
const seedTask = byId.get(3141)
const q = (view, extra = '') => `/api/synapse/tasks?view=${view}${extra}&project_path=${enc(seedPath)}`
const messagesCapture = JSON.parse(readFileSync(MESSAGES, 'utf8')).capture
const unserved = { ok: true, project_path: seedPath }
const unservedError = JSON.stringify({ service_version: null, error: { code: 'ServiceUnavailable',
  message: 'Task matrix projection is not available on this service build; the page falls back to the list view.' } })
unserved.matrix = { request: q('matrix'), status: 503, error: unservedError }
for (const k of Object.keys(PROJECTS)) {
  unserved[`matrix_by_project.${PROJECTS[k].path}`] = { request: `/api/synapse/tasks?view=matrix&project_path=${enc(PROJECTS[k].path)}`, status: 503, error: unservedError }
}
const sliceKeys = ['detail', 'ledger', 'accountability', 'operations', 'reviews', 'status-history']
const detailCandidates = Object.values(out.detail)
out.capture = {
  stage: 'post_api', complete: false, service_version: null,
  service_version_basis: `${API}/api/synapse/projects?view=list service_version`,
  run: messagesCapture.run, api: API,
  seeds: { project_path: seedPath, task_id: String(seedTask.id), session_id: '18', agent_id: ACTORS.adv.id },
  agent_selection: messagesCapture.agent_selection,
  task_selection: `owner first, then revisions, work receipts, verdicts and history; ${detailCandidates.reduce((s, d) => s + leaves(d).populated, 0)} non-null scalar values across detail, ledger, accountability and operations for ${tasks.length} tasks`,
  reads: 0, reads_served: 0, projects_read: Object.keys(PROJECTS).length,
  field_coverage: {
    'tasks.list': coverage(4, q('list'), out.list.items[0]),
    'tasks.attention': coverage(4, q('attention'), out.attention),
    'tasks.lanes': coverage(1, '/api/synapse/tasks?view=lanes', out.lanes),
    'tasks.filter_options': coverage(4, q('filters'), out.filter_options),
    [`tasks.detail.${seedTask.id}`]: coverage(tasks.length, `/api/synapse/tasks?view=detail&task_id=${seedTask.id}&project_path=${enc(seedTask.path)}`, out.detail[seedTask.id]),
    [`tasks.detail_slices.${seedTask.id}`]: coverage(1, Object.fromEntries(sliceKeys.map(s => [s, `/api/synapse/tasks?view=${s}&task_id=${seedTask.id}&project_path=${enc(seedTask.path)}`])), out.detail_slices[seedTask.id]),
    'tasks.list_views': coverage(Object.keys(out.list_views).length, Object.fromEntries(Object.keys(out.list_views).map(k => {
      const [a, b] = k.split('=')
      return [k, a === 'query' ? q('list', `&q=${enc(b)}`) : a === 'project_path' ? q('list') : q('list', `&status=${b.split('&')[0]}`)]
    })), out.list_views[`project_path=${seedPath}`].items[0] ?? out.list.items[0]),
  },
  message_sender_kinds_by_project: messagesCapture.message_sender_kinds_by_project,
  coverage_gaps: [], responses_carrying_service_version: 0, truncated: {}, bounded_pages: {},
  unserved,
  read_failures: { no_answer: [], refused_session: [] },
  complete_files: ['tasks'], incomplete_files: {}, truncated_files: {}, slice_files: Object.keys(out.detail_slices).map(id => `detail_slices.${id}`),
}
out.capture.reads = Object.keys(out.capture.field_coverage).length * 4 + Object.keys(out.detail).length + Object.keys(out.detail_slices).length * 6 + 5
out.capture.reads_served = out.capture.reads - 5
out.unserved = unserved

writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')

// 8. Consistency checks. Each failure is listed; any failure makes the exit code 1.
const STORY_PROJECT = { axon: [3104, 3108, 3112, 3113], office: [3118, 3119, 3120, 3121, 3125, 3126, 3148, 3147, 3129],
  threat: [3140, 3141, 3149, 3143, 3144, 3145, 3146] }
const report = []
const check = (name, bad) => { report.push(`${bad.length ? 'FAIL' : 'ok  '} ${name}${bad.length ? ': ' + bad.slice(0, 12).join('; ') : ''}`); if (bad.length) problems.push(name) }

check('every task the messages name exists in its project', Object.entries(STORY_PROJECT).flatMap(([k, ids]) =>
  ids.filter(id => byId.get(id)?.p !== k).map(id => `#${id} ${byId.get(id) ? 'in ' + byId.get(id).p : 'missing'}`)))
check('story task status matches the last message about it', Object.entries(STORY).filter(([id, s]) => byId.get(+id)?.status !== s)
  .map(([id, s]) => `#${id} is ${byId.get(+id)?.status}, thread says ${s}`))

const allowed = new Set(Object.values(ACTORS).map(a => a.id))
const idFields = /(^|_)(owner_id|creator_id|author_id|actor_id|observed_agent_id|reviewer_id|stage_executor_id|transferred_by_id|new_owner_id|previous_owner_id|resolved_by_id|original_builder_id|current_owner_id|rework_advisor_id|rework_previous_owner_id|canonical_agent_id)$/
const badIds = new Set()
const scanIds = (v, k) => {
  if (Array.isArray(v)) { v.forEach(x => scanIds(x, k)); return }
  if (v && typeof v === 'object') { for (const [kk, x] of Object.entries(v)) scanIds(x, kk); return }
  if (typeof v === 'string' && (idFields.test(k) || /_executor_ids$/.test(k)) && !allowed.has(v)) badIds.add(`${k}=${v}`)
}
scanIds({ detail: out.detail, slices: out.detail_slices })
check('every owner, creator, executor and ledger agent is a seat, a reviewer, the system or the operator', [...badIds])

const outside = []
for (const t of tasks) {
  const end = t.completed ?? NOW
  const stamps = [['claimed', t.claimed], ...t.rev.map(r => [`R${r.seq}`, r.at]), ...t.work.map(w => [`W${w.seq}`, w.at]),
    ...t.reviews.map(v => [`review ${v.id}`, v.at]), ...t.xfer.map(x => [`transfer`, x.at]), ...t.hist.map(h => [`history ${h[1]}`, h[0]]),
    ...t.ops.map(o => [`op ${o.id}`, o.created_at])]
  for (const [what, at] of stamps) if (at && (at < t.created || at > end)) outside.push(`#${t.id} ${what} ${at} outside ${t.created}..${end}`)
}
check('every ledger timestamp sits inside its task created_at..completed_at', outside)

check('status history ends on the task status', tasks.filter(t => t.hist.length && t.hist.at(-1)[1] !== t.status)
  .map(t => `#${t.id} history ends ${t.hist.at(-1)[1]}, status ${t.status}`))
check('terminal tasks carry completed_at, open work does not', tasks.filter(t => (t.status === 'resolved') !== !!t.completed && !['retired', 'superseded'].includes(t.status))
  .map(t => `#${t.id} ${t.status} completed_at=${t.completed}`))

const lists = []
const collect = (v, p) => {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    if (Array.isArray(v.items) && 'total' in v) lists.push([p, v])
    for (const [k, x] of Object.entries(v)) collect(x, `${p}.${k}`)
  }
}
collect(out, '$')
check(`every list's rows equal its total and returned (${lists.length} lists)`, lists.filter(([, v]) => v.items.length !== v.total || v.returned !== v.total).map(([p]) => p))
const history = tasks.filter(t => !STORY[t.id])
check('task ids rise with created_at across the whole demo', tasks.slice(1).filter((t, i) => t.created < tasks[i].created).map(t => `#${t.id} ${t.created} before #${tasks[tasks.indexOf(t) - 1].id}`))
check('history tasks sit below the story ids', history.filter(t => t.id >= 3104).map(t => `#${t.id}`))
check('60 to 100 tasks in all', tasks.length >= 60 && tasks.length <= 100 ? [] : [`${tasks.length} tasks`])

// 9. Report.
const counts = {}
for (const t of tasks) { counts[t.p] ??= {}; counts[t.p][t.status] = (counts[t.p][t.status] ?? 0) + 1 }
console.log(`wrote ${OUT}: ${tasks.length} tasks from ${files.length} batches (${Object.keys(STORY).length} story, ${history.length} history)`)
for (const [k, c] of Object.entries(counts)) console.log(`  ${PROJECTS[k].name.padEnd(16)} ${Object.values(c).reduce((a, b) => a + b, 0).toString().padStart(3)}  ${Object.entries(c).sort().map(([s, n]) => `${s}=${n}`).join(' ')}`)
console.log('\nconsistency checks:')
report.forEach(l => console.log('  ' + l))
if (problems.length) process.exit(1)
