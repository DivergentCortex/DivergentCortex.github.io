import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import logger from '../../../../_modules/js/jslogger/index.js'

export async function verifyActivityChartUnits({ server, test, sharedOptions }) {
  let operation = 'rose geometry'
  logger.log('Activity chart units requested', 'info')
  try {
    await test('rose preserves literal count rows and never fabricates an empty segment', () => {
      const rows = [{ block_type: 'tool_use', count: 8 }, { block_type: 'tool_result', count: 0 }]
      const columns = { category: 'block_type', value: 'count' }
      const option = sharedOptions('rose', { rows, columns, units: 'blocks' })
      assert.equal(option.dataset.source, rows)
      assert.equal(option.series[0].roseType, 'area')
      assert.deepEqual(option.series[0].encode, { value: 'count', itemName: 'block_type' })
      assert.equal(option.series[0].stillShowZeroSum, false)
      assert.deepEqual(sharedOptions('rose', { rows: [], columns, units: 'blocks' }).dataset.source, [])
    })
    operation = 'ring dataset contract'
    await test('rings preserve raw keys, zero, independent missing rates and validated slots', () => {
      const rows = [{ tool_status: 'success', rate_pct: null },
        { tool_status: 'error', rate_pct: 20 }, { tool_status: 'blocked', rate_pct: 0 }]
      const gaugeSlots = [
        { id: 'success', label: 'Success', center: ['16.7%', '50%'], radius: '27%' },
        { id: 'error', label: 'Error', center: ['50%', '50%'], radius: '27%' },
        { id: 'blocked', label: 'Blocked', center: ['83.3%', '50%'], radius: '27%' },
      ]
      const input = { rows, columns: { category: 'tool_status', value: 'rate_pct' }, units: '%', gaugeSlots }
      const option = sharedOptions('ringGauge', input)
      for (const [index, dataset] of option.dataset.entries()) {
        assert.equal(dataset.source[0], rows[index])
        assert.deepEqual(dataset.dimensions.map(dimension => dimension.name), ['rate_pct', 'tool_status'])
        assert.equal(option.series[index].datasetIndex, index)
      }
      assert.equal(option.series[0].detail.formatter(), 'Missing')
      assert.equal(option.series[0].progress.show, false)
      assert.equal(option.series[1].detail.formatter(), '20 %')
      assert.equal(option.series[2].detail.formatter(), '0 %')
      assert.equal(option.series[2].progress.show, true)
      assert.throws(() => sharedOptions('ringGauge', { ...input, gaugeSlots: [] }), /No gauge slot configured for success/)
    })
    operation = 'numeric composition'
    const { ChartMetrics } = await server.ssrLoadModule('/src/core/charts/shared/ChartMetrics.tsx')
    const { ChartDrillModal } = await server.ssrLoadModule('/src/core/charts/shared/ChartDrillModal.tsx')
    const fields = [{ column: 'success_rate_pct', label: 'Success rate', units: '%' },
      { column: 'avg_runtime_ms', label: 'Average runtime', units: 'ms' }]
    const row = Object.freeze({ agent_type: 'fixture-agent', success_rate_pct: 0, avg_runtime_ms: null })
    const missing = Object.freeze({ agent_type: 'fixture-missing', success_rate_pct: null })
    const returnFocus = { current: null }
    const close = () => {}
    const inspect = (coordinate, rows, error) => ChartDrillModal({
      levels: [], frames: [coordinate], units: 'calls', detailRows: rows, detailError: error,
      detail: { title: 'Selected detail', fields }, returnFocus, advance() {}, back() {}, close,
    })
    await test('cached numeric detail preserves absent, null, zero and literal values without mutation', () => {
      for (const selected of [row, missing, { agent_type: 'literal', success_rate_pct: 'null', avg_runtime_ms: '' }]) {
        const before = { ...selected }
        const modal = inspect({ agent_type: selected.agent_type }, [selected])
        const metrics = modal.props.children[1]
        assert.equal(metrics.type, ChartMetrics)
        assert.equal(metrics.props.row, selected)
        const html = renderToStaticMarkup(metrics)
        assert.ok(html.includes('>%<') && html.includes('>ms<'))
        if (selected === row) assert.ok(html.includes('>0<') && html.includes('Missing observation'))
        if (selected === missing) assert.equal(html.match(/Missing observation/g).length, 2)
        if (selected.agent_type === 'literal') assert.ok(html.includes('>null<') && !html.includes('Missing observation'))
        assert.deepEqual(selected, before)
        assert.equal(Object.hasOwn(missing, 'avg_runtime_ms'), false)
      }
    })
    await test('repeated and alternating identity selection resolves only the current source row', () => {
      const updated = Object.freeze({ ...row, success_rate_pct: 90, avg_runtime_ms: 450 })
      for (const [coordinate, rows, expected] of [
        [{ agent_type: row.agent_type }, [row, missing], row],
        [{ agent_type: row.agent_type }, [row, missing], row],
        [{ agent_type: missing.agent_type }, [row, missing], missing],
        [{ agent_type: row.agent_type }, [missing, updated], updated],
        [{ agent_type: missing.agent_type }, [updated, missing], missing],
        [{ agent_type: row.agent_type }, [missing, updated], updated],
      ]) {
        const modal = inspect(coordinate, rows)
        assert.equal(modal.props.children[1].props.row, expected)
        assert.deepEqual(modal.props.frames, [coordinate])
        assert.equal(modal.props.returnFocus, returnFocus)
        assert.equal(modal.props.onClose, close)
      }
    })
    await test('source removal, empty refresh and ambiguous identity fail closed; refresh failure is stale', () => {
      for (const rows of [[], [missing], [row, { ...row }]]) {
        const modal = inspect({ agent_type: row.agent_type }, rows)
        assert.equal(modal.props.children[1].props.status, 'unavailable')
        assert.ok(modal.props.children[1].props.detail.includes('current source'))
      }
      assert.equal(inspect({}, [row]).props.children[1].props.status, 'unavailable')
      const modal = inspect({ agent_type: row.agent_type }, [row], new Error('fixture refresh failed'))
      assert.equal(modal.props.children[0].props.status, 'stale')
      assert.ok(modal.props.children[0].props.detail.includes('fixture refresh failed'))
      assert.equal(modal.props.children[1].props.row, row)
    })
    assert.notEqual(process.exitCode, 1, 'Activity unit assertions must all pass before successful completion')
    logger.log('Activity chart units verified: cases=5', 'success')
  } catch (error) {
    throw new Error('Activity chart units failed: operation=' + operation + ', error=' + error.stack, { cause: error })
  }
}
