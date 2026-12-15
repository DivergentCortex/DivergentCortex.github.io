import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm'
import logger from '../../../../_modules/js/jslogger/index.js'
import paths from '../../../../_modules/js/jspaths/index.js'

const [frontend, evidence] = process.argv.slice(2)
const logTarget = paths.joinPath(evidence, 'logs', 'test.charts.lifecycle.log')
logger.init_log(logTarget)
logger.log('Chart lifecycle fault tests requested: frontend=' + frontend + ', evidence=' + evidence, 'info')

// Only these current runner dependencies may cross the fault-injection boundary.
const dependencyLoaders = {
  'node:assert/strict': () => import('node:assert/strict'),
  'node:test': () => import('node:test'),
  'node:fs': () => import('node:fs'),
  vite: () => import('vite'),
  '@vitejs/plugin-react': () => import('@vitejs/plugin-react'),
  react: () => import('react'),
  'react-dom/server': () => import('react-dom/server'),
  '../../../../_modules/js/jslogger/index.js': () => import('../../../../_modules/js/jslogger/index.js'),
  '../../../../_modules/js/jspaths/index.js': () => import('../../../../_modules/js/jspaths/index.js'),
  './monitorChart.checks.mjs': () => import('../e2e/monitorChart.checks.mjs'),
  './activityChart.checks.mjs': () => import('../e2e/activityChart.checks.mjs'),
  './activityChartUnits.checks.mjs': () => import('./activityChartUnits.checks.mjs'),
  './chartFamily.checks.mjs': () => import('../e2e/chartFamily.checks.mjs'),
  './foundationVisual.checks.mjs': () => import('../e2e/foundationVisual.checks.mjs'),
  './layoutScalability.checks.mjs': () => import('../e2e/layoutScalability.checks.mjs'),
  './portalControls.checks.mjs': () => import('../e2e/portalControls.checks.mjs'),
}

// Evaluate the exact in-place runner source with faulting dependencies, not rewritten copies.
async function exercise(file, name, dependencies, globals = {}, browser = false) {
  const target = paths.joinPath(evidence, name)
  const source = paths.joinPath(frontend, 'tests', file)
  const stderr = []
  const processState = {
    argv: file === 'e2e/cinematic.driver.mjs' ? ['node', source, 'http://debug', 'http://consumer', target, 'fixture-axe'] :
      browser ? ['node', source, 'http://debug', 'http://consumer', '/chart', '/api/chart/', 'http://fixture', target, 'live'] :
        ['node', source, frontend, target],
    stderr: { write: value => stderr.push(value) },
  }
  let operation = 'read source'
  let evidencePath = paths.joinPath(target, 'logs')
  logger.init_log(logTarget)
  logger.log('Chart lifecycle scenario requested: scenario=' + name + ', source=' + source + ', evidence=' + target, 'verbose')
  try {
    const sourceText = readFileSync(source, 'utf8')
    const context = createContext({
      process: processState, Buffer, URL, WebSocket, setTimeout, clearTimeout, performance, queueMicrotask,
      ...globals,
    })
    operation = 'link module'
    const module = new SourceTextModule(sourceText, { context, identifier: source,
      initializeImportMeta: meta => { meta.url = pathToFileURL(source).href } })
    await module.link(async specifier => {
      if (!Object.hasOwn(dependencyLoaders, specifier)) {
        throw new Error('Unregistered chart test dependency: specifier=' + specifier +
          ', scenario=' + name + ', source=' + source + ', evidence=' + target)
      }
      const namespace = dependencies[specifier] ?? await dependencyLoaders[specifier]()
      return new SyntheticModule(Object.keys(namespace), function () {
        for (const [key, value] of Object.entries(namespace)) this.setExport(key, value)
      }, { context })
    })
    operation = 'evaluate module'
    await module.evaluate()
    operation = 'verify runner outcome'
    assert.equal(processState.exitCode, 1)
    assert.ok(stderr.length)
    operation = 'read evidence'
    const files = readdirSync(evidencePath).filter(file => file.endsWith('.log'))
    assert.ok(files.length, 'Runner must produce persistent log evidence')
    const records = []
    for (const file of files) {
      evidencePath = paths.joinPath(target, 'logs', file)
      records.push(readFileSync(evidencePath, 'utf8'))
    }
    const logs = records.join('\n')
    assert.ok(logs.includes('type="3"'), 'Runner must persist an error record')
    logger.init_log(logTarget)
    logger.log('Chart lifecycle scenario verified: scenario=' + name + ', source=' + source +
      ', evidence=' + target + ', files=' + files.length + ', exit=' + processState.exitCode, 'verbose')
    return logs
  } catch (error) {
    const failure = new Error('Chart lifecycle scenario failed: operation=' + operation + ', scenario=' + name +
      ', source=' + source + ', evidence=' + evidencePath + ', error=' + error.stack, { cause: error })
    failure.code = error.code
    throw failure
  } finally {
    logger.init_log(logTarget)
  }
}

const verified = new Set()
await test('Vite startup failure is logged with targets and never reports success', async () => {
  const logs = await exercise('unit/chartUnits.driver.mjs', 'unit-start', {
    vite: { createServer: async () => { throw new Error('startup sentinel') } },
  })
  assert.ok(logs.includes('startup sentinel') && logs.includes('frontend=' + frontend))
  assert.ok(logs.includes('evidence='))
  assert.ok(!logs.includes('verification and disposal passed'))
  verified.add('unit-start')
})

await test('Vite cleanup failure retains verification and cleanup diagnostics', async () => {
  const logs = await exercise('unit/chartUnits.driver.mjs', 'unit-close', {
    vite: { createServer: async () => ({
      ssrLoadModule: async () => { throw new Error('verification sentinel') },
      close: async () => { throw new Error('disposal sentinel') },
    }) },
  })
  assert.ok(logs.includes('verification sentinel') && logs.includes('disposal sentinel'))
  assert.ok(logs.includes('Chart unit server disposal failed'))
  assert.ok(!logs.includes('verification and disposal passed'))
  let loads = 0
  const faultyOptions = () => { throw new Error('assertion sentinel') }
  const assertionLogs = await exercise('unit/chartUnits.driver.mjs', 'unit-assertion', {
    'node:test': { test: async (_name, verify) => {
      try { await verify() } catch (error) { assert.match(error.message, /assertion sentinel/) }
    } },
    vite: { createServer: async () => ({
      ssrLoadModule: async () => {
        if (++loads > 2) throw new Error('stop after assertion sentinel')
        return { chartOptions: faultyOptions }
      },
      close: async () => {},
    }) },
  })
  assert.ok(assertionLogs.includes('Chart assertion failed: case=promoted plot dispatch'))
  assert.ok(assertionLogs.includes('assertion sentinel') && assertionLogs.includes('type="3"'))
  assert.ok(!assertionLogs.includes('verification and disposal passed'))
  verified.add('unit-close')
})

await test('Browser target startup refusal reaches the persistent error record', async () => {
  const logs = await exercise('e2e/chartBrowser.driver.mjs', 'browser-start', {}, {
    fetch: async () => ({ ok: false, status: 503 }),
  }, true)
  assert.ok(logs.includes('operation=create target') && logs.includes('returned 503'))
  assert.ok(!logs.includes('flow and disposal verified'))
  verified.add('browser-start')
})

await test('Browser target teardown refusal fails a completed flow', async () => {
  class Socket {
    static OPEN = 1
    readyState = 1
    listeners = new Map()
    addEventListener(name, callback) {
      this.listeners.set(name, callback)
      if (name === 'open') queueMicrotask(callback)
    }
    removeEventListener(name) { this.listeners.delete(name) }
    close() { this.readyState = 3 }
    send(message) {
      const { id, method, params } = JSON.parse(message)
      const result = method === 'Runtime.evaluate' ? { result: { value: params.expression.startsWith('Boolean(') ? true : '<html/>' } } :
        method === 'Page.captureScreenshot' ? { data: Buffer.from('mock capture').toString('base64') } : {}
      queueMicrotask(() => this.listeners.get('message')({ data: JSON.stringify({ id, result }) }))
    }
  }
  const logs = await exercise('e2e/chartBrowser.driver.mjs', 'browser-close', { 'node:fs': { writeFileSync } }, {
    WebSocket: Socket,
    fetch: async url => url.includes('/json/new') ?
      { ok: true, json: async () => ({ id: 'owned-target', webSocketDebuggerUrl: 'ws://fixture' }) } :
      { ok: false, status: 503 },
  }, true)
  assert.ok(logs.includes('Chart target disposal failed') && logs.includes('target=owned-target'))
  assert.ok(logs.includes('returned 503') && !logs.includes('flow and disposal verified'))
  verified.add('browser-close')
})

await test('Lifecycle source, link, evaluation and evidence failures keep their context', async context => {
  context.plan(1)
  let operation = 'inject lifecycle boundary failures'
  try {
    for (const [scenario, file, dependencies, expected] of [
      ['source-fault', 'absent-chart-runner.mjs', {}, { code: 'ENOENT' }],
      ['link-fault', 'unit/chartUnits.driver.mjs', { vite: {} }, /does not provide an export named/],
      ['evaluation-fault', 'unit/chartUnits.driver.mjs', {
        '../../../../_modules/js/jslogger/index.js': { default: {
          init_log() { throw new Error('evaluation sentinel') },
        } },
      }, /evaluation sentinel/],
      ['evidence-fault', 'unit/chartUnits.driver.mjs', {
        '../../../../_modules/js/jslogger/index.js': { default: { init_log() {}, log() {} } },
        vite: { createServer: async () => { throw new Error('missing evidence sentinel') } },
      }, { code: 'ENOENT' }],
    ]) {
      operation = 'verify rejection ' + scenario
      await assert.rejects(exercise(file, scenario, dependencies), error => {
        if (expected instanceof RegExp) assert.match(error.message, expected)
        else assert.equal(error.code, expected.code)
        logger.init_log(logTarget)
        logger.log(error.message, 'error')
        return true
      })
    }
    operation = 'verify lifecycle error evidence'
    const logDir = paths.joinPath(evidence, 'logs')
    const records = readdirSync(logDir).filter(file => file.endsWith('.log'))
      .map(file => readFileSync(paths.joinPath(logDir, file), 'utf8')).join('\n')
    for (const [scenario, phase, file] of [
      ['source-fault', 'read source', 'absent-chart-runner.mjs'],
      ['link-fault', 'link module', 'unit/chartUnits.driver.mjs'],
      ['evaluation-fault', 'evaluate module', 'unit/chartUnits.driver.mjs'],
      ['evidence-fault', 'read evidence', 'unit/chartUnits.driver.mjs'],
    ]) {
      const matching = records.split('<![LOG[').filter(entry => entry.includes('operation=' + phase + ', scenario=' + scenario))
      assert.equal(matching.length, 1, 'Each injected failure must have exactly one record')
      const record = matching[0]
      assert.ok(record.includes('source=' + paths.joinPath(frontend, 'tests', file)))
      assert.ok(record.includes('evidence=' + paths.joinPath(evidence, scenario, 'logs')))
      assert.ok(record.includes('error=') && record.includes('type="3"'))
    }
    context.assert.ok(true)
    verified.add('lifecycle-boundaries')
  } catch (error) {
    logger.init_log(logTarget)
    logger.log('Chart lifecycle boundary verification failed: operation=' + operation +
      ', scenario=lifecycle-boundaries, source=' + paths.joinPath(frontend, 'tests', 'unit', 'chartLifecycle.driver.mjs') +
      ', evidence=' + evidence + ', error=' + error.stack, 'error')
    process.stderr.write(error.stack + '\n')
    process.exitCode = 1
  }
})

await test('Cinematic completed flows fail on target, socket and evidence teardown faults', async () => {
  class Socket {
    static OPEN = 1
    static CLOSED = 3
    readyState = 1
    listeners = new Map()
    addEventListener(name, callback) {
      this.listeners.set(name, callback)
      if (name === 'open') queueMicrotask(callback)
    }
    removeEventListener(name) { this.listeners.delete(name) }
    close() { this.readyState = 3; this.listeners.get('close')?.() }
    send(message) {
      const { id, method, params } = JSON.parse(message)
      let result = {}
      if (method === 'Network.enable') queueMicrotask(() => this.listeners.get('message')({ data: JSON.stringify({
        method: 'Network.responseReceived', params: { response: { url: 'http://consumer/echarts_core.js' } },
      }) }))
      if (method === 'Page.captureScreenshot') result = { data: Buffer.from('mock capture').toString('base64') }
      if (method === 'Runtime.evaluate') {
        const expression = params.expression
        let value = true
        if (expression.includes('data-state=error')) value = false
        else if (expression.includes('scrollHeight')) value = 1000
        else if (expression.includes('backgroundColor)')) value = ['rgba(0, 0, 0, 0)']
        else if (expression.includes('getLayerSeries')) value = [{ name: 'Model A', text: 'Model A', visible: true, contained: true }]
        else if (expression.includes('getInstanceByDom')) value = { x: 1, y: 1 }
        else if (expression.includes('window.visualMetrics')) value = { lcp: 1, cls: 0, interactions: [] }
        else if (expression.includes('backgroundImage')) value = 'none'
        else if (expression.includes('axe.run')) value = { violations: [], passes: 1 }
        else if (expression.includes('upperBackground')) value = { denseLabelRatio: 5, headingRatio: 8, inputEdgeRatio: 4 }
        else if (expression.includes('outerHTML') || expression.includes('innerText')) value = '<html/>'
        result = { result: { value } }
      }
      queueMicrotask(() => this.listeners.get('message')({ data: JSON.stringify({ id, result }) }))
    }
  }
  const fetchTarget = async url => url.includes('/json/new') ?
    { ok: true, json: async () => ({ id: 'cinematic-owned-target', webSocketDebuggerUrl: 'ws://fixture' }) } :
    { ok: true, status: 200 }
  for (const fault of ['target', 'socket', 'events']) {
    class FaultSocket extends Socket {
      close() { if (fault === 'socket') throw new Error('socket disposal sentinel'); super.close() }
    }
    const logs = await exercise('e2e/cinematic.driver.mjs', 'cinematic-' + fault, {
      './foundationVisual.checks.mjs': { verifyFoundationVisuals: async () => {} },
      './layoutScalability.checks.mjs': { verifyLayoutScalability: async () => {} },
      './portalControls.checks.mjs': { verifyPortalControls: async () => {} },
      'node:fs': { readFileSync: () => '', writeFileSync: (path, content) => {
        if (fault === 'events' && path.endsWith('/events.json')) throw new Error('event persistence sentinel')
        writeFileSync(path, content)
      } },
    }, { WebSocket: FaultSocket,
      setTimeout: (callback, delay) => setTimeout(callback, delay < 2000 ? 0 : delay),
      fetch: async url => fault === 'target' && url.includes('/json/close/') ?
        { ok: false, status: 503 } : fetchTarget(url) })
    const expected = { target: 'Cinematic target disposal failed', socket: 'Cinematic socket disposal failed',
      events: 'Cinematic event persistence failed' }[fault]
    assert.ok(logs.includes(expected), logs)
    assert.ok(!logs.includes('Cinematic browser failed:'), 'The mocked observations must complete before the injected teardown fault')
    assert.ok(!logs.includes('Cinematic browser flow and disposal verified'))
    if (fault === 'target') assert.ok(logs.includes('returned 503') && logs.includes('target=cinematic-owned-target'))
    if (fault === 'socket') assert.ok(logs.includes('socket disposal sentinel'))
    if (fault === 'events') assert.ok(logs.includes('event persistence sentinel') && logs.includes('/events.json'))
  }
  verified.add('cinematic-close')
})

logger.init_log(logTarget)
const missing = ['unit-start', 'unit-close', 'browser-start', 'browser-close', 'lifecycle-boundaries', 'cinematic-close']
  .filter(name => !verified.has(name))
if (missing.length) {
  logger.log('Chart lifecycle verification failed: scenarios=' + missing.join(',') +
    ', source=' + frontend + ', evidence=' + evidence, 'error')
  process.exitCode = 1
} else {
  logger.log('Chart lifecycle fault scenarios completed: cases=' + verified.size + ', evidence=' + evidence, 'success')
}
