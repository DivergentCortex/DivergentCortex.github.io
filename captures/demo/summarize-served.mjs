// Summarize a served route file ({route, capture, views}): per view, the query, the response's top-level
// keys with type and size, and the projects its captures cover. Read-only.
// Usage: node summarize-served.mjs <served.json> [view]
import { readFileSync } from 'node:fs'
const doc = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const only = process.argv[3]
const desc = (v) => Array.isArray(v) ? `array[${v.length}]${v.length && typeof v[0] === 'object' && v[0] ? ' of {' + Object.keys(v[0]).slice(0, 12).join(',') + (Object.keys(v[0]).length > 12 ? ',...' : '') + '}' : ''}`
  : v && typeof v === 'object' ? `object{${Object.keys(v).length}: ${Object.keys(v).slice(0, 10).join(',')}${Object.keys(v).length > 10 ? ',...' : ''}}`
  : typeof v === 'string' ? `"${v.slice(0, 50)}"` : String(v)
console.log('top keys:', Object.keys(doc).join(','), '| route:', doc.route, '| capture:', JSON.stringify(doc.capture))
if (doc.not_captured) console.log('not_captured:', Object.keys(doc.not_captured).join(', '))
for (const [name, v] of Object.entries(doc.views)) {
  if (only && name !== only) continue
  console.log(`\n== ${name}  query=${JSON.stringify(v.query)}  extra keys: ${Object.keys(v).filter(k => !['query', 'response', 'captures'].includes(k)).join(',') || '-'}`)
  const r = v.response
  if (r && typeof r === 'object' && !Array.isArray(r)) for (const [k, x] of Object.entries(r)) console.log(`   ${k}: ${desc(x)}`)
  else console.log('   response:', desc(r))
  if (v.captures) console.log(`   captures[${v.captures.length}]: ${v.captures.map(c => c.project_path).join(' | ')}`)
  for (const [k, x] of Object.entries(v)) if (!['query', 'response', 'captures'].includes(k)) console.log(`   ${k}: ${desc(x)}${x?.query ? ' query=' + JSON.stringify(x.query) : ''}`)
}
