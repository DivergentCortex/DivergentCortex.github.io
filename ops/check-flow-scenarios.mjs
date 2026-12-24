#!/usr/bin/env node
// Fails the build when a Flow Storm scenario step does not follow an edge in its chart.
// Two consecutive steps must be joined by a direct edge, or by a path that passes only
// through fork and join bars (at most three). A bar is never a step of its own.
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const requireFromScript = createRequire(import.meta.url)
const { joinPath } = requireFromScript('../_modules/js/jspaths')
const { loadProjectPaths } = requireFromScript('../_modules/js/jspaths/load-project-paths')
const { initLog, log } = requireFromScript('../_modules/js/jslogger')
const scriptPath = fileURLToPath(import.meta.url)
const { WEB } = loadProjectPaths(scriptPath)
const dir = joinPath(WEB, 'pages', 'library', 'flow-storm', 'configs')
initLog('divergentcortex.showcase.build', false, 'default', { start: scriptPath })
log('Checking local Flow Storm scenarios before the Pages build', 'info')

let files
try {
  files = readdirSync(dir).filter(file => file.endsWith('.json'))
} catch (error) {
  if (error.code === 'ENOENT') {
    log('No private Flow Storm configs in this public checkout; no scenarios are published', 'info')
    process.exit(0)
  }
  log(`Could not read the local Flow Storm config directory: ${error.message}`, 'error')
  process.exit(1)
}
const BARS = new Set(['fork', 'join'])
let failures = 0

for (const file of files) {
  const path = joinPath(dir, file)
  let config
  try {
    config = JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    log(`${path}: ${error.message}`, 'error')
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
      if (!nodes.has(id)) { log(`${where}: no node "${id}"`, 'error'); failures += 1; return }
      if (isBar(id)) { log(`${where}: "${id}" is a fork or join bar, not a step`, 'error'); failures += 1 }
      if (i > 0 && nodes.has(steps[i - 1]) && !linked(steps[i - 1], id)) {
        log(`${where}: no edge from "${steps[i - 1]}" to "${id}"`, 'error')
        failures += 1
      }
    })
  }
}

if (failures) {
  log(`Flow Storm scenarios: ${failures} chart validation error(s)`, 'error')
  process.exit(1)
}
log('Flow Storm scenarios: every step follows an edge', 'success')
