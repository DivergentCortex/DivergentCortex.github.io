// Structural comparison of a demo tasks file with its template, with data-keyed maps folded.
// review-demo.mjs treats task ids (detail, detail_slices) and view names (list_views) as literal keys,
// so any demo with its own task ids differs there by design. This check folds those keys to * and
// unions the shapes under them, so only real structural differences (missing or extra fields, type
// changes) are reported. Usage: node shape-check-normalized.mjs <template.json> <candidate.json>
import { readFileSync } from 'node:fs'

const [tplPath, candPath] = process.argv.slice(2)
const tpl = JSON.parse(readFileSync(tplPath, 'utf8'))
const cand = JSON.parse(readFileSync(candPath, 'utf8'))
const FOLD = /(^|\.)(detail|detail_slices|list_views|unserved|field_coverage|[a-z_]+_by_project|detail_slices\.\*\.detail|list_views_by_project\.\*)$/
const typeOf = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v
function shape(v, path, out) {
  ;(out.types[path] ??= new Set()).add(typeOf(v))
  if (Array.isArray(v)) v.forEach(x => shape(x, `${path}[]`, out))
  else if (v && typeof v === 'object') {
    const fold = FOLD.test(path)
    for (const [k, x] of Object.entries(v)) {
      const kk = fold ? '*' : k
      ;(out.keys[path] ??= new Set()).add(kk)
      shape(x, `${path}.${kk}`, out)
    }
  }
  return out
}
const a = shape(tpl, '$', { types: {}, keys: {} })
const b = shape(cand, '$', { types: {}, keys: {} })
const issues = []
for (const [p, ks] of Object.entries(a.keys)) {
  if (!b.keys[p]) { issues.push(`${b.types[p] ? 'empty object' : 'MISSING path'} ${p}`); continue }
  const miss = [...ks].filter(k => !b.keys[p].has(k)), extra = [...b.keys[p]].filter(k => !ks.has(k))
  if (miss.length) issues.push(`${p}: missing keys ${miss.join(', ')}`)
  if (extra.length) issues.push(`${p}: extra keys ${extra.join(', ')}`)
}
for (const p of Object.keys(b.keys)) if (!a.keys[p] && !a.types[p]) issues.push(`EXTRA path ${p}`)
for (const [p, ts] of Object.entries(a.types)) {
  const bt = b.types[p]; if (!bt) continue
  const real = [...ts].filter(t => t !== 'null'), got = [...bt].filter(t => t !== 'null')
  const bad = got.filter(t => real.length && !real.includes(t))
  if (bad.length) issues.push(`${p}: type ${bad.join('/')} where template has ${real.join('/')}`)
}
const meta = issues.filter(i => /\$\.(capture|unserved)\b/.test(i))
const data = issues.filter(i => !meta.includes(i))
console.log(`normalized shape: ${data.length} differences in the data, ${meta.length} in capture/unserved metadata`)
data.forEach(i => console.log('  ' + i))
meta.slice(0, 40).forEach(i => console.log('  [meta] ' + i))
process.exit(data.length ? 1 : 0)
