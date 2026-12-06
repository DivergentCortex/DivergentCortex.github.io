import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

export async function verifyRowDetailChart({ command, evaluate, waitUntil, capture, key, point, events, backend, evidence, chartProbe }) {
  const scope = 'section[aria-label="Agent dispatch"]'
  const selected = "document.querySelector('[role=dialog] h2')?.textContent === 'Agent dispatch detail'"
  const values = () => evaluate("[...document.querySelectorAll('[role=dialog] tbody tr')].map(row => row.querySelector('td').textContent)")
  const close = async () => {
    await key('Escape')
    await waitUntil("!document.querySelector('[role=dialog]')")
  }
  const open = async (label, expected) => {
    const before = (await (await fetch(backend + '/fixture/requests')).json()).length
    await point(scope, label)
    await waitUntil(selected)
    assert.deepEqual(await values(), expected)
    assert.equal((await (await fetch(backend + '/fixture/requests')).json()).length, before,
      'Selecting cached detail must not issue another request')
  }
  const refresh = async rows => {
    const start = events.length
    await command('Fetch.enable', { patterns: [{ urlPattern: backend + '/api/activity/dispatch*', requestStage: 'Request' }] })
    await evaluate("window.dispatchEvent(new Event('visibilitychange'))")
    const deadline = performance.now() + 15000
    const paused = () => events.slice(start).find(event => event.method === 'Fetch.requestPaused')
    while (!paused() && performance.now() < deadline) await new Promise(resolve => setTimeout(resolve, 25))
    assert.ok(paused(), 'A source refresh must be observed, not simulated by replacing modal markup')
    await command('Fetch.fulfillRequest', { requestId: paused().params.requestId, responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'application/json' }, { name: 'Access-Control-Allow-Origin', value: '*' }],
      body: Buffer.from(JSON.stringify({ rows, returned: rows.length, available: rows.length, complete: true })).toString('base64') })
    await command('Fetch.disable')
    await waitUntil(`document.querySelector(${JSON.stringify(scope)})?.textContent.includes('Returned: ${rows.length}')`)
    if (rows.length) {
      await waitUntil(`document.querySelector(${JSON.stringify(scope + ' canvas')})?.width > 0`)
      const rendered = () => chartProbe(scope, 'return chart.getOption().dataset[0].source;')
      const deadline = performance.now() + 15000
      while (JSON.stringify(await rendered()) !== JSON.stringify(rows) && performance.now() < deadline) {
        await new Promise(resolve => setTimeout(resolve, 25))
      }
      assert.deepEqual(await rendered(), rows, 'The current chart cache must contain the refreshed raw rows')
    } else await waitUntil(`document.querySelector(${JSON.stringify(scope + ' [data-state=empty]')})`)
  }
  const known = { agent_type: 'fixture-excavator', dispatch_count: 10, success_rate_pct: 75,
    avg_runtime_ms: 125000, outcome_known_count: 8, runtime_sample_count: 9 }
  const unknown = { agent_type: 'fixture-unknown', dispatch_count: 2, success_rate_pct: null,
    avg_runtime_ms: null, outcome_known_count: 0, runtime_sample_count: 0 }
  const missing = { agent_type: 'fixture-excavator', dispatch_count: 10, success_rate_pct: null,
    outcome_known_count: 0, runtime_sample_count: 0 }
  let operation = 'repeated and alternating keyboard selections'
  logger.log('Row detail regressions requested: source=' + backend + '/api/activity/dispatch, evidence=' + evidence, 'info')
  try {
    assert.equal(await evaluate(`document.querySelector(${JSON.stringify(scope)})?.firstElementChild.tagName`), 'H2')
    assert.equal(await evaluate(`getComputedStyle(document.querySelector(${JSON.stringify(scope)})).backgroundColor`), 'rgba(0, 0, 0, 0)')
    for (const row of [known, known, unknown, known, unknown]) {
      await open(row.agent_type + ' ' + row.dispatch_count, row === known ?
        ['75', '125000', '8', '9'] : ['Missing observation', 'Missing observation', '0', '0'])
      await capture(row === known ? 'row-detail-known-repeated' : 'row-detail-null-alternating')
      await close()
      await waitUntil('document.activeElement === window.lastPoint')
    }
    operation = 'refresh to absent and null fields while open'
    await open('fixture-excavator 10', ['75', '125000', '8', '9'])
    await evaluate("void(window.detailDialog = document.querySelector('[role=dialog]'))")
    await refresh([missing, unknown])
    await waitUntil("document.querySelector('[role=dialog] tbody')?.textContent.includes('Missing observation')")
    assert.deepEqual(await values(), ['Missing observation', 'Missing observation', '0', '0'])
    const rawMissing = await chartProbe(scope, 'return chart.getOption().dataset[0].source[0];')
    assert.equal(rawMissing.success_rate_pct, null)
    assert.equal(Object.hasOwn(rawMissing, 'avg_runtime_ms'), false)
    assert.equal(await evaluate("document.querySelector('[role=dialog]') === window.detailDialog"), true)
    await capture('row-detail-absent-null-open')
    operation = 'reordered source update retains selection and current values'
    const updated = { ...known, success_rate_pct: 33, avg_runtime_ms: 777 }
    await refresh([unknown, updated])
    await waitUntil("document.querySelector('[role=dialog] tbody')?.textContent.includes('777')")
    assert.deepEqual(await values(), ['33', '777', '8', '9'])
    assert.equal(await evaluate("document.querySelector('[role=dialog]') === window.detailDialog"), true)
    await capture('row-detail-updated-open')
    for (let index = 0; index < 6; index++) {
      await key('Tab')
      assert.equal(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)"), true)
    }
    await close()
    await waitUntil('document.activeElement === window.lastPoint')
    operation = 'source update after close and reselection'
    const reselected = { ...known, success_rate_pct: 0, avg_runtime_ms: 456 }
    await refresh([reselected, unknown])
    await waitUntil(`document.querySelector(${JSON.stringify(scope + ' details')})?.textContent.includes('fixture-excavator')`)
    await open('fixture-unknown 2', ['Missing observation', 'Missing observation', '0', '0'])
    await close()
    await open('fixture-excavator 10', ['0', '456', '8', '9'])
    await command('Emulation.setDeviceMetricsOverride', { width: 375, height: 1000, deviceScaleFactor: 1, mobile: false })
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true)
    await capture('row-detail-reselected-zero-375')
    await close()
    await waitUntil('document.activeElement === window.lastPoint')
    operation = 'removed selection and empty source remain explicit inside the open modal'
    await open('fixture-excavator 10', ['0', '456', '8', '9'])
    await refresh([unknown])
    await waitUntil("document.querySelector('[role=dialog] [data-state=unavailable]')")
    assert.equal(await evaluate("document.querySelector('[role=dialog] table') === null"), true)
    await capture('row-detail-removed')
    await refresh([])
    await waitUntil("document.querySelector('[role=dialog] [data-state=unavailable]')")
    await capture('row-detail-empty-source')
    await refresh([known, unknown])
    await waitUntil("document.querySelector('[role=dialog] tbody')?.textContent.includes('125000')")
    await close()
    operation = 'summary, observation and dismissal use real keyboard input'
    await evaluate(`(() => { const details = document.querySelector(${JSON.stringify(scope + ' details')});
      details.open = false; details.querySelector('summary').focus(); })()`)
    await key('Enter')
    await waitUntil(`document.querySelector(${JSON.stringify(scope + ' details')}).open`)
    await key('Tab')
    assert.equal(await evaluate('document.activeElement.textContent'), 'fixture-excavator 10')
    await evaluate('void(window.detailKeyboardOrigin = document.activeElement)')
    await key('Enter')
    await waitUntil(selected)
    assert.deepEqual(await values(), ['75', '125000', '8', '9'])
    await capture('row-detail-keyboard-open-375')
    await close()
    await waitUntil('document.activeElement === window.detailKeyboardOrigin')
    assert.equal(await evaluate('document.activeElement.matches(":focus-visible")'), true)
    await capture('row-detail-keyboard-return-375')
    await command('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
    await waitUntil("document.querySelector('section[aria-label=\"Tool outcomes\"] canvas')?.width === document.querySelector('section[aria-label=\"Tool outcomes\"] .cortex-chart')?.clientWidth")
    await chartProbe('section[aria-label="Tool outcomes"]', 'return true;')
    writeFileSync(paths.joinPath(evidence, 'row-detail-regression.json'), JSON.stringify({
      rawMissing, updated, reselected, repeatedAlternating: true, liveRefresh: true,
      removedAndEmpty: true, keyboardEnterTabEscape: true, focusReturn: true, extraDetailRequests: 0,
    }, null, 2))
    logger.log('Row detail regressions verified: repeated, alternating, null, absent, open refresh, reselection, removal, empty, keyboard and focus; evidence=' + evidence, 'success')
  } catch (error) {
    throw new Error('Row detail regression failed: operation=' + operation + ', evidence=' + evidence + ', error=' + error.stack, { cause: error })
  }
}
