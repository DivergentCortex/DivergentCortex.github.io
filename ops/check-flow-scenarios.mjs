#!/usr/bin/env node
// Fails the build when a Flow Storm scenario step does not follow an edge in its chart.
// Two consecutive steps must be joined by a direct edge, or by a path that passes only
// through fork and join bars (at most three). A bar is never a step of its own.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'web/pages/library/flow-storm/configs'
if (!existsSync(dir)) {
  process.stdout.write('Flow Storm scenarios: no private workflow configs in this checkout\n')
  process.exit(0)
}
const BARS = new Set(['fork', 'join'])
let failures = 0

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const path = join(dir, file)
  let config
  try {
    config = JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    console.error(path, error.message)
    failures += 1
    continue
  }
  const nodes = new Map((config.nodes || []).map((n) => [n.id, n]))
  const outs = new Map()
  for (const e of config.edges || []) {
    if (!outs.has(e.from)) outs.set(e.from, [])
    outs.get(e.from).push(e.to)
  }
  const isBar = (id) => BARS.has(nodes.get(id)?.kind)
  const linked = (a, b) => {
    let frontier = [a]
    for (let depth = 0; depth <= 3; depth += 1) {
      const next = []
      for (const id of frontier) {
        for (const to of outs.get(id) || []) {
          if (to === b) return true
          if (isBar(to)) next.push(to)
        }
      }
      frontier = next
    }
    return false
  }
  for (const scenario of config.scenarios || []) {
    const steps = (scenario.steps || []).map((s) => (typeof s === 'string' ? s : s.node))
    steps.forEach((id, i) => {
      const where = `${file}: scenario "${scenario.label}" step ${i + 1}`
      if (!nodes.has(id)) { console.error(`${where}: no node "${id}"`); failures += 1; return }
      if (isBar(id)) { console.error(`${where}: "${id}" is a fork or join bar, not a step`); failures += 1 }
      if (i > 0 && nodes.has(steps[i - 1]) && !linked(steps[i - 1], id)) {
        console.error(`${where}: no edge from "${steps[i - 1]}" to "${id}"`)
        failures += 1
      }
    })
  }
}

if (failures) {
  console.error(`Flow Storm scenarios: ${failures} chart validation error(s)`)
  process.exit(1)
}
console.log('Flow Storm scenarios: every step follows an edge')
