import { writeFileSync } from 'node:fs'
import bootstrap from '../../../_modules/js/jspaths/index.js'
import logger from '../../../_modules/js/jslogger/index.js'

const [siteRoot, debugOrigin, origin, evidence, mode] = process.argv.slice(2)
bootstrap.registerModuleAlias(siteRoot)
const { joinPath } = bootstrap
const { init_log, log } = logger
init_log(joinPath(evidence, 'logs', 'test.areas.browser.log'))
const DEADLINE_MS = 15000
const POLL_MS = 25

async function verifyAreas() {
  log(`Area browser verification requested: mode=${mode}`, 'info')
  const target = await (await fetch(`${debugOrigin}/json/new?about:blank`, { method: 'PUT' })).json()
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  const pending = new Map()
  const events = []
  const readings = {}
  let sequence = 0
  const receive = ({ data }) => {
    const event = JSON.parse(data)
    if (!event.id) { events.push(event); return }
    const waiter = pending.get(event.id)
    if (!waiter) return
    clearTimeout(waiter.timer)
    pending.delete(event.id)
    if (event.error) waiter.reject(new Error(JSON.stringify(event.error)))
    else waiter.resolve(event.result)
  }
  socket.addEventListener('message', receive)
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)) }, DEADLINE_MS)
    pending.set(id, { resolve, reject, timer })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true })
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
    return result.result.value
  }
  const waitUntil = async expression => {
    const deadline = performance.now() + DEADLINE_MS
    while (performance.now() < deadline) {
      if (await evaluate(expression)) return
      await new Promise(resolve => setTimeout(resolve, POLL_MS))
    }
    throw new Error(`Area DOM did not reach: ${expression}`)
  }
  const capture = async state => {
    const layout = await command('Page.getLayoutMetrics')
    const { width, height } = layout.cssContentSize
    const shot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 } })
    writeFileSync(joinPath(evidence, `${state}.png`), Buffer.from(shot.data, 'base64'))
    writeFileSync(joinPath(evidence, `${state}.html`), await evaluate('document.documentElement.outerHTML'))
  }
  const received = async path => {
    const event = events.findLast(event => event.method === 'Network.responseReceived' &&
      event.params.response.url === origin + path)
    if (!event) throw new Error(`No network response for ${path}`)
    const body = await command('Network.getResponseBody', { requestId: event.params.requestId })
    return JSON.parse(body.body)
  }
  const verifyHealth = async () => {
    const payload = await received('/api/palimpsest/summary')
    const rendered = await evaluate("Object.fromEntries([...document.querySelectorAll('tr[data-field]')].map(row => [row.dataset.field,row.querySelector('td').textContent]))")
    for (const [key, value] of Object.entries(rendered)) {
      if (value !== String(payload[key])) throw new Error(`Health mismatch: ${key}`)
    }
    if (!('engine_state' in rendered) || !('degraded' in rendered)) throw new Error('Health fields absent')
    readings.health = { payload, rendered }
  }
  const verifyRows = async (path, caption) => {
    const payload = await received(path)
    const rendered = await evaluate(`[...document.querySelectorAll('table')].find(table => table.caption?.textContent === ${JSON.stringify(caption)})?.querySelector('tbody')?.outerHTML`)
    if (!rendered) throw new Error(`Table absent: ${caption}`)
    const rows = await evaluate(`[...[...document.querySelectorAll('table')].find(table => table.caption?.textContent === ${JSON.stringify(caption)}).querySelectorAll('tbody tr')].map(row => Object.fromEntries([...row.querySelectorAll('td')].map(cell => [cell.dataset.field,cell.textContent])))`)
    const expected = payload.rows.map(row => Object.fromEntries(Object.entries(row).map(([key, value]) =>
      [key, Array.isArray(value) ? JSON.stringify(value) : String(value)])))
    if (JSON.stringify(rows) !== JSON.stringify(expected)) throw new Error(`V7 row mismatch: ${caption}`)
    readings[path] = { payload, rendered: rows }
  }
  try {
    await new Promise((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); socket.removeEventListener('open', opened); socket.removeEventListener('error', failed) }
      const opened = () => { cleanup(); resolve() }
      const failed = () => { cleanup(); reject(new Error('CDP connection failed')) }
      const timer = setTimeout(failed, DEADLINE_MS)
      socket.addEventListener('open', opened)
      socket.addEventListener('error', failed)
    })
    await command('Page.enable')
    await command('Runtime.enable')
    await command('Log.enable')
    await command('Network.enable')
    await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    if (mode === 'success') await command('Fetch.enable', { patterns: [{ urlPattern: '*/api/palimpsest/summary', requestStage: 'Request' }] })
    await command('Page.navigate', { url: `${origin}/` })
    if (mode === 'success') {
      await waitUntil("document.body.innerText.includes('Loading Palimpsest')")
      await capture('loading')
      const paused = events.findLast(event => event.method === 'Fetch.requestPaused')
      if (!paused) throw new Error('Health request was not intercepted')
      await command('Fetch.continueRequest', { requestId: paused.params.requestId })
      await command('Fetch.disable')
      await waitUntil("document.querySelector('tr[data-field=engine_state] td')?.textContent")
      await verifyHealth()
      await capture('summary')
    } else {
      const message = mode === 'unavailable' ? 'backend_unavailable' : mode === 'upstream-error' ? 'internal_error' : 'Palimpsest summary failed'
      await waitUntil(`document.body.innerText.includes(${JSON.stringify(message)})`)
      await capture(mode + '-summary')
    }
    await evaluate("window.unifiedProof = 'same-runtime'; [...document.querySelectorAll('button')].find(button => button.textContent === 'Open Palimpsest').click()")
    await waitUntil("location.pathname === '/palimpsest' && document.querySelector('h1')?.textContent === 'Palimpsest'")
    if (!await evaluate("window.unifiedProof === 'same-runtime'")) throw new Error('Navigation replaced the runtime')
    if (mode === 'success') {
      await waitUntil("[...document.querySelectorAll('table caption')].some(caption => caption.textContent === 'V7 adapter status')")
      await verifyHealth()
      await verifyRows('/api/palimpsest/component-health', 'V7 component health')
      await verifyRows('/api/palimpsest/adapter-status', 'V7 adapter status')
    } else {
      await waitUntil("document.querySelectorAll('[role=alert]').length === 3")
      if (mode !== 'failure') {
        const code = mode === 'unavailable' ? 'backend_unavailable' : 'internal_error'
        if (!await evaluate(`[...document.querySelectorAll('[role=alert]')].every(alert => alert.textContent.includes(${JSON.stringify(code)}))`)) throw new Error('Area error code missing')
      }
    }
    await capture(mode + '-area')
    if (mode === 'success') {
      await evaluate("const region = document.querySelector('[aria-label=\\\"V7 adapter status\\\"]'); region.scrollIntoView({ block: 'start' }); region.scrollLeft = region.scrollWidth")
      await capture('adapter-state')
    }
    const accepted = []
    const errors = events.filter(event => {
      if (event.method === 'Runtime.exceptionThrown') return true
      if (event.method === 'Runtime.consoleAPICalled') return ['error', 'warning'].includes(event.params.type)
      if (event.method !== 'Log.entryAdded' || !['error', 'warning'].includes(event.params.entry.level)) return false
      const entry = event.params.entry
      const areaPaths = ['/api/palimpsest/summary', '/api/palimpsest/component-health', '/api/palimpsest/adapter-status']
      const expectedStatus = mode === 'failure' ? '502' : mode === 'unavailable' ? '503' : mode === 'upstream-error' ? '500' : null
      const allowed = entry.source === 'network' && (
        (entry.url === `${origin}/api/status/cards` && entry.text.includes(mode === 'failure' ? '502' : '404')) ||
        (expectedStatus && areaPaths.some(path => entry.url === origin + path) && entry.text.includes(expectedStatus)))
      if (allowed) accepted.push({ url: entry.url, text: entry.text })
      return !allowed
    })
    writeFileSync(joinPath(evidence, `${mode}.console.json`), JSON.stringify({ events, accepted, errors }, null, 2))
    writeFileSync(joinPath(evidence, `${mode}.readings.json`), JSON.stringify(readings, null, 2))
    if (errors.length) throw new Error(`Unexpected browser errors: ${errors.length}`)
    log('Area DOM equals received V7 fields; same-runtime navigation and console verified', 'success')
  } finally {
    for (const waiter of pending.values()) { clearTimeout(waiter.timer); waiter.reject(new Error('Browser closed')) }
    pending.clear()
    socket.removeEventListener('message', receive)
    socket.close()
    await fetch(`${debugOrigin}/json/close/${target.id}`)
  }
}

try { await verifyAreas() } catch (error) {
  log(`Area browser verification failed: ${error.message}`, 'error')
  process.exitCode = 1
}
