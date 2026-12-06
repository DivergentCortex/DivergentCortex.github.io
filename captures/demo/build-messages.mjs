// Assemble captures/demo/messages.json from the conversation batches in captures/demo/rows/*.json.
// Rows carry only what a writer decides (who, when, where, which task, which message it answers,
// kind, topic, body, extra recipients). Every other field is derived here, so ids, reply links,
// recipient and read state, counts, copy projections, topics and per-project maps always agree.
// Usage: node captures/demo/build-messages.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROWS_DIR = join(HERE, 'rows')
const OUT = join(HERE, 'messages.json')
const WORKING = join(HERE, '..', 'templates', 'messages.working.json')

const NOW = '2026-12-03 07:15:00'
const FIRST_ID = 41000

const PROJECTS = {
  myel: { name: 'myelindrite', path: '/srv/fleet/cortex-plugins/myelindrite' },
  axon: { name: 'axon', path: '/srv/fleet/cortex-mcp/axon' },
  office: { name: 'office-2026', path: '/srv/fleet/it-ops/office-2026' },
  threat: { name: 'threat-analysis', path: '/srv/fleet/it-ops/threat-analysis' },
}

const onlineSeats = new Set(Object.values(JSON.parse(readFileSync(join(HERE, 'online-seats.json'), 'utf8'))).flat())

// Seats, reviewers, the system and the operator. online = state at NOW.
const ACTORS = {
  adv: { id: 'myelindrite-synapse-advisor-i1-claude', role: 'advisor', persona: 'synapse-advisor', provider: 'anthropic/claude', client: 'claude', project: 'myel', session: 12 },
  max: { id: 'axon-axon-maestro-i1-claude', role: 'platform', persona: 'axon-maestro', provider: 'anthropic/claude', client: 'claude', project: 'axon', session: 14 },
  dev: { id: 'axon-mcp-developer-i1-codex', role: 'platform', persona: 'mcp-developer', provider: 'openai/codex', client: 'codex', project: 'axon', session: 15 },
  sccm: { id: 'office-2026-sccm-engineer-i1-codex', role: 'infrastructure', persona: 'sccm-engineer', provider: 'openai/codex', client: 'codex', project: 'office', session: 16 },
  ps7: { id: 'office-2026-powershell-7-expert-i1-gemini', role: 'infrastructure', persona: 'powershell-7-expert', provider: 'google/gemini', client: 'gemini', project: 'office', session: 17 },
  sec: { id: 'threat-analysis-security-engineer-i1-gemini', role: 'security', persona: 'security-engineer', provider: 'google/gemini', client: 'gemini', project: 'threat', session: 18 },
  api: { id: 'threat-analysis-api-engineer-i1-grok', role: 'integration', persona: 'api-engineer', provider: 'grok', client: 'grok', project: 'threat' },
  op: { id: 'synapse-operator', role: 'operator', persona: null, provider: null, client: 'unknown', display: 'Operator', session: 12 },
  sys: { id: 'synapse-system', role: 'system', persona: null, provider: null, client: 'unknown', display: 'Synapse System', session: 12 },
  huginn: { id: 'huginn', role: 'reviewer', persona: null, provider: 'grok', client: 'grok', display: 'Huginn' },
  muninn: { id: 'muninn', role: 'reviewer', persona: null, provider: 'grok', client: 'grok', display: 'Muninn' },
}
const SEATS = Object.keys(ACTORS).filter(key => ACTORS[key].project != null)
for (const key of SEATS) ACTORS[key].online = onlineSeats.has(ACTORS[key].id)

const fail = (msg) => { console.error(`build-messages: ${msg}`); process.exit(1) }
const toTime = (s) => Date.parse(s.replace(' ', 'T') + 'Z')
const fmt = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ')
const shift = (s, sec) => fmt(toTime(s) + sec * 1000)

// 1. Read and order the batches.
const files = readdirSync(ROWS_DIR).filter(f => f.endsWith('.json')).sort()
if (!files.length) fail(`no batches in ${ROWS_DIR}`)
let raw = []
for (const f of files) {
  let batch
  try { batch = JSON.parse(readFileSync(join(ROWS_DIR, f), 'utf8')) } catch (e) { fail(`${f}: ${e.message}`) }
  batch.forEach((r, i) => raw.push({ ...r, _file: f, _pos: raw.length + i }))
}
raw.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a._pos - b._pos))

// 2. Validate and assign ids.
const byKey = new Map()
let nextId = FIRST_ID
for (const r of raw) {
  const where = `${r._file} row ${r.k}`
  if (!r.k || byKey.has(r.k)) fail(`${where}: missing or duplicate key`)
  if (!ACTORS[r.from]) fail(`${where}: unknown sender ${r.from}`)
  if (!PROJECTS[r.p]) fail(`${where}: unknown project ${r.p}`)
  if (!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(r.at || '') || r.at > NOW) fail(`${where}: bad time ${r.at}`)
  if (!r.body || !r.topic) fail(`${where}: body and topic are required`)
  if (r.from === 'op' && (r.to || ['adv']).some(t => t !== 'adv')) fail(`${where}: operator posts go only to the advisor`)
  const hash = createHash('sha1').update(r.k).digest()[0]
  r.id = nextId
  nextId += 1 + (hash % 3)
  byKey.set(r.k, r)
}
for (const r of raw) {
  if (r.ref == null) continue
  const target = byKey.get(r.ref)
  if (!target) fail(`${r._file} row ${r.k}: reply to unknown key ${r.ref}`)
  if (target.at > r.at) fail(`${r._file} row ${r.k}: replies to a later message ${r.ref}`)
  r.refRow = target
}
const opPosts = raw.filter(r => r.from === 'op')
const quietStart = opPosts.length ? opPosts.at(-1).at : null
for (const r of opPosts) if (r.at > '2026-12-02 18:00:00') fail(`operator post ${r.k} after the evening directives`)

// 3. Recipients and read state. A seat has read a message once it posts after it.
const postsBy = new Map(SEATS.map(s => [s, raw.filter(r => r.from === s).map(r => r.at)]))
function readTime(seat, at) {
  const next = postsBy.get(seat).find(t => t > at)
  if (!next) return null
  const lag = Math.min(40, Math.max(3, (toTime(next) - toTime(at)) / 2000))
  return shift(at, Math.round(lag))
}
for (const r of raw) {
  const to = new Set(r.to ?? [])
  if (r.from === 'op') to.add('adv')
  const refFrom = r.refRow?.from
  if (refFrom && SEATS.includes(refFrom) && refFrom !== r.from) to.add(refFrom)
  if (r.from === 'sys' && r.cause && SEATS.includes(r.cause)) to.delete(r.cause)
  to.delete(r.from)
  r.recipients = [...to].map(seat => {
    if (!SEATS.includes(seat)) fail(`row ${r.k}: recipient ${seat} is not a seat`)
    const a = ACTORS[seat]
    return { seat, read_at: readTime(seat, r.at), agent_id: a.id, recipient_project_path: PROJECTS[a.project].path }
  })
}

// 4. Expand to full template rows.
const presentation = (a) => ({
  role: a.role, model: 'unavailable', provider: a.provider ?? 'unknown', specialty: a.persona ?? 'unknown',
  display_name: a.display ?? a.id, runtime_client: a.client, canonical_agent_id: a.id,
})
const recap = raw.find(row => row.k === 'f11')
const unsentFrom = shift(NOW, -15 * 60)
const rows = raw.map(r => {
  const a = ACTORS[r.from]
  const cause = r.cause ? ACTORS[r.cause] : null
  const proj = PROJECTS[r.p]
  const isOp = r.from === 'op'
  const kind = r.kind ?? (isOp ? 'steering' : r.from === 'adv' ? 'info' : r.from === 'sys' ? 'announcement' : 'status')
  const status = r.status ?? (isOp ? 'resolved' : kind === 'status' || kind === 'decision' || kind === 'announcement' ? 'info' : 'open')
  const sent = r.at < unsentFrom
  const read = r.recipients.filter(x => x.read_at)
  const pending = r.recipients.filter(x => !x.read_at)
  const att = (r.att ?? []).map(x => ({
    mime: x.mime, name: x.name, bytes: x.bytes,
    sha256: createHash('sha256').update(`${r.k}:${x.name}`).digest('hex'), caption: x.caption ?? null,
  }))
  return {
    body: r.body,
    kind,
    topic: r.topic,
    hidden: false,
    status,
    is_sent: sent,
    priority: r.pri ?? (isOp ? 10 : r === recap ? 5 : 0),
    edited_at: r.edited ?? null,
    sender_id: a.id,
    claimed_by: isOp ? ACTORS.adv.id : null,
    created_at: r.at,
    message_id: r.id,
    session_id: r.session ?? (cause?.session ?? a.session),
    attachments: att,
    ref_task_id: r.task ?? null,
    sender_role: a.role,
    claim_status: null,
    project_name: proj.name,
    project_path: proj.path,
    copy_eligible: !sent,
    project_names: [proj.name],
    unread_agents: pending.map(x => x.agent_id),
    audience_scope: isOp ? 'project' : r.recipients.length ? 'direct' : kind === 'announcement' ? 'project' : 'none',
    caused_by_role: cause?.role ?? null,
    receipts_known: true,
    ref_message_id: r.refRow?.id ?? null,
    sender_persona: a.persona,
    snapshotted_at: r.at,
    advisor_sent_at: sent ? shift(unsentFrom, 0) : null,
    deliberation_id: null,
    operator_unread: !isOp && (quietStart == null || r.at > quietStart),
    read_recipients: read.map(({ read_at, agent_id, recipient_project_path }) => ({ read_at, agent_id, recipient_project_path })),
    attachment_count: att.length,
    caused_by_persona: cause?.persona ?? null,
    caused_by_agent_id: cause?.id ?? null,
    pending_recipients: pending.map(({ agent_id, recipient_project_path }) => ({ read_at: null, agent_id, recipient_project_path })),
    project_name_state: 'registered',
    response_requested: r.q || isOp || r === recap ? 1 : 0,
    unread_agent_count: pending.length,
    sender_display_name: a.display ?? a.id,
    read_recipient_count: read.length,
    sender_model_provider: a.provider,
    caused_by_display_name: cause ? (cause.display ?? cause.id) : null,
    pending_recipient_count: pending.length,
    caused_by_model_provider: cause?.provider ?? null,
    targeted_recipient_count: r.recipients.length,
    receipt_origin_message_id: r.id,
    sender_presentation: presentation(a),
    caused_by_presentation: cause ? presentation(cause) : null,
  }
}).reverse() // newest first, as the API serves it

// 5. Envelopes.
function copyProjection(items) {
  const ids = (f) => items.filter(f).map(m => m.message_id)
  const unread = ids(m => m.operator_unread)
  const unsent = ids(m => !m.is_sent)
  return {
    sent_count: items.length - unsent.length,
    loaded_count: items.length,
    staged_count: 0,
    unread_count: unread.length,
    unsent_count: unsent.length,
    sent_message_ids: ids(m => m.is_sent),
    unresolved_count: items.filter(m => m.status === 'open' && m.response_requested === 1).length,
    staged_message_ids: [],
    unread_count_label: String(unread.length),
    unread_message_ids: unread,
    unsent_message_ids: unsent,
    orphaned_unsent_count: 0,
    has_unreachable_history: false,
    unread_backlog_truncated: false,
    orphaned_unsent_message_ids: [],
  }
}
const page = (items) => ({
  ok: true, page: 1, items, total: items.length, complete: true, returned: items.length,
  available: items.length, next_page: null, page_size: Math.max(50, items.length),
  copy_projection: copyProjection(items), service_version: null,
})
const transcript = (items) => ({
  ok: true,
  items: items.map(({ message_id, project_path, sender_id, kind, topic, body, created_at }) => ({ message_id, project_path, sender_id, kind, topic, body, created_at })),
  count: items.length,
})
function topics(items, path) {
  const seen = new Map()
  for (const m of items) if (!seen.has(m.topic)) seen.set(m.topic, { project_path: path, topic: m.topic, last_used_at: m.created_at })
  const list = [...seen.values()]
  const opRow = items.find(m => m.sender_id === ACTORS.op.id) ?? items.find(m => m.sender_id === ACTORS.adv.id) ?? items[0]
  const operator_topic = opRow ? { project_path: path, topic: opRow.topic, last_used_at: seen.get(opRow.topic).last_used_at } : null
  return { ok: true, topics: list, operator_topic, returned: list.length, available: list.length, complete: true, continuation: { limit: list.length }, service_version: null }
}
function readState(items, key) {
  const path = PROJECTS[key].path
  const latest = items[0]?.message_id ?? 0
  const seats = key === 'myel' ? SEATS : ['adv', ...SEATS.filter(s => ACTORS[s].project === key)]
  const agents = seats.map(s => {
    const a = ACTORS[s]
    const own = raw.filter(r => r.from === s)
    const lastOwn = own.at(-1)?.at ?? null
    const cursorAt = a.online ? NOW : lastOwn
    const readRows = items.filter(m => cursorAt && m.created_at <= cursorAt)
    const lastRead = readRows[0]?.message_id ?? 0
    return {
      agent_id: a.id,
      display_name: a.id,
      status: a.online ? 'online' : 'offline',
      last_seen_at: a.online ? shift(NOW, -(5 + SEATS.indexOf(s) * 4)) : lastOwn ? shift(lastOwn, 50) : null,
      last_read_message_id: lastRead,
      read_at: readRows[0] ? (a.online ? NOW : readRows[0].created_at) : null,
      unread_count: items.filter(m => m.message_id > lastRead).length,
    }
  })
  const lastOp = items.find(m => m.sender_id === ACTORS.op.id)
  return {
    agents: { ok: true, project_path: path, latest_message_id: latest, agents, service_version: null },
    operator: {
      ok: true, project_path: path, latest_message_id: latest,
      last_read_message_id: lastOp?.message_id ?? 0,
      read_at: lastOp?.created_at ?? null,
      unread_count: items.filter(m => m.operator_unread).length,
      has_hidden_unread: false, service_version: null,
    },
  }
}

const inProject = (key) => rows.filter(m => m.project_path === PROJECTS[key].path)
const steering = (items) => items.filter(m => m.kind === 'steering')
const decisions = (items) => items.filter(m => m.kind === 'decision')
const operatorPosts = (items) => items.filter(m => m.sender_id === ACTORS.op.id)
const byProject = (f) => Object.fromEntries(Object.keys(PROJECTS).map(k => [PROJECTS[k].path, f(inProject(k), k)]))

// 6. Capture metadata keeps the working example's shape, with counts taken from the rows.
const capture = JSON.parse(readFileSync(WORKING, 'utf8')).capture
capture.message_sender_kinds_by_project = byProject(items => ({
  messages: items.length,
  operator: items.filter(m => m.sender_role === 'operator').length,
  agent: items.filter(m => !['operator', 'system'].includes(m.sender_role)).length,
  system: items.filter(m => m.sender_role === 'system').length,
}))
capture.seeds.task_id = String(recap.task ?? capture.seeds.task_id)

const myel = inProject('myel')
const out = {
  capture,
  messages: page(myel),
  transcript: transcript(myel),
  topics: topics(myel, PROJECTS.myel.path),
  read_state: readState(myel, 'myel'),
  messages_all: page(rows),
  messages_by_project: byProject(items => page(items)),
  transcript_by_project: byProject(items => transcript(items)),
  topics_by_project: byProject((items, k) => topics(items, PROJECTS[k].path)),
  read_state_by_project: byProject((items, k) => readState(items, k)),
  agent_steering_by_project: byProject(items => page(steering(items))),
  agent_decisions_by_project: byProject(items => page(decisions(items))),
  operator_posts_by_project: byProject(items => page(operatorPosts(items))),
  agent_steering: page(steering(rows)),
  agent_decisions: page(decisions(rows)),
  operator_posts: page(operatorPosts(rows)),
  unserved: capture.unserved,
}
delete capture.unserved
capture.unserved = out.unserved

writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n')
const replies = rows.filter(m => m.ref_message_id != null).length
console.log(`wrote ${OUT}: ${rows.length} messages from ${files.length} batches, ${replies} replies, ${raw[0].at} .. ${raw.at(-1).at}`)
