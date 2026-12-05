// Print every normalized object path in the template with its key set and one sample per leaf.
// Task ids, view names and project keys are folded to * so one line describes each kind of object.
// Usage: node survey-template.mjs <template.json> <out.txt>
import fs from 'node:fs'
const t = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const FOLD = new Set(['detail', 'detail_slices', 'list_views', 'list_by_project', 'attention_by_project',
  'filter_options_by_project', 'detail_by_project', 'list_views_by_project', 'unserved', 'field_coverage',
  'message_sender_kinds_by_project'])
const keys = new Map(), samples = new Map()
function walk(v, path, parentKey) {
  if (Array.isArray(v)) { v.forEach(x => walk(x, path + '[]', null)); return }
  if (v && typeof v === 'object') {
    const fold = FOLD.has(parentKey) || /\*$/.test(path) && parentKey === '*'
    const set = keys.get(path) ?? new Set(); keys.set(path, set)
    for (const [k, x] of Object.entries(v)) {
      const kk = FOLD.has(parentKey) ? '*' : k
      set.add(kk)
      walk(x, `${path}.${kk}`, FOLD.has(parentKey) ? (parentKey === 'list_views_by_project' ? 'list_views' : '*') : k)
    }
    return
  }
  if (!samples.has(path) || (samples.get(path) == null && v != null)) samples.set(path, v)
}
for (const [k, v] of Object.entries(t)) if (!['capture', 'unserved'].includes(k)) walk(v, `$.${k}`, k)
const out = []
for (const [p, s] of keys) out.push(`${p}: {${[...s].join(',')}}`)
out.push('\n# leaf samples')
for (const [p, v] of samples) if (/^\$\.detail_slices/.test(p)) out.push(`${p} = ${JSON.stringify(typeof v === 'string' ? v.slice(0, 70) : v)}`)
fs.writeFileSync(process.argv[3], out.join('\n'))
console.log(`paths ${keys.size}, leaves ${samples.size}`)
