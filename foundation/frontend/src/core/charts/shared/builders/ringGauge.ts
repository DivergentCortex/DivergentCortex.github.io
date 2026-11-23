import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

export interface GaugeSlot {
  id: string
  label: string
  center: [string, string]
  radius: string
}

export function ringGauge<Row extends object>(input: PlotInput<Row>, slots: readonly GaugeSlot[]): EChartsOption {
  const { rows, columns, units } = input
  const layout = rows.map(row => {
    const slot = slots.find(slot => slot.id === String(row[columns.category]))
    if (!slot) throw new Error('No gauge slot configured for ' + String(row[columns.category]))
    return slot
  })
  return {
    // GaugeSeries assigns its value coordinate positionally, ignoring encode in this library version.
    dataset: rows.map(row => ({ source: [row] as Record<string, unknown>[],
      dimensions: [{ name: columns.value, type: 'float' }, { name: columns.category, type: 'ordinal' }],
    })),
    title: layout.map(slot => ({ text: slot.label, left: slot.center[0], top: '82%', textAlign: 'center' })),
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    series: rows.map((row, datasetIndex) => {
      const slot = layout[datasetIndex]
      return { type: 'gauge', name: slot.id, datasetIndex, center: slot.center, radius: slot.radius,
        min: 0, max: 100, startAngle: 220, endAngle: -40,
        pointer: { show: false }, progress: { show: row[columns.value] != null, roundCap: true },
        axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false }, title: { show: false },
        detail: { show: true, valueAnimation: false, formatter: () => row[columns.value] == null ?
          'Missing' : String(row[columns.valueText ?? columns.value]) + ' ' + units },
      }
    }),
  }
}
