// Print the value at a dotted path of a JSON file, arrays cut to N items and strings to 80 chars. Read-only.
// Path segments are split on '/' so keys containing dots survive. Use '*' to take the first key.
// Usage: node probe-json.mjs <file.json> <a/b/c> [N=1] [depth=4]
import { readFileSync } from 'node:fs'
let v = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const n = Number(process.argv[4] ?? 1), maxDepth = Number(process.argv[5] ?? 4)
for (const seg of (process.argv[3] || '').split('/').filter(Boolean)) v = seg === '*' ? Object.values(v)[0] : v[seg]
const cut = (x, d) => Array.isArray(x) ? (d >= maxDepth ? `[${x.length} items]` : [...x.slice(0, n).map(y => cut(y, d + 1)), ...(x.length > n ? [`+${x.length - n} more`] : [])])
  : x && typeof x === 'object' ? (d >= maxDepth ? `{${Object.keys(x).length} keys}` : Object.fromEntries(Object.entries(x).slice(0, 25).map(([k, y]) => [k, cut(y, d + 1)])))
  : typeof x === 'string' && x.length > 80 ? x.slice(0, 80) + '[cut]' : x
console.log(JSON.stringify(cut(v, 0), null, 1))
