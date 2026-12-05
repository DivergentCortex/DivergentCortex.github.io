// Print every message row that names or references a task, oldest first, for writing task ledgers.
// Usage: node extract-task-mentions.mjs <out.txt>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const dir = join(HERE, 'rows')
const rows = []
for (const f of readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
  for (const r of JSON.parse(readFileSync(join(dir, f), 'utf8'))) rows.push({ ...r, _f: f })
}
rows.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
const lines = []
const byTask = new Map()
for (const r of rows) {
  const named = [...new Set([...(r.body || '').matchAll(/#(\d{4})/g)].map(m => m[1]))]
  if (r.task) named.unshift(String(r.task))
  const ids = [...new Set(named)]
  if (!ids.length) continue
  for (const id of ids) byTask.set(id, (byTask.get(id) || 0) + 1)
  lines.push(`[${r.at}] ${r.k} ${r.from}${r.to ? '->' + r.to.join(',') : ''} p=${r.p} task=${r.task ?? '-'} ref=${r.ref ?? '-'} kind=${r.kind ?? '-'} topic=${r.topic}\n  ${r.body}\n`)
}
lines.unshift(`rows ${rows.length}, task-bearing ${lines.length}\nper task: ${[...byTask].sort().map(([k, n]) => k + '=' + n).join(' ')}\n`)
writeFileSync(process.argv[2], lines.join('\n'))
console.log(lines[0])
