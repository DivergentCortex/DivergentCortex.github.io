import assert from 'node:assert/strict'
import { test as registerTest } from 'node:test'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import logger from '../../../../_modules/js/jslogger/index.js'
import paths from '../../../../_modules/js/jspaths/index.js'
import { verifyActivityChartUnits } from './activityChartUnits.checks.mjs'

const [frontend, evidence] = process.argv.slice(2)
logger.init_log(paths.joinPath(evidence, 'logs', 'test.charts.unit.log'))
logger.log('Chart unit verification requested: frontend=' + frontend, 'info')
let server
async function test(name, verify) {
  await registerTest(name, async () => {
    logger.log('Chart assertion requested: case=' + name + ', frontend=' + frontend + ', evidence=' + evidence, 'verbose')
    try {
      await verify()
      logger.log('Chart assertion verified: case=' + name + ', evidence=' + evidence, 'verbose')
    } catch (error) {
      logger.log('Chart assertion failed: case=' + name + ', frontend=' + frontend + ', evidence=' + evidence + ', error=' + error.stack, 'error')
      process.exitCode = 1
      throw error
    }
  })
}
try {
  server = await createServer({ root: frontend, configFile: false, plugins: [react()],
    resolve: { alias: { '@modules': new URL('../../../../_modules/ts', import.meta.url).pathname } },
    cacheDir: paths.joinPath(evidence, 'vite-unit'), optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true }, appType: 'custom' })
  logger.log('Chart unit server ready: frontend=' + frontend + ', evidence=' + evidence, 'verbose')
  const { chartOptions } = await server.ssrLoadModule('/src/core/charts/stacked-bar-drill/options.ts')
  const { chartOptions: sharedOptions } = await server.ssrLoadModule('/src/core/charts/shared/chartOptions.ts')
  await test('promoted plot dispatch preserves existing geometry and adds raw stacked area', () => {
    const rows = [{ bucket: 'day-a', provider: 'a', total_tokens: 0 },
      { bucket: 'day-a', provider: 'b', total_tokens: 40 },
      { bucket: 'day-b', provider: 'a', total_tokens: null }]
    const input = { rows, columns: { category: 'bucket', series: 'provider', value: 'total_tokens' }, units: 'tokens',
      series: [{ id: 'a', label: 'Same' }, { id: 'b', label: 'Same' }] }
    assert.equal(chartOptions, sharedOptions, 'Compatibility import must resolve to the single shared dispatcher')
    const option = sharedOptions('stackedArea', input)
    assert.equal(option.dataset[0].source, rows)
    assert.deepEqual(option.xAxis.data, ['day-a', 'day-b'])
    assert.deepEqual(option.dataset[1].transform.config, { dimension: 'provider', '=': 'a' })
    assert.deepEqual(option.series.map(entry => entry.name), ['a', 'b'])
    assert.equal(option.legend.formatter('a'), 'Same')
    assert.equal(option.legend.formatter('b'), 'Same')
    assert.equal(option.series[0].connectNulls, false)
    assert.equal(option.series[0].showSymbol, false)
    assert.equal(option.series[0].encode.x, 'bucket')
    assert.equal(option.series[0].encode.y, 'total_tokens')
    assert.equal(option.series[0].stack, 'observations')
    assert.equal(rows[0].total_tokens, 0)
    assert.equal(rows[2].total_tokens, null)
  })
  await test('presentation preserves exact data and encodings while binding distinct falloff', async () => {
    const { chartPresentation } = await server.ssrLoadModule('/src/core/charts/shared/chartPresentation.ts')
    const rows = [{ bucket: 'a', provider: 'one', total_tokens: 0 },
      { bucket: 'b', provider: 'two', total_tokens: null }]
    const columns = { category: 'bucket', series: 'provider', value: 'total_tokens' }
    const option = sharedOptions('stackedArea', { rows, columns, units: 'tokens',
      series: [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }] })
    const before = JSON.stringify(option)
    const painted = chartPresentation(option, { color: ['first', 'second', 'third', 'fourth'], grid: { top: 29 } })
    assert.equal(JSON.stringify(option), before)
    assert.equal(painted.dataset, option.dataset)
    assert.equal(painted.dataset[0].source, rows)
    assert.equal(painted.xAxis, option.xAxis)
    assert.equal(painted.yAxis, option.yAxis)
    for (const [index, entry] of painted.series.entries()) {
      assert.equal(entry.encode, option.series[index].encode)
      assert.equal(entry.data, option.series[index].data)
      assert.equal(entry.stack, option.series[index].stack)
      assert.equal(entry.areaStyle.color.colorStops[1].color, 'transparent')
    }
    assert.notEqual(painted.series[0].areaStyle.color.colorStops[0].color, painted.series[1].areaStyle.color.colorStops[0].color)
    assert.equal(painted.grid[0].top, 29)
    assert.equal(rows[0].total_tokens, 0)
    assert.equal(rows[1].total_tokens, null)
  })
  const { chartTheme } = await server.ssrLoadModule('/src/core/charts/shared/chartTheme.ts')
  const { selectCoordinates, drillSource } = await server.ssrLoadModule('/src/core/charts/shared/useDrill.ts')
  const { ContentState } = await server.ssrLoadModule('/src/core/components/ContentState.tsx')
  const { HelpDisclosure } = await server.ssrLoadModule('/src/core/components/HelpDisclosure.tsx')
  const { Dialog } = await server.ssrLoadModule('/src/core/components/Dialog.tsx')
  const { tooltipSurface } = await server.ssrLoadModule('/src/core/components/Tooltip.tsx')
  await test('CSS tokens own palette, axes and fonts', () => {
    const dimensions = { '--cortex-chart-layer-opacity': '.32', '--cortex-chart-receded-opacity': '.25',
      '--cortex-hairline': '1px', '--cortex-stripe': '2px', '--cortex-space-sm': '8px',
      '--cortex-space-md': '16px', '--cortex-glow-compact': '10px', '--cortex-glow-size': '20px' }
    globalThis.getComputedStyle = () => ({ fontSize: '13px', getPropertyValue: name => dimensions[name] ?? 'token:' + name })
    globalThis.matchMedia = () => ({ matches: false })
    const pigments = {
      'token:--cortex-series-1': [1, 0, 0, 255], 'token:--cortex-series-2': [2, 0, 0, 255],
      'token:--cortex-series-3': [3, 0, 0, 255], 'token:--cortex-series-4': [4, 0, 0, 255],
      'token:--cortex-steel-bright': [5, 0, 0, 255],
    }
    globalThis.document = { createElement: () => ({ getContext: () => ({
      fillStyle: '', clearRect() {}, fillRect() {},
      getImageData() { return { data: pigments[this.fillStyle] ?? [0, 0, 0, 255] } },
    }) }) }
    const theme = chartTheme({})
    assert.deepEqual(theme.color, ['rgba(1,0,0,1)', 'rgba(2,0,0,1)', 'rgba(3,0,0,1)', 'rgba(4,0,0,1)'])
    assert.equal(theme.textStyle.fontFamily, 'token:--cortex-font-mono')
    assert.equal(theme.textStyle.fontSize, 13)
    assert.equal(theme.categoryAxis.axisLabel.color, 'rgba(5,0,0,1)')
    assert.equal(theme.categoryAxis.axisLabel.formatter(null), 'Missing category')
    assert.equal(theme.legend.formatter(null), 'Missing series')
    assert.equal(theme.legend.formatter('null'), 'null')
    for (const family of ['pie', 'gauge']) {
      assert.equal(theme[family].itemStyle.borderColor, 'rgba(0,0,0,1)')
      assert.equal(theme[family].itemStyle.opacity, 1)
      assert.equal(theme[family].itemStyle.shadowBlur, 10)
      assert.equal(theme[family].blur.itemStyle.opacity, .25)
      assert.equal(theme[family].emphasis.itemStyle.opacity, 1)
      assert.equal(theme[family].select.itemStyle.opacity, 1)
      assert.equal(theme[family].label?.fontFamily ?? theme[family].detail.fontFamily, 'token:--cortex-font-mono')
    }
    assert.deepEqual(theme.pie.color, ['rgba(1,0,0,0.32)', 'rgba(2,0,0,0.32)', 'rgba(3,0,0,0.32)', 'rgba(4,0,0,0.32)'])
    assert.equal(theme.gauge.colorBy, 'series')
    assert.equal(theme.gauge.detail.fontSize, 13)
    globalThis.matchMedia = () => ({ matches: true })
    const contrastTheme = chartTheme({})
    for (const family of ['pie', 'gauge']) {
      assert.equal(contrastTheme[family].itemStyle.opacity, 1)
      assert.equal(contrastTheme[family].itemStyle.shadowBlur, 0)
      assert.equal(contrastTheme[family].blur.itemStyle.opacity, 1)
    }
    delete globalThis.document
    delete globalThis.matchMedia
  })
  await test('plots retain SQL keys, rows, missing values and server ordering', () => {
    const rows = [{ local_date: '2026-10-01', provider: 'alpha', total_tokens: 8 },
      { local_date: '2026-10-02', provider: 'beta', total_tokens: null }]
    const columns = { category: 'local_date', series: 'provider', value: 'total_tokens' }
    const option = chartOptions('stackedBars', { rows, columns, units: 'tokens',
      series: [{ id: 'alpha', label: 'Alpha' }, { id: 'beta', label: 'Beta' }] })
    assert.equal(option.dataset[0].source, rows)
    assert.deepEqual(option.dataset[1].transform.config, { dimension: 'provider', '=': 'alpha' })
    assert.equal(option.series[0].encode.x, 'total_tokens')
    assert.equal(option.series[0].encode.y, 'local_date')
    assert.deepEqual(option.yAxis.data, ['2026-10-01', '2026-10-02'])
    for (const plot of ['bars', 'areaLine']) {
      const detail = chartOptions(plot, { rows, columns, units: 'tokens' })
      assert.equal(detail.dataset.source, rows)
      assert.equal(detail.series.length, 1)
    }
    assert.equal(chartOptions('areaLine', { rows, columns, units: 'tokens' }).series[0].connectNulls, false)
  })
  await test('independent columns preserve duplicate labels, unknown series and measured zero', () => {
    const rows = [
      { period: 'p1', engine: 'a', amount: 0, amount_text: 'Measured zero' },
      { period: 'p1', engine: 'b', amount: null, amount_text: 'Not observed' },
      { period: 'p2', engine: 'unmapped', amount: 9, amount_text: '9 units' },
    ]
    const columns = { category: 'period', series: 'engine', value: 'amount', valueText: 'amount_text' }
    const option = chartOptions('stackedBars', { rows, columns, units: 'units',
      series: [{ id: 'a', label: 'Same' }, { id: 'b', label: 'Same' }] })
    assert.equal(option.dataset[0].source, rows)
    assert.deepEqual(option.series.map(series => series.datasetId), ['series:a', 'series:b', 'series:unmapped'])
    assert.deepEqual(option.series.map(series => series.name), ['a', 'b', 'unmapped'])
    assert.equal(option.legend.formatter('a'), 'Same')
    assert.equal(option.legend.formatter('b'), 'Same')
    assert.equal(rows[0].amount, 0)
    assert.equal(rows[1].amount, null)
    assert.equal(option.dataset.length, 4)
  })
  await test('point bridge retains literal multiple keys and scopes each level separately', () => {
    const first = selectCoordinates({ local_date: '2026-10-01', provider: 'alpha', total_tokens: 8 },
      ['local_date', 'provider', 'total_tokens'])
    const frames = [first, { exact_model: 'm&one' }, { local_date: '2026-10-02' }]
    assert.equal(drillSource('/models', [first], ['local_date', 'provider']), '/models?local_date=2026-10-01&provider=alpha')
    assert.equal(drillSource('/daily', frames, ['exact_model'], { from: '2026-09-01', to: '2026-10-31' }),
      '/daily?from=2026-09-01&to=2026-10-31&exact_model=m%26one')
    assert.equal(drillSource('/hourly', frames, ['exact_model', 'local_date']),
      '/hourly?exact_model=m%26one&local_date=2026-10-02')
    assert.equal(first.local_date, '2026-10-01')
    assert.equal(drillSource('/models', [{}], ['provider']), null)
    assert.equal(drillSource('/models', [{ provider: null }], ['provider']), null)
  })
  await test('global content states expose honest text, semantics and recovery', () => {
    for (const status of ['loading', 'empty', 'error', 'unavailable', 'stale', 'unknown']) {
      const html = renderToStaticMarkup(createElement(ContentState, { status, detail: 'Evidence detail', onRetry() {} }))
      assert.ok(html.includes('data-state="' + status + '"'))
      assert.ok(html.includes(status === 'error' ? 'role="alert"' : 'role="status"'))
      assert.equal(html.includes('>Retry<'), status !== 'loading')
    }
    const help = renderToStaticMarkup(createElement(HelpDisclosure, { text: 'Context' }))
    assert.ok(help.includes('aria-expanded="false"'))
    assert.ok(!help.includes('>Context<'))
    assert.equal(renderToStaticMarkup(createElement(Dialog, { open: false, title: 'Closed', onClose() {} })), '')
  })
  await test('tooltip surface treats source strings as text, not markup', () => {
    globalThis.document = { createElement: () => ({ children: [], append(child) { this.children.push(child) } }) }
    const surface = tooltipSurface(['<img src=x onerror=alert(1)>', '0 tokens'])
    assert.equal(surface.className, 'cortex-tooltip')
    assert.equal(surface.children[0].textContent, '<img src=x onerror=alert(1)>')
    assert.equal(surface.children[1].textContent, '0 tokens')
    delete globalThis.document
  })
  await test('missing category and series remain explicit in observations, accessible description and safe tooltip', async () => {
    const { ChartCanvas } = await server.ssrLoadModule('/src/core/charts/shared/ChartCanvas.tsx')
    const { chartTooltip } = await server.ssrLoadModule('/src/core/charts/shared/tooltip.ts')
    const columns = { category: 'tool_status', series: 'provider', value: 'count' }
    const rows = [{ tool_status: null, provider: null, count: 0 },
      { tool_status: 'null', provider: 'null', count: null }]
    const before = JSON.stringify(rows)
    const { chartPresentation } = await server.ssrLoadModule('/src/core/charts/shared/chartPresentation.ts')
    for (const [type, kind] of [['pie', 'category'], ['line', 'series']]) {
      const option = { dataset: { source: rows }, legend: {}, series: [{ type }] }
      const painted = chartPresentation(option, { grid: { top: 0 } })
      assert.equal(painted.legend[0].formatter(null), 'Missing ' + kind)
      assert.equal(painted.legend[0].formatter(undefined), 'Missing ' + kind)
      assert.equal(painted.legend[0].formatter('null'), 'null')
      assert.equal(painted.dataset.source, rows)
    }
    const html = renderToStaticMarkup(createElement(ChartCanvas, { option: {}, rows, columns, label: 'Tool outcomes' }))
    for (const reading of ['>Missing category<', '>Missing series<', '>0<', '>null<', '>not reported<', '>tool status<']) {
      assert.ok(html.includes(reading), reading)
    }
    const list = /aria-label="Chart data for Tool outcomes" aria-controls="([^"]+)"/.exec(html)?.[1]
    assert.ok(list && html.includes('<div id="' + list + '"'))
    globalThis.document = { createElement: () => ({ children: [], append(child) { this.children.push(child) } }) }
    try {
      const tooltip = chartTooltip(columns, 'calls')
      assert.equal(tooltip({ data: rows[0] }).children[0].textContent, 'Missing category Missing series 0 calls')
      assert.equal(tooltip({ data: rows[1] }).children[0].textContent, 'null null not reported')
      assert.equal(tooltip({ data: { tool_status: undefined, provider: undefined, count: undefined } }).children[0].textContent,
        'Missing category Missing series not reported')
      assert.equal(chartTooltip(columns, 'USD')({ data: { ...rows[0], count: 1336.5 } }).children[0].textContent,
        'Missing category Missing series $1,336.50')
      assert.equal(JSON.stringify(rows), before)
    } finally { delete globalThis.document }
  })
  await test('chart data uses one icon-only disclosure and preserves flow links', async () => {
    const { ChartObservations } = await server.ssrLoadModule('/src/core/charts/shared/ChartObservations.tsx')
    const { ChartCanvas } = await server.ssrLoadModule('/src/core/charts/shared/ChartCanvas.tsx')
    const { Sankey } = await server.ssrLoadModule('/src/core/charts/sankey/Sankey.tsx')
    const rows = [{ name: 'input', value: 0 }, { name: 'output', value: 5 }]
    const links = [{ source: 'input', target: 'output', value: 0 }]
    const disclosure = renderToStaticMarkup(createElement(ChartObservations, {
      title: 'Evidence', children: createElement('li', {}, 'Literal evidence'),
    }))
    assert.match(disclosure, /<summary aria-label="Evidence" aria-controls="([^"]+)"/)
    assert.ok(disclosure.includes('aria-label="Evidence" tabindex="0"><li>Literal evidence</li></div>'))
    assert.ok(!disclosure.includes('>Evidence</summary>'))
    const canvas = renderToStaticMarkup(createElement(ChartCanvas, {
      option: {}, rows, columns: { category: 'name', value: 'value' }, label: 'Observations',
    }))
    assert.ok(canvas.includes('<summary aria-label="Chart data for Observations"'))
    assert.ok(!canvas.includes('Observations and keyboard selection'))
    const flow = renderToStaticMarkup(createElement(Sankey, { rows, links, label: 'Flow evidence' }))
    assert.equal(flow.match(/class="cortex-chart-observations"/g).length, 2)
    assert.ok(flow.includes('<summary aria-label="Flow connections"'))
    for (const reading of ['>from<', '>to<', '>tokens<', '>input<', '>output<', '>0<']) assert.ok(flow.includes(reading), flow)
    assert.deepEqual(links, [{ source: 'input', target: 'output', value: 0 }])
  })
  await test('row detail keeps identity-only keyboard selection and delegates close and focus return to Dialog', async () => {
    const { RowDetailDrillChart } = await server.ssrLoadModule('/src/core/charts/row-detail-drill/RowDetailDrillChart.tsx')
    const { ChartCanvas } = await server.ssrLoadModule('/src/core/charts/shared/ChartCanvas.tsx')
    const props = { title: 'Dispatch', units: 'calls', source: '/dispatch',
      columns: { category: 'agent_type', value: 'dispatch_count' },
      detail: { title: 'Detail', fields: [{ column: 'rate', label: 'Rate' }] } }
    const chart = RowDetailDrillChart(props)
    assert.deepEqual(chart.props.selectionKeys, ['agent_type'])
    assert.equal(chart.props.detail, props.detail)
    assert.equal(chart.props.source, props.source)
    const markup = renderToStaticMarkup(createElement(ChartCanvas, {
      option: {}, rows: [{ agent_type: 'first', dispatch_count: 0 }],
      columns: props.columns, label: 'Dispatch', onSelect() {},
    }))
    assert.ok(markup.includes('type="button"') && markup.includes('aria-label="Open first, 0"'))
    const { DrillModal } = await server.ssrLoadModule('/src/core/charts/shared/DrillModal.tsx')
    const returnFocus = { current: null }
    const onClose = () => {}
    const onBack = () => {}
    const root = DrillModal({ title: 'Detail', frames: [{ agent_type: 'first' }],
      onClose, onBack, returnFocus, children: 'Evidence' })
    assert.equal(root.type, Dialog)
    assert.equal(root.props.onClose, onClose)
    assert.equal(root.props.returnFocus, returnFocus)
  })
  await test('line pie and donut preserve supplied observations and existing family defaults', async () => {
    const rows = [{ category: 'first', amount: 0 }, { category: 'second', amount: 8 }, { category: 'missing', amount: null }]
    const input = { rows, columns: { category: 'category', value: 'amount' }, units: 'calls' }
    const { chartSizing } = await server.ssrLoadModule('/src/core/charts/shared/chartOptions.ts')
    const line = sharedOptions('line', input)
    const area = sharedOptions('areaLine', input)
    assert.equal(line.dataset.source, rows)
    assert.equal(line.series[0].areaStyle.opacity, 0, 'Inherited theme must not fill a plain line')
    assert.deepEqual(area.series[0].areaStyle, {})
    assert.deepEqual(line.series[0].encode, area.series[0].encode)
    assert.equal(line.series[0].connectNulls, false)
    assert.equal(chartSizing.line, 'trend')
    for (const plot of ['pie', 'donut', 'rose']) {
      const option = sharedOptions(plot, input)
      assert.equal(option.dataset.source, rows)
      assert.equal(option.series[0].type, 'pie')
      assert.equal(option.series[0].roseType, plot === 'rose' ? 'area' : undefined)
      assert.deepEqual(option.series[0].radius, [plot === 'pie' ? '0%' : '26%', '80%'])
      assert.equal(option.series[0].encode.value, 'amount')
      assert.equal(option.series[0].stillShowZeroSum, false)
      assert.equal(chartSizing[plot], 'composition')
    }
    assert.deepEqual(rows, [{ category: 'first', amount: 0 }, { category: 'second', amount: 8 }, { category: 'missing', amount: null }])
  })
  await test('static wrappers retain their zero-level observations with configured drill entry', async () => {
    for (const [path, name, props] of [
      ['streamgraph/Streamgraph', 'Streamgraph', { rows: [['2026-10-01', 0, 'model']] }],
      ['calendar-heatmap/CalendarHeatmap', 'CalendarHeatmap', { rows: [['2026-10-01', 0]], range: ['2026-10-01', '2026-10-31'], maximum: 8 }],
      ['sankey/Sankey', 'Sankey', { rows: [{ name: 'first', value: 0 }], links: [] }],
    ]) {
      const module = await server.ssrLoadModule('/src/core/charts/' + path + '.tsx')
      const html = renderToStaticMarkup(createElement(module[name], { ...props, label: name,
        drill: { selectionKeys: [], levels: [] } }))
      assert.ok(html.includes('<summary aria-label="Chart data for ' + name + '"'))
      assert.ok(!html.includes('<button'), 'Zero levels introduce no drill control')
      assert.ok(!html.includes('role="dialog"'))
    }
  })
  await verifyActivityChartUnits({ server, test, sharedOptions })
} catch (error) {
  logger.log('Chart unit verification failed: frontend=' + frontend + ', evidence=' + evidence + ', error=' + error.stack, 'error')
  process.stderr.write(error.stack + '\n')
  process.exitCode = 1
} finally {
  if (server) {
    logger.log('Chart unit server disposal requested: frontend=' + frontend + ', evidence=' + evidence, 'verbose')
    try {
      await server.close()
      logger.log('Chart unit server disposed: frontend=' + frontend + ', evidence=' + evidence, 'verbose')
    } catch (error) {
      logger.log('Chart unit server disposal failed: frontend=' + frontend + ', evidence=' + evidence + ', error=' + error.stack, 'error')
      process.stderr.write(error.stack + '\n')
      process.exitCode = 1
    }
  }
}
if (!process.exitCode) logger.log('Chart unit verification and disposal passed: frontend=' + frontend + ', evidence=' + evidence, 'success')
