import fs from 'node:fs';
const t = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const path = process.argv[3].split('.');
let v = t; for (const p of path) v = v[p];
const maxArr = Number(process.argv[4] || 1), maxStr = Number(process.argv[5] || 90);
function trim(x) {
  if (Array.isArray(x)) return x.length > maxArr ? [...x.slice(0, maxArr).map(trim), `...+${x.length - maxArr}`] : x.map(trim);
  if (x && typeof x === 'object') { const o = {}; for (const k in x) o[k] = trim(x[k]); return o; }
  if (typeof x === 'string' && x.length > maxStr) return x.slice(0, maxStr) + `...(${x.length})`;
  return x;
}
const out = JSON.stringify(trim(v), null, 1);
if (process.argv[6]) fs.writeFileSync(process.argv[6], out); else console.log(out);
console.error('keys:', v && typeof v === 'object' ? Object.keys(v).join(',') : typeof v);
