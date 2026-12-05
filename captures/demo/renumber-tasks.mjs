// Renumber demo task ids so they rise with creation time across the whole demo.
// Rewrites the thread rows, the task batches and build-tasks.mjs in one pass, matching each old id only
// as a whole number (not inside a hex hash or a longer number), and prints every changed line.
// Usage: node renumber-tasks.mjs [--write]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const MAP = { 3128: 3147, 3127: 3148, 3142: 3149 }
const write = process.argv.includes('--write')
const files = [
  ...readdirSync(join(HERE, 'rows')).filter(f => f.endsWith('.json')).map(f => join(HERE, 'rows', f)),
  ...readdirSync(join(HERE, 'tasks')).filter(f => f.endsWith('.json')).map(f => join(HERE, 'tasks', f)),
  join(HERE, 'build-tasks.mjs'),
]
for (const n of Object.values(MAP)) {
  for (const f of files) if (new RegExp(`(?<![0-9a-fA-F])${n}(?![0-9a-fA-F])`).test(readFileSync(f, 'utf8'))) {
    console.error(`target id ${n} already used in ${f}`); process.exit(1)
  }
}
const re = new RegExp(`(?<![0-9a-fA-F])(${Object.keys(MAP).join('|')})(?![0-9a-fA-F])`, 'g')
let total = 0
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  let n = 0
  const out = src.replace(re, (m) => { n++; return String(MAP[m]) })
  if (!n) continue
  total += n
  console.log(`${f.slice(HERE.length + 1)}: ${n}`)
  src.split('\n').forEach((line, i) => {
    if (re.test(line)) for (const m of line.matchAll(re)) {
      const at = m.index
      console.log(`  L${i + 1}: ...${line.slice(Math.max(0, at - 40), at + 44).replace(/\s+/g, ' ')}...`)
    }
    re.lastIndex = 0
  })
  if (write) writeFileSync(f, out)
}
console.log(`${total} replacements${write ? ' written' : ' (dry run)'}`)
