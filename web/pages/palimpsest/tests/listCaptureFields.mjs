import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import logger from '../../../../_modules/js/jslogger/logger.js'

const [captureDirectory, logPath] = process.argv.slice(2)
if (!captureDirectory || !logPath) throw new Error('Expected capture directory and scratch log path')
logger.initLog(logPath)
const { log } = logger

async function main() {
  log(`Reading capture fields from ${captureDirectory}`, 'info')
  const result = {}
  const excluded = new Set(['ok', 'rows', 'returned', 'available', 'complete', 'continuation', 'offset', 'next_offset', 'service_version', 'relay_service_version', 'source_view'])
  for (const file of (await readdir(captureDirectory)).filter(name => name.endsWith('.json')).sort()) {
    const document = JSON.parse(await readFile(join(captureDirectory, file), 'utf8'))
    const sections = {}
    function visit(value, route) {
      if (!value || typeof value !== 'object') return
      if (Array.isArray(value)) {
        const fields = new Set()
        for (const row of value) if (row && typeof row === 'object' && !Array.isArray(row)) for (const key of Object.keys(row)) fields.add(key)
        if (fields.size) sections[route] = [...fields].sort()
      } else if (Array.isArray(value.rows)) {
        const fields = new Set()
        for (const row of value.rows) if (row && typeof row === 'object' && !Array.isArray(row)) for (const key of Object.keys(row)) fields.add(key)
        sections[route] = [...fields].sort()
      } else {
        const fields = Object.entries(value).filter(([key, child]) => !excluded.has(key) && (child === null || typeof child !== 'object')).map(([key]) => key)
        if (fields.length) sections[route] = fields.sort()
        for (const [key, child] of Object.entries(value)) if (!excluded.has(key)) visit(child, route ? `${route}.${key}` : key)
      }
    }
    for (const [route, value] of Object.entries(document)) if (route !== 'capture' && route !== 'requests') visit(value, route)
    result[file] = sections
  }
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
  log(`Listed capture fields from ${captureDirectory}`, 'success')
}
main().catch(error => { log(`Failed to list capture fields from ${captureDirectory}: ${error.stack || error}`, 'error'); process.exitCode = 1 })
