import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

/** Additional cases on the existing runner's owned target and logging boundary. */
export async function verifyChartFamilies({ command, evaluate, waitUntil, capture, clickText, key, point, events, evidence, axeFile }) {
  logger.log('Static chart-family verification requested: evidence=' + evidence, 'info')
  const scope = 'section[aria-label="Family fixture"]'
  const dialogReady = name => `document.querySelector('[role=dialog] h2')?.textContent === ${JSON.stringify(name)} && document.querySelector('[role=dialog] canvas')`
  let cursor = events.length
  const request = async () => {
    const deadline = performance.now() + 5000
    while (performance.now() < deadline) {
      const index = events.findIndex((event, index) => index >= cursor && event.method === 'Fetch.requestPaused')
      if (index >= 0) { cursor = index + 1; return events[index].params }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    throw new Error('Configured family request did not arrive')
  }
  const fulfill = async (expected, amount = 8) => {
    const paused = await request()
    const url = new URL(paused.request.url)
    assert.equal(url.pathname, '/__chart_family__/' + expected)
    assert.equal(url.searchParams.get('scope'), 'literal & tenant')
    assert.ok(['stream', 'calendar', 'flow'].includes(url.searchParams.get('family')))
    if (expected === 'first') assert.equal(url.searchParams.get(url.searchParams.get('family') === 'flow' ? 'name' : '0'), url.searchParams.get('family') === 'flow' ? 'input' : '2026-10-01')
    else assert.equal(url.searchParams.get('detail_key'), 'detail-a')
    await command('Fetch.fulfillRequest', { requestId: paused.requestId, responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
      body: Buffer.from(JSON.stringify({ rows: [{ detail_key: 'detail-a', amount }], returned: 1, available: 1, complete: 1 })).toString('base64') })
    return paused
  }
  await evaluate(`(async () => {
    const module = await import('/tests/pages/ChartFamily.page.tsx');
    window.familyLifecycle = { observers: 0, listeners: 0 };
    window.familyNativeObserver = window.ResizeObserver;
    window.familyNativeMedia = window.matchMedia;
    window.ResizeObserver = class extends window.familyNativeObserver {
      active = false;
      observe(element, options) { if (!this.active) { this.active = true; window.familyLifecycle.observers++; } super.observe(element, options); }
      disconnect() { if (this.active) { this.active = false; window.familyLifecycle.observers--; } super.disconnect(); }
    };
    window.matchMedia = query => {
      const media = window.familyNativeMedia(query), add = media.addEventListener.bind(media);
      media.addEventListener = (name, callback, options) => {
        window.familyLifecycle.listeners++;
        options?.signal?.addEventListener('abort', () => { window.familyLifecycle.listeners--; }, { once: true });
        add(name, callback, options);
      };
      return media;
    };
    const host = document.createElement('div'); host.id = 'chart-family-fixture'; document.body.append(host);
    window.familyFixture = module.mountChartFamilyFixture(host);
  })()`)
  await command('Fetch.enable', { patterns: [{ urlPattern: '*/__chart_family__/*', requestStage: 'Request' }] })
  try {
    for (const width of [375, 1440]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
      for (const family of ['stream', 'calendar', 'flow']) {
        for (const depth of [0, 1, 2]) {
          logger.log('Static family case requested: family=' + family + ', levels=' + depth + ', width=' + width, 'verbose')
          await evaluate(`window.familyFixture.render(${JSON.stringify(family)}, ${depth})`)
          await waitUntil(`document.querySelector(${JSON.stringify(scope + ' canvas')})?.width > 0`)
          await evaluate(`document.querySelector(${JSON.stringify(scope)}).scrollIntoView({block:'start'})`)
          await point(scope, family === 'stream' ? '2026-10-01 model 8' : family === 'calendar' ? '2026-10-01 8' : 'input 8')
          if (!depth) {
            assert.ok(await evaluate("!document.querySelector('[role=dialog]')"))
            await capture('family-' + family + '-zero-' + width)
            continue
          }
          await evaluate('void (window.familyOrigin = window.lastPoint)')
          await fulfill('first')
          await waitUntil(dialogReady('Family first level'))
          await capture('family-' + family + '-one-' + width)
          for (let tab = 0; tab < 4; tab++) {
            await key('Tab')
            assert.ok(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)"))
          }
          if (depth === 2) {
            await point('[role=dialog]', 'detail-a 8')
            await fulfill('second', 4)
            await waitUntil(dialogReady('Family second level'))
            assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('detail-a 4')"))
            await capture('family-' + family + '-two-' + width)
            await clickText('[role=dialog]', 'Back')
            await fulfill('first')
            await waitUntil(dialogReady('Family first level'))
          }
          await clickText('[role=dialog]', 'Close')
          await waitUntil("!document.querySelector('[role=dialog]')")
          await waitUntil('document.activeElement === window.familyOrigin')
        }
      }
      const library = events.find(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
      assert.ok(library)
      const paint = await evaluate(`(async () => {
        const charts = await import(${JSON.stringify(library)});
        return ['line','areaLine','pie','donut','rose'].map(name => {
          const host = document.querySelector('section[aria-label="Variant '+name+'"] .cortex-chart');
          const chart = charts.getInstanceByDom(host); const option = chart.getOption();
          return { name, type: option.series[0].type, opacity: option.series[0].areaStyle?.opacity,
            roseType: option.series[0].roseType, radius: option.series[0].radius, rows: option.dataset[0].source };
        });
      })()`)
      assert.equal(paint[0].opacity, 0)
      assert.ok(paint[1].opacity > 0)
      assert.equal(paint[2].roseType, undefined)
      assert.equal(paint[3].roseType, undefined)
      assert.equal(paint[4].roseType, 'area')
      assert.deepEqual(paint[2].radius, ['0%', '80%'])
      assert.deepEqual(paint[3].radius, ['26%', '80%'])
      for (const plot of ['line', 'pie', 'donut']) {
        await evaluate(`document.querySelector('section[aria-label="Variant ${plot}"]').scrollIntoView({block:'start'})`)
        await capture('variant-' + plot + '-' + width)
      }
      writeFileSync(paths.joinPath(evidence, 'family-paint-' + width + '.json'), JSON.stringify(paint, null, 2))
      await evaluate(readFileSync(axeFile, 'utf8'))
      const axe = await evaluate("(async () => { const result = await axe.run(document.querySelector('#chart-family-fixture')); return { violations: result.violations }; })()")
      assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations))
      writeFileSync(paths.joinPath(evidence, 'family-axe-' + width + '.json'), JSON.stringify(axe, null, 2))
    }
    await evaluate("window.familyFixture.render('stream', 2)")
    await waitUntil(`document.querySelector(${JSON.stringify(scope + ' canvas')})`)
    await point(scope, '2026-10-01 model 8')
    const abandoned = await request()
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
    const deadline = performance.now() + 2000
    while (!events.some(event => event.method === 'Network.loadingFailed' && event.params.requestId === abandoned.networkId && event.params.canceled) && performance.now() < deadline) await new Promise(resolve => setTimeout(resolve, 10))
    assert.ok(events.some(event => event.method === 'Network.loadingFailed' && event.params.requestId === abandoned.networkId && event.params.canceled), 'Escape must abort the abandoned detail request')
    await command('Fetch.disable')
    const commitsBefore = await evaluate('window.familyFixture.variantCommits()')
    await evaluate(`(async () => {
      for (let value = 1; value <= 500; value++) {
        if (value === 251) window.familyFixture.remount();
        window.familyFixture.render('stream', 0, value);
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    })()`)
    await waitUntil(`document.querySelector(${JSON.stringify(scope)}).textContent.includes('2026-10-01 model 500')`)
    await capture('family-burst-final')
    assert.ok(await evaluate('window.familyFixture.callbacks() >= 18'))
    const commitsAfter = await evaluate('window.familyFixture.variantCommits()')
    assert.equal(commitsAfter, commitsBefore + 1, 'Stable memoized rows cause only the intentional remount commit')
    writeFileSync(paths.joinPath(evidence, 'family-profiler.json'), JSON.stringify({ commitsBefore, commitsAfter, remounts: 1 }, null, 2))
    writeFileSync(paths.joinPath(evidence, 'family-result.json'), JSON.stringify({ widths: [375, 1440], families: ['stream','calendar','flow'], levels: [0,1,2], events: 500, rate: 100, remountAt: 251, finalDOM: await evaluate(`document.querySelector(${JSON.stringify(scope)}).textContent`) }, null, 2))
  } finally {
    await command('Fetch.disable')
    const lifecycle = await evaluate(`(() => {
      window.familyFixture.unmount();
      const reading = { ...window.familyLifecycle };
      document.querySelector('#chart-family-fixture').remove(); delete window.familyFixture;
      window.ResizeObserver = window.familyNativeObserver; window.matchMedia = window.familyNativeMedia;
      delete window.familyNativeObserver; delete window.familyNativeMedia; delete window.familyLifecycle;
      return reading;
    })()`)
    writeFileSync(paths.joinPath(evidence, 'family-lifecycle.json'), JSON.stringify(lifecycle, null, 2))
    assert.deepEqual(lifecycle, { observers: 0, listeners: 0 })
  }
  logger.log('Static chart-family verification passed: widths=375,1440, events=500, rate=100, evidence=' + evidence, 'success')
}
