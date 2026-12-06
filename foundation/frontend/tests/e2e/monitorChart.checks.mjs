import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

export async function verifyMonitorCharts({ command, evaluate, waitUntil, capture, clickText, key, point, events, backend, evidence }) {
  const trend = 'section[aria-label="Token usage trend"]'
  const cost = 'section[aria-label="Top models by generation cost"]'
  const title = text => `document.querySelector('[role=dialog] h2')?.textContent === ${JSON.stringify(text)} && document.querySelector('[role=dialog] canvas')`
  const ready = scope => `document.querySelector(${JSON.stringify(scope + ' canvas')})?.width > 0`
  const reload = async () => {
    const start = events.length
    await command('Page.reload', { ignoreCache: true })
    const deadline = performance.now() + 15000
    const loaded = () => events.slice(start).some(event => event.method === 'Page.loadEventFired')
    while (!loaded() && performance.now() < deadline) await new Promise(resolve => setTimeout(resolve, 25))
    assert.ok(loaded(), 'Reload must complete before reading its new document')
  }
  let operation = 'verify loading'
  logger.log('Monitor chart parity requested: backend=' + backend + ', evidence=' + evidence, 'info')
  try {
    await waitUntil(`document.querySelector(${JSON.stringify(trend + ' [data-state=loading]')}) && document.querySelector(${JSON.stringify(cost + ' [data-state=loading]')})`)
    await capture('monitor-loading')
    const paused = new Map(events.filter(event => event.method === 'Fetch.requestPaused')
      .map(event => [event.params.request.url, event]))
    assert.equal(paused.size, 2)
    for (const event of paused.values()) await command('Fetch.continueRequest', { requestId: event.params.requestId })
    await command('Fetch.disable')
    await waitUntil(ready(trend) + ' && ' + ready(cost))
    operation = 'verify geometry and provider legend'
    const library = events.find(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
    assert.ok(library)
    assert.equal(await evaluate(`(async () => {
      const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const chart = getInstanceByDom(document.querySelector(${JSON.stringify(trend + ' .cortex-chart')}));
      const option = chart.getOption();
      chart.dispatchAction({type:'legendToggleSelect',name:'anthropic'});
      const hidden = chart.getOption().legend[0].selected.anthropic === false;
      chart.dispatchAction({type:'legendToggleSelect',name:'anthropic'});
      const paints = option.series.map(series => series.areaStyle.color.colorStops[0].color);
      return paints[0] !== paints[1] && hidden && option.series.length === 2 && option.series[0].stack === 'observations' &&
        option.series[0].encode.x === 'bucket' && option.series[0].encode.y === 'total_tokens'; })()`), true)
    for (const width of [375, 1440]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
      await evaluate(`document.querySelector(${JSON.stringify(trend)}).scrollIntoView({block:'start'})`)
      await new Promise(resolve => setTimeout(resolve, 200))
      assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
      await capture('monitor-base-' + width)
    }
    operation = 'verify pointer tooltip and day drill'
    const pointer = await evaluate(`(async () => {
      const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const element = document.querySelector(${JSON.stringify(trend + ' .cortex-chart')});
      const r = element.getBoundingClientRect();
      const [x,y] = getInstanceByDom(element).convertToPixel({seriesIndex:0}, ['2026-10-01',100]);
      return {x:r.x+x,y:r.y+y}; })()`)
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...pointer })
    await waitUntil("document.querySelector('.cortex-tooltip')?.textContent.includes('anthropic 100 tokens')")
    assert.ok(await evaluate("document.querySelector('.cortex-tooltip').textContent.includes('openai 40 tokens')"))
    await capture('monitor-trend-hover')
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...pointer, button: 'left', buttons: 1, clickCount: 1 })
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...pointer, button: 'left', clickCount: 1 })
    await waitUntil(title('Day model tokens'))
    await capture('monitor-day-models')
    await point('[role=dialog]', 'fixture-model 80')
    await waitUntil(title('Model daily tokens'))
    await point('[role=dialog]', '2026-10-02 60')
    await waitUntil(title('Model hourly tokens'))
    assert.equal(await evaluate("document.querySelectorAll('[role=dialog] details button').length"), 0)
    await capture('monitor-trend-hourly')
    await clickText('[role=dialog]', 'Back')
    await waitUntil(title('Model daily tokens'))
    await clickText('[role=dialog]', 'Back')
    await waitUntil(title('Day model tokens'))
    await clickText('[role=dialog]', 'Close')
    await waitUntil("!document.querySelector('[role=dialog]')")
    await waitUntil(`document.activeElement === document.querySelector(${JSON.stringify(trend + ' .cortex-chart')})`)
    operation = 'verify provider fallback as explicit action'
    await clickText(trend, 'Explore Anthropic provider')
    await waitUntil(title('Provider model tokens'))
    assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('anthropic')"))
    await point('[role=dialog]', 'fixture-model 80')
    await waitUntil(title('Model daily tokens'))
    await point('[role=dialog]', '2026-10-02 60')
    await waitUntil(title('Model hourly tokens'))
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
    await waitUntil("document.activeElement.textContent === 'Explore Anthropic provider'")
    operation = 'verify ranked cost pointer and unit transition'
    await evaluate(`document.querySelector(${JSON.stringify(cost)}).scrollIntoView({block:'start'})`)
    const bar = await evaluate(`(async () => {
      const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const element = document.querySelector(${JSON.stringify(cost + ' .cortex-chart')});
      const r = element.getBoundingClientRect();
      const [x,y] = getInstanceByDom(element).convertToPixel({seriesIndex:0}, [6,'fixture-model']);
      return {x:r.x+x,y:r.y+y}; })()`)
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...bar })
    await waitUntil(`(() => { const text = document.querySelector(${JSON.stringify(cost + " .cortex-tooltip")})?.textContent; return text?.includes('fixture-model') && text.includes('12.5 USD'); })()`)
    await capture('monitor-cost-hover')
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...bar, button: 'left', buttons: 1, clickCount: 1 })
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...bar, button: 'left', clickCount: 1 })
    await waitUntil(title('Model daily tokens'))
    assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('Units: tokens')"))
    await evaluate(`(async () => { const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const chart = getInstanceByDom(document.querySelector('[role=dialog] .cortex-chart'));
      while (!chart.getZr().animation.isFinished()) await new Promise(resolve => setTimeout(resolve, 16)); })()`)
    await capture('monitor-cost-daily')
    for (let index = 0; index < 6; index++) {
      await key('Tab')
      assert.ok(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)"))
    }
    await point('[role=dialog]', '2026-10-02 60')
    await waitUntil(title('Model hourly tokens'))
    await command('Emulation.setDeviceMetricsOverride', { width: 375, height: 1000, deviceScaleFactor: 1, mobile: false })
    await waitUntil("document.querySelector('[role=dialog] canvas')?.width <= document.querySelector('[role=dialog] .cortex-chart')?.clientWidth")
    await evaluate(`(async () => { const { getInstanceByDom } = await import(${JSON.stringify(library)});
      const chart = getInstanceByDom(document.querySelector('[role=dialog] .cortex-chart'));
      while (!chart.getZr().animation.isFinished()) await new Promise(resolve => setTimeout(resolve, 16)); })()`)
    assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
    await capture('monitor-cost-hourly-375')
    await clickText('[role=dialog]', 'Back')
    await waitUntil(title('Model daily tokens'))
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
    await point(cost, 'fixture-model 12.5')
    await waitUntil(title('Model daily tokens'))
    await key('Escape')
    await waitUntil('document.activeElement === window.lastPoint')
    operation = 'verify pending close and range cancellation'
    for (const action of ['close', 'range']) {
      await evaluate('window.monitorReloadMarker = true')
      await reload()
      await waitUntil('!window.monitorReloadMarker && ' + ready(trend) + ' && ' + ready(cost))
      await command('Fetch.enable', { patterns: [{ urlPattern: backend + '/api/usage/exact-model-daily*', requestStage: 'Request' }] })
      const before = events.length
      await point(cost, 'fixture-model 12.5')
      await waitUntil("document.querySelector('[role=dialog] [data-state=loading]')")
      const request = events.slice(before).find(event => event.method === 'Fetch.requestPaused')
      assert.ok(request)
      await capture('monitor-pending-' + action)
      if (action === 'close') await key('Escape')
      else await clickText('body', 'Change fixture range')
      await waitUntil("!document.querySelector('[role=dialog]')")
      const deadline = performance.now() + 2000
      const cancelled = () => events.some(event => event.method === 'Network.loadingFailed' && event.params.requestId === request.params.networkId && event.params.canceled)
      while (!cancelled() && performance.now() < deadline) await new Promise(resolve => setTimeout(resolve, 25))
      assert.ok(cancelled(), action + ' must cancel pending model detail')
      await command('Fetch.disable')
    }
    operation = 'verify feedback and recovery'
    const expectedFailures = []
    for (const state of ['empty', 'unavailable', 'error']) {
      const response = await fetch(backend + '/fixture/state/' + state)
      assert.ok(response.ok)
      await reload()
      for (const scope of [trend, cost]) await waitUntil(`document.querySelector(${JSON.stringify(scope + ' [data-state=' + state + ']')})`)
      await capture('monitor-' + state)
      if (state !== 'empty') for (const path of ['token-trend', 'models-generation-cost']) {
        expectedFailures.push({ url: backend + '/api/usage/' + path + '?dateFrom=2026-09-01&dateTo=2026-10-31', status: state === 'error' ? 500 : 404 })
      }
    }
    assert.ok((await fetch(backend + '/fixture/state/success')).ok)
    for (const scope of [trend, cost]) await clickText(scope, 'Retry')
    await waitUntil(ready(trend) + ' && ' + ready(cost))
    assert.ok((await fetch(backend + '/fixture/state/partial')).ok)
    await reload()
    for (const scope of [trend, cost]) await waitUntil(`document.querySelector(${JSON.stringify(scope + ' [data-state=unknown]')}) && ${ready(scope)}`)
    await capture('monitor-partial')
    assert.ok((await fetch(backend + '/fixture/state/success')).ok)
    await evaluate('window.monitorReloadMarker = true')
    await reload()
    await waitUntil('!window.monitorReloadMarker && ' + ready(trend) + ' && ' + ready(cost))
    await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await point(trend, '2026-10-01 anthropic 100')
    await waitUntil(title('Day model tokens'))
    await capture('monitor-reduced-motion')
    await key('Escape')
    const requests = await (await fetch(backend + '/fixture/requests')).json()
    for (const path of [
      '/api/usage/day-model-tokens?bucket=2026-10-01',
      '/api/usage/provider-model-tokens?dateFrom=2026-09-01&dateTo=2026-10-31&provider=anthropic',
      '/api/usage/exact-model-daily?dateFrom=2026-09-01&dateTo=2026-10-31&exact_model=fixture-model',
      '/api/usage/exact-model-hourly?exact_model=fixture-model&bucket=2026-10-02',
      '/api/usage/token-trend?dateFrom=2026-10-01&dateTo=2026-10-31',
    ]) assert.ok(requests.includes(path), path)
    writeFileSync(paths.joinPath(evidence, 'monitor-requests.json'), JSON.stringify(requests, null, 2))
    logger.log('Monitor chart parity verified: backend=' + backend + ', evidence=' + evidence + ', requests=' + requests.length, 'success')
    return expectedFailures
  } catch (error) {
    throw new Error('Monitor chart parity failed: operation=' + operation + ', backend=' + backend +
      ', evidence=' + evidence + ', error=' + error.stack, { cause: error })
  }
}
