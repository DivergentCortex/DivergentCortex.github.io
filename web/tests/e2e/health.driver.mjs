import { writeFileSync } from 'node:fs'
import bootstrap from '../../../_modules/js/jspaths/index.js'
import logger from '../../../_modules/js/jslogger/index.js'

const [siteRoot, debugOrigin, pageUrl, evidenceDir, mode, expectedFile] = process.argv.slice(2)
const { init_log, log } = logger
init_log(bootstrap.joinPath(evidenceDir, 'logs', 'test.browser.log'))
bootstrap.registerModuleAlias(siteRoot)
const { joinPath } = bootstrap

const COMMAND_TIMEOUT_MS = 15_000
const POLL_MS = 25

async function verifyHealth() {
  log(`Browser health verification requested: url=${pageUrl}, mode=${mode}`, 'info')
  const target = await (await fetch(`${debugOrigin}/json/new?about:blank`, { method: 'PUT' })).json()
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  const pending = new Map()
  const events = []
  let nextId = 0
  const receive = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      const waiter = pending.get(message.id)
      if (waiter) {
        pending.delete(message.id)
        clearTimeout(waiter.timer)
        if (message.error) waiter.reject(new Error(JSON.stringify(message.error)))
        else waiter.resolve(message.result)
      }
    } else events.push(message)
  }
  socket.addEventListener('message', receive)
  const connect = () => new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer)
      socket.removeEventListener('open', opened)
      socket.removeEventListener('error', failed)
    }
    const opened = () => { cleanup(); resolve() }
    const failed = () => { cleanup(); reject(new Error('CDP websocket connection failed')) }
    const timer = setTimeout(failed, COMMAND_TIMEOUT_MS)
    socket.addEventListener('open', opened)
    socket.addEventListener('error', failed)
  })
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++nextId
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP deadline: ${method}`)) }, COMMAND_TIMEOUT_MS)
    pending.set(id, { resolve, reject, timer })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const evaluate = async (expression) => {
    const result = await command('Runtime.evaluate', { expression, returnByValue: true })
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
    return result.result.value
  }
  const waitUntil = async (predicate) => {
    const deadline = performance.now() + COMMAND_TIMEOUT_MS
    while (performance.now() < deadline) {
      const result = await predicate()
      if (result) return result
      await new Promise((resolve) => setTimeout(resolve, POLL_MS))
    }
    throw new Error(`Browser condition timed out: ${mode}`)
  }
  const capture = async (state) => {
    const screenshot = await command('Page.captureScreenshot', { format: 'png' })
    writeFileSync(joinPath(evidenceDir, `${state}.png`), Buffer.from(screenshot.data, 'base64'))
    writeFileSync(joinPath(evidenceDir, `${state}.html`), await evaluate('document.documentElement.outerHTML'))
    writeFileSync(joinPath(evidenceDir, `${state}.console.json`), JSON.stringify(events.filter((event) =>
      ['Runtime.exceptionThrown', 'Runtime.consoleAPICalled', 'Log.entryAdded'].includes(event.method)), null, 2))
  }
  try {
    await connect()
    await command('Page.enable')
    await command('Runtime.enable')
    await command('Log.enable')
    await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    if (mode === 'success') await command('Fetch.enable', { patterns: [{ urlPattern: '*/health', requestStage: 'Request' }] })
    await command('Page.navigate', { url: pageUrl })
    if (mode === 'success') {
      await waitUntil(() => events.find((event) => event.method === 'Fetch.requestPaused'))
      await waitUntil(() => evaluate("document.body.innerText.includes('Loading health')"))
      await capture('loading')
      const paused = events.findLast((event) => event.method === 'Fetch.requestPaused')
      await command('Fetch.continueRequest', { requestId: paused.params.requestId })
      await command('Fetch.disable')
      await waitUntil(() => evaluate("document.querySelector('[data-field=service]')?.textContent"))
      const rendered = await evaluate("Object.fromEntries(['service','status','version'].map(key => [key, document.querySelector('[data-field='+key+']').textContent]))")
      const expected = await (await fetch(expectedFile)).json()
      for (const key of ['service', 'status', 'version']) {
        if (rendered[key] !== expected[key]) throw new Error(`Rendered ${key} does not equal the API response`)
      }
      await capture('success')
      log(`Browser health matched API: service=${rendered.service}, status=${rendered.status}, version=${rendered.version}`, 'success')
    } else {
      await waitUntil(() => evaluate("document.querySelector('[role=alert]')?.textContent.includes('Health unavailable')"))
      await capture('failure')
      log('Browser health failure rendered the shared error state', 'success')
    }
    const errors = events.filter((event) => {
      if (event.method === 'Runtime.exceptionThrown') return true
      if (event.method === 'Runtime.consoleAPICalled') return ['error', 'warning'].includes(event.params.type)
      if (event.method !== 'Log.entryAdded' || !['error', 'warning'].includes(event.params.entry.level)) return false
      const entry = event.params.entry
      return !(mode === 'failure' && entry.source === 'network' &&
        entry.url === new URL('/health', pageUrl).href && entry.text.includes('502'))
    })
    writeFileSync(joinPath(evidenceDir, `${mode}.console.json`), JSON.stringify(events.filter((event) =>
      ['Runtime.exceptionThrown', 'Runtime.consoleAPICalled', 'Log.entryAdded'].includes(event.method)), null, 2))
    if (errors.length) throw new Error(`Browser raised ${errors.length} runtime/console errors`)
    log(`Browser console clean: mode=${mode}, runtime_errors=0, console_errors=0`, 'success')
  } finally {
    for (const waiter of pending.values()) { clearTimeout(waiter.timer); waiter.reject(new Error('Browser verification closed')) }
    pending.clear()
    socket.removeEventListener('message', receive)
    socket.close()
    await fetch(`${debugOrigin}/json/close/${target.id}`)
  }
}

try { await verifyHealth() } catch (error) {
  log(`Browser health verification failed: ${error.message}`, 'error')
  process.exitCode = 1
}
