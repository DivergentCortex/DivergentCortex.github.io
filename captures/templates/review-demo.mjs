// Review a generated demo messages file against the template it was built from.
// Usage: review-demo.mjs <template.json> <candidate.json>
import { readFileSync, statSync } from 'node:fs'

const [tplPath, candPath] = process.argv.slice(2)
let cand
const raw = readFileSync(candPath, 'utf8')
console.log(`candidate size ${(statSync(candPath).size / 1e6).toFixed(2)}MB`)
try { cand = JSON.parse(raw) } catch (e) { console.log('INVALID JSON:', e.message); process.exit(1) }
const tpl = JSON.parse(readFileSync(tplPath, 'utf8'))

const typeOf = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v
// Shape: path -> set of types; object paths -> key set. *_by_project keys are normalized to <project>.
function shape(v, path, out) {
  const t = typeOf(v)
  ;(out.types[path] ??= new Set()).add(t)
  if (t === 'array') v.forEach(x => shape(x, `${path}[]`, out))
  else if (t === 'object') {
    const norm = path.endsWith('_by_project')
    for (const [k, x] of Object.entries(v)) {
      const kp = `${path}.${norm ? '<project>' : k}`
      if (!norm) (out.keys[path] ??= new Set()).add(k)
      shape(x, kp, out)
    }
  }
  return out
}
const a = shape(tpl, '$', { types: {}, keys: {} })
const b = shape(cand, '$', { types: {}, keys: {} })
const issues = []
for (const [p, ks] of Object.entries(a.keys)) {
  if (!b.keys[p]) { if (b.types[p]) issues.push(`object at ${p} has no keys in candidate`); else issues.push(`MISSING path ${p}`); continue }
  const missing = [...ks].filter(k => !b.keys[p].has(k))
  const extra = [...b.keys[p]].filter(k => !ks.has(k))
  if (missing.length) issues.push(`${p}: missing keys ${missing.join(', ')}`)
  if (extra.length) issues.push(`${p}: extra keys ${extra.join(', ')}`)
}
for (const [p, ts] of Object.entries(a.types)) {
  const bt = b.types[p]
  if (!bt) continue
  const realT = [...ts].filter(t => t !== 'null'), candT = [...bt].filter(t => t !== 'null')
  const bad = candT.filter(t => realT.length && !realT.includes(t))
  if (bad.length) issues.push(`${p}: type ${bad.join('/')} where template has ${realT.join('/')}`)
}
const meta = issues.filter(i => /\$\.(capture|unserved)\b|missing keys unserved/.test(i))
const data = issues.filter(i => !meta.includes(i))
console.log(`\n## shape: ${data.length} differences in the data, ${meta.length} in capture/unserved metadata`)
data.slice(0, 60).forEach(i => console.log('  ' + i))
if (data.length > 60) console.log(`  ... ${data.length - 60} more`)

// Row counts per list, template vs candidate.
console.log('\n## list sizes (template -> candidate)')
for (const k of Object.keys(tpl)) {
  const tv = tpl[k], cv = cand[k]
  const len = v => Array.isArray(v?.items) ? v.items.length : Array.isArray(v?.topics) ? v.topics.length : null
  if (len(tv) != null) console.log(`  ${k}: ${len(tv)} -> ${len(cv) ?? 'none'}${cv?.total != null ? ` (total field ${cv.total})` : ''}`)
  if (k.endsWith('_by_project')) console.log(`  ${k}: keys ${Object.keys(cand[k] ?? {}).join(' | ')}`)
}

// Messages: senders, kinds, replies, time span, projects.
const msgs = cand.messages_all?.items ?? cand.messages?.items ?? []
const tally = (f) => { const m = new Map(); for (const r of msgs) { const v = f(r); m.set(v, (m.get(v) ?? 0) + 1) } return [...m].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k}=${n}`).join('  ') }
console.log(`\n## messages_all: ${msgs.length} rows`)
console.log('senders:', tally(r => r.sender_id))
console.log('kinds:', tally(r => r.kind))
console.log('projects:', tally(r => r.project_name))
const replies = msgs.filter(r => r.ref_message_id != null).length
console.log(`replies (ref_message_id set): ${replies} of ${msgs.length}`)
const times = msgs.map(r => r.created_at).filter(Boolean).sort()
console.log(`created_at span: ${times[0]} .. ${times.at(-1)}`)
const ids = new Set(msgs.map(r => r.message_id))
const dangling = msgs.filter(r => r.ref_message_id != null && !ids.has(r.ref_message_id)).length
console.log(`replies pointing at a message not in the list: ${dangling}`)
const bodyLens = msgs.map(r => (r.body ?? '').length)
console.log(`body length: avg ${Math.round(bodyLens.reduce((x, y) => x + y, 0) / (bodyLens.length || 1))}, max ${Math.max(0, ...bodyLens)}`)
const tplMsgs = tpl.messages_all?.items ?? []
console.log(`template body avg ${Math.round(tplMsgs.map(r => (r.body ?? '').length).reduce((x, y) => x + y, 0) / (tplMsgs.length || 1))}`)

// Real-name leak scan over the whole candidate text.
const leaks = /career|vulture|corvex|sccmscripts|sccmtoolkit|curts|symantic|stealth|leggett|curtis|savage|kizer|palimpsest|cortex-toolbox|cortex-pg|liber|caledon|visage|github-demo|local-commit|dowser|reckoner|hermes|crowdstrike|falcon/gi
const hits = new Map()
for (const m of raw.matchAll(leaks)) hits.set(m[0].toLowerCase(), (hits.get(m[0].toLowerCase()) ?? 0) + 1)
console.log('\n## real-name hits:', hits.size ? [...hits].map(([k, n]) => `${k}=${n}`).join('  ') : 'none')

// Story checkpoints.
const text = raw.toLowerCase()
const checks = { 'WS-FIN-014': 'ws-fin-014', 'WS-FIN-021': 'ws-fin-021', 'WS-HR-007': 'ws-hr-007', '3010': '3010', 'macro': 'macro', 'handoff': 'handoff', 'REWORK': 'rework', 'lock': 'lock', 'queue': 'queue', 'merged/duplicate': 'duplicate', 'pilot': 'pilot', '31 of 48': '31 of 48', 'mail search/purge': 'purge' }
console.log('\n## story checkpoints:', Object.entries(checks).map(([k, s]) => `${k}:${text.includes(s) ? 'yes' : 'NO'}`).join('  '))
