// Print a flat capture file's top-level keys, each with type and size, and one level below. Read-only.
// Usage: node summarize-flat.mjs <file.json>
import { readFileSync } from 'node:fs'
const doc = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const desc = (v) => Array.isArray(v) ? `array[${v.length}]` : v && typeof v === 'object'
  ? `object{${Object.keys(v).length}: ${Object.keys(v).slice(0, 8).join(',')}${Object.keys(v).length > 8 ? ',...' : ''}}`
  : JSON.stringify(v)?.slice(0, 60)
for (const [k, v] of Object.entries(doc)) {
  console.log(`${k}: ${desc(v)}`)
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const first = Object.entries(v).slice(0, 1)
    for (const [k2, v2] of first) console.log(`   [${k2}]: ${desc(v2)}`)
  }
}
