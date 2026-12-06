import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'
import { verifyMonitorCharts } from './monitorChart.checks.mjs'
import { verifyActivityCharts } from './activityChart.checks.mjs'
import { verifyChartFamilies } from './chartFamily.checks.mjs'

const [debug, origin, page, apiPrefix, backend, evidence, mode, axeFile] = process.argv.slice(2)
logger.init_log(paths.joinPath(evidence, 'logs', 'test.charts.browser.log'))
logger.log('Chart browser verification requested: mode=' + mode + ', origin=' + origin, 'info')
let target
let socket
let operation = 'create target'
let expectedNetworkFailures = []
const pending = new Map()
const events = []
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
const command = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence
  const timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)) }, 15000)
  pending.set(id, { resolve, reject, timer })
  socket.send(JSON.stringify({ id, method, params }))
})
const evaluate = async expression => {
  const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
  return result.result.value
}
const waitUntil = async expression => {
  const deadline = performance.now() + 15000
  while (performance.now() < deadline) {
    if (await evaluate('Boolean(' + expression + ')')) return
    await new Promise(resolve => setTimeout(resolve, 25))
  }
  throw new Error('DOM did not reach: ' + expression)
}
const capture = async name => {
  const shot = await command('Page.captureScreenshot', { format: 'png' })
  writeFileSync(paths.joinPath(evidence, name + '.png'), Buffer.from(shot.data, 'base64'))
  writeFileSync(paths.joinPath(evidence, name + '.html'), await evaluate('document.documentElement.outerHTML'))
}
const clickText = async (scope, text) => evaluate(
  `[...document.querySelectorAll(${JSON.stringify(scope + ' button')})].find(button => button.textContent === ${JSON.stringify(text)}).click()`)
const key = async key => {
  const windowsVirtualKeyCode = { Enter: 13, Tab: 9, Escape: 27 }[key]
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode,
    ...(key === 'Enter' ? { text: '\r' } : {}) })
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode })
}
const point = async (scope, text) => {
  await evaluate(`(() => { document.querySelector(${JSON.stringify(scope + ' details')}).open = true;
    const point = [...document.querySelectorAll(${JSON.stringify(scope + ' details button')})].find(button => button.textContent === ${JSON.stringify(text)});
    point.scrollIntoView({block:'center'}); point.focus(); window.lastPoint = point })()`)
  await key('Enter')
}
const base = 'section[aria-label="Daily breakdown"]'
const ready = base + ' canvas'
const title = text => `document.querySelector('[role=dialog] h2')?.textContent === ${JSON.stringify(text)} && document.querySelector('[role=dialog] canvas')`
const baseReady = `document.querySelector(${JSON.stringify(ready)})?.width > 0`
try {
  const created = await fetch(debug + '/json/new?about:blank', { method: 'PUT' })
  assert.ok(created.ok, 'Create browser target returned ' + created.status)
  target = await created.json()
  operation = 'connect socket'
  socket = new WebSocket(target.webSocketDebuggerUrl)
  socket.addEventListener('message', receive)
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }) })
  operation = 'verify flow'
  logger.log('Chart browser connected: debug=' + debug + ', target=' + target.id, 'verbose')
  await command('Page.enable')
  await command('Page.bringToFront')
  await command('Runtime.enable')
  await command('Log.enable')
  await command('Network.enable')
  await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  if (mode === 'fixture') await command('Fetch.enable', { patterns: [{ urlPattern: '*' + apiPrefix + 'daily-providers', requestStage: 'Request' }] })
  if (mode === 'monitor') await command('Fetch.enable', { patterns: [
    { urlPattern: backend + '/api/usage/token-trend*', requestStage: 'Request' },
    { urlPattern: backend + '/api/usage/models-generation-cost*', requestStage: 'Request' },
  ] })
  if (mode === 'activity') await command('Fetch.enable', { patterns: [
    { urlPattern: backend + '/api/activity/*', requestStage: 'Request' },
  ] })
  await command('Page.navigate', { url: origin + page })
  if (mode === 'activity') {
    expectedNetworkFailures = await verifyActivityCharts({ command, evaluate, waitUntil, capture, clickText, key, point, events, backend, evidence, axeFile })
  } else if (mode === 'monitor') {
    expectedNetworkFailures = await verifyMonitorCharts({ command, evaluate, waitUntil, capture, clickText, key, point, events, backend, evidence })
  } else if (mode === 'live') {
    await waitUntil(`document.querySelector(${JSON.stringify(base + ' [data-state=unavailable]')})`)
    await capture('live-unavailable')
  } else {
    await waitUntil(`document.querySelector(${JSON.stringify(base + ' [data-state=loading]')})`)
    await capture('loading')
    const paused = events.findLast(event => event.method === 'Fetch.requestPaused')
    assert.ok(paused)
    await evaluate(`document.querySelector(${JSON.stringify(base)}).style.width = '0px'`)
    await command('Fetch.continueRequest', { requestId: paused.params.requestId })
    await command('Fetch.disable')
    await waitUntil(`document.querySelector(${JSON.stringify(base + ' .cortex-chart')})`)
    await new Promise(resolve => setTimeout(resolve, 100))
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(ready)}) !== null`), false)
    await evaluate(`document.querySelector(${JSON.stringify(base)}).style.removeProperty('width')`)
    await waitUntil(baseReady)
    await evaluate(`document.documentElement.style.setProperty('--cortex-space-xs', '12px');
      [...document.querySelectorAll('button')].find(button => button.textContent === 'Tooltip spacing proof').focus()`)
    await waitUntil("document.querySelector('.cortex-tooltip[data-side]')")
    await waitUntil(`(() => {
      const tooltip = document.querySelector('.cortex-tooltip[data-side]');
      if (!tooltip) return false;
      const trigger = [...document.querySelectorAll('button')].find(button => button.textContent === 'Tooltip spacing proof');
      const content = tooltip.getBoundingClientRect(), anchor = trigger.getBoundingClientRect();
      const gap = tooltip.dataset.side === 'top' ? anchor.top - content.bottom : content.top - anchor.bottom;
      return Math.abs(gap - Number.parseFloat(getComputedStyle(tooltip).getPropertyValue('--cortex-space-xs'))) < 1;
    })()`)
    await capture('tooltip-token')
    await evaluate(`document.activeElement.blur(); document.documentElement.style.removeProperty('--cortex-space-xs')`)
    await waitUntil("!document.querySelector('.cortex-tooltip[data-side]')")
    for (const width of [375, 768, 1024, 1440]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
      await evaluate(`document.querySelector(${JSON.stringify(base)}).scrollIntoView({block:'start'})`)
      await new Promise(resolve => setTimeout(resolve, 200))
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
      await capture('base-' + width)
    }
    const library = events.find(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
    assert.ok(library, 'ECharts core module must be observed on the wire')
    assert.equal(await evaluate(`(async () => {
      const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const chart = getInstanceByDom(document.querySelector(${JSON.stringify(base + ' .cortex-chart')}));
      chart.dispatchAction({type:'legendToggleSelect', name:'anthropic'});
      const hidden = chart.getOption().legend[0].selected.anthropic === false;
      chart.dispatchAction({type:'legendToggleSelect', name:'anthropic'});
      return hidden && chart.getOption().legend[0].selected.anthropic === true;
    })()`), true)
    const coordinate = await evaluate(`(async () => {
      const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const element = document.querySelector(${JSON.stringify(base + ' .cortex-chart')});
      while (!getInstanceByDom(element).getZr().animation.isFinished()) await new Promise(resolve => setTimeout(resolve, 16));
      const r = element.getBoundingClientRect();
      getInstanceByDom(element).on('click', event => { window.lastCanvasClick = { data: event.data, name: event.name, componentType: event.componentType }; });
      const [x, y] = getInstanceByDom(element).convertToPixel({seriesIndex:0}, [50, '2026-10-01']);
      return {x:r.x+x, y:r.y+y}; })()`)
    const { x, y } = coordinate
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
    await waitUntil("document.querySelector('.cortex-tooltip')?.textContent.includes('anthropic')")
    await capture('hover')
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
    await waitUntil(title('Models ranked by tokens'))
    assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('2026-10-01')"))
    await capture('models')
    await command('Emulation.setDeviceMetricsOverride', { width: 375, height: 900, deviceScaleFactor: 1, mobile: false })
    await new Promise(resolve => setTimeout(resolve, 300))
    await capture('selected-drilldown-375')
    await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
    await clickText('[role=dialog]', 'About this chart')
    assert.ok(await evaluate("document.querySelector('[role=dialog] [aria-expanded=true]') !== null"))
    for (let index = 0; index < 12; index++) {
      await key('Tab')
      assert.ok(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)"))
    }
    await point('[role=dialog]', 'fixture-model 80')
    await waitUntil(title('Model daily usage'))
    await capture('daily')
    await point('[role=dialog]', '2026-10-02 60')
    await waitUntil(title('Model hourly usage'))
    await capture('hourly')
    assert.equal(await evaluate("document.querySelectorAll('[role=dialog] details button').length"), 0)
    for (const width of [375, 768, 1024, 1440]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
      await new Promise(resolve => setTimeout(resolve, 200))
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
      await capture('hourly-' + width)
    }
    await clickText('[role=dialog]', 'Back')
    await waitUntil(title('Model daily usage'))
    await clickText('[role=dialog]', 'Back')
    await waitUntil(title('Models ranked by tokens'))
    await evaluate("void (window.closedChart = document.querySelector('[role=dialog] .cortex-chart'))")
    await clickText('[role=dialog]', 'Close')
    await waitUntil("!document.querySelector('[role=dialog]')")
    assert.ok(await evaluate(`(async () => { const charts = await import(${JSON.stringify(library)}); return !charts.getInstanceByDom(window.closedChart); })()`))
    assert.ok(await evaluate(`document.activeElement === document.querySelector(${JSON.stringify(base + ' .cortex-chart')})`))
    await point(base, '2026-10-01 anthropic 100')
    await waitUntil(title('Models ranked by tokens'))
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
    await waitUntil('document.activeElement === window.lastPoint')
    await point(base, '2026-10-01 anthropic 100')
    await waitUntil(title('Models ranked by tokens'))
    assert.ok(await evaluate("document.elementFromPoint(2, 2)?.classList.contains('cortex-dialog-overlay')"))
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: 2 })
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', x: 2, y: 2, button: 'left', buttons: 1, clickCount: 1 })
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 2, y: 2, button: 'left', clickCount: 1 })
    await waitUntil("!document.querySelector('[role=dialog]')")
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await point(base, '2026-10-01 anthropic 100')
    await waitUntil(title('Models ranked by tokens'))
    await capture('reduced-motion')
    await key('Escape')
    const requests = await (await fetch(backend + '/fixture/requests')).json()
    const query = suffix => requests.find(path => path.startsWith('/api/usage/' + suffix))
    assert.equal(query('day-provider-models'), '/api/usage/day-provider-models?local_date=2026-10-01&provider=anthropic&limit=12')
    assert.equal(query('model-daily'), '/api/usage/model-daily?exact_model=fixture-model')
    assert.equal(query('model-hourly'), '/api/usage/model-hourly?exact_model=fixture-model&local_date=2026-10-02')
    writeFileSync(paths.joinPath(evidence, 'requests.json'), JSON.stringify(requests, null, 2))
    await command('Fetch.enable', { patterns: [{ urlPattern: '*' + apiPrefix + 'day-provider-models*', requestStage: 'Request' }] })
    await evaluate('window.chartReloadMarker = true')
    await command('Page.reload', { ignoreCache: true })
    await waitUntil('!window.chartReloadMarker && ' + baseReady)
    const beforePending = events.length
    await point(base, '2026-10-01 anthropic 100')
    await waitUntil("document.querySelector('[role=dialog] [data-state=loading]')")
    await capture('pending-close')
    const pendingRead = events.slice(beforePending).find(event => event.method === 'Fetch.requestPaused')
    assert.ok(pendingRead)
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
    const cancellationDeadline = performance.now() + 2000
    const cancelled = () => events.some(event => event.method === 'Network.loadingFailed' &&
      event.params.requestId === pendingRead.params.networkId && event.params.canceled)
    while (!cancelled() && performance.now() < cancellationDeadline) await new Promise(resolve => setTimeout(resolve, 25))
    assert.ok(cancelled(), 'Closing the pending drill must abort its browser request')
    await command('Fetch.disable')
    await new Promise(resolve => setTimeout(resolve, 100))
    assert.ok(await evaluate("!document.querySelector('[role=dialog]')"))
    await capture('cancelled')
    for (const state of ['empty', 'unavailable', 'error']) {
      await fetch(backend + '/fixture/state/' + state)
      await command('Page.reload', { ignoreCache: true })
      await waitUntil(`document.querySelector(${JSON.stringify(base + ' [data-state=' + state + ']')})`)
      await capture(state)
    }
    await fetch(backend + '/fixture/state/success')
    await clickText(base, 'Retry')
    await waitUntil(baseReady)
    await capture('recovered')
    await command('Emulation.setDeviceMetricsOverride', { width: 375, height: 900, deviceScaleFactor: 1, mobile: false })
    await evaluate(`document.querySelector(${JSON.stringify(base)}).scrollIntoView({block:'start'})`)
    await new Promise(resolve => setTimeout(resolve, 200))
    const mobilePoint = await evaluate(`(async () => {
      const {getInstanceByDom}=await import(${JSON.stringify(library)});
      const host=document.querySelector(${JSON.stringify(base + ' .cortex-chart')});
      while(!getInstanceByDom(host).getZr().animation.isFinished()) await new Promise(resolve=>setTimeout(resolve,16));
      const rect=host.getBoundingClientRect();
      const point=getInstanceByDom(host).convertToPixel({seriesIndex:0},[50,'2026-10-01']);
      return {x:rect.x+point[0],y:rect.y+point[1]};
    })()`)
    await command('Input.dispatchMouseEvent', {type:'mouseMoved',...mobilePoint})
    await waitUntil("document.querySelector('.cortex-tooltip')?.textContent.includes('anthropic')")
    await capture('hover-375')
    await fetch(backend + '/fixture/state/unavailable')
    await command('Page.reload', {ignoreCache:true})
    await waitUntil(`document.querySelector(${JSON.stringify(base + ' [data-state=unavailable]')})`)
    await capture('unavailable-375')
    assert.ok((await fetch(backend + '/fixture/state/success')).ok)
    await verifyChartFamilies({ command, evaluate, waitUntil, capture, clickText, key, point, events, evidence, axeFile })
  }
  const errors = events.filter(event =>
    event.method === 'Runtime.exceptionThrown' ||
    (event.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(event.params.type)) ||
    (event.method === 'Log.entryAdded' && ['error', 'warning'].includes(event.params.entry.level) &&
      !(event.params.entry.source === 'network' && (
        expectedNetworkFailures.some(expected => event.params.entry.url === expected.url && event.params.entry.text.includes(String(expected.status))) ||
        (event.params.entry.url === origin + apiPrefix + 'daily-providers' &&
          (event.params.entry.text.includes('404') || (mode === 'fixture' && event.params.entry.text.includes('500'))))))))
  writeFileSync(paths.joinPath(evidence, 'console.json'), JSON.stringify({ errors, events }, null, 2))
  assert.equal(errors.length, 0, JSON.stringify(errors))
} catch (error) {
  logger.log('Chart browser failed: operation=' + operation + ', debug=' + debug + ', target=' + target?.id + ', evidence=' + evidence + ', error=' + error.stack, 'error')
  process.stderr.write(error.stack + '\n')
  process.exitCode = 1
  if (socket?.readyState === WebSocket.OPEN) {
    try {
      await capture('failure')
      writeFileSync(paths.joinPath(evidence, 'failure.json'), JSON.stringify(await evaluate(`({ active: document.activeElement?.outerHTML, last: window.lastPoint?.outerHTML, connected: window.lastPoint?.isConnected, canvasClick: window.lastCanvasClick })`), null, 2))
    } catch (captureError) {
      logger.log('Chart failure capture failed: evidence=' + evidence + ', error=' + captureError.stack, 'error')
      process.stderr.write(captureError.stack + '\n')
    }
  }
} finally {
  for (const waiter of pending.values()) clearTimeout(waiter.timer)
  if (socket) {
    try {
      socket.removeEventListener('message', receive)
      socket.close()
    } catch (error) {
      logger.log('Chart socket disposal failed: debug=' + debug + ', target=' + target?.id + ', error=' + error.stack, 'error')
      process.stderr.write(error.stack + '\n')
      process.exitCode = 1
    }
  }
  if (target) {
    logger.log('Chart target disposal requested: debug=' + debug + ', target=' + target.id, 'verbose')
    try {
      const closed = await fetch(debug + '/json/close/' + target.id)
      assert.ok(closed.ok, 'Close browser target returned ' + closed.status)
      logger.log('Chart target disposed: debug=' + debug + ', target=' + target.id + ', status=' + closed.status, 'verbose')
    } catch (error) {
      logger.log('Chart target disposal failed: debug=' + debug + ', target=' + target.id + ', evidence=' + evidence + ', error=' + error.stack, 'error')
      process.stderr.write(error.stack + '\n')
      process.exitCode = 1
    }
  }
}
if (!process.exitCode) logger.log('Chart browser flow and disposal verified: mode=' + mode + ', origin=' + origin, 'success')
