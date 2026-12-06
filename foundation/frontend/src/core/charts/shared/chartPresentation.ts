import type { EChartsOption } from 'echarts'
import type { chartTheme } from './chartTheme'
import { chartLabel } from './chartLabels'

/** Bind paint and title clearance; data, datasets and encodings remain untouched. */
export function chartPresentation(option: EChartsOption, theme: ReturnType<typeof chartTheme>): EChartsOption {
  const series = Array.isArray(option.series) ? option.series : option.series ? [option.series] : []
  const grids = Array.isArray(option.grid) ? option.grid : option.grid ? [option.grid] : undefined
  const legends = Array.isArray(option.legend) ? option.legend : option.legend ? [option.legend] : undefined
  const legendKind = series.some(entry => entry.type === 'pie') ? 'category' : 'series'
  return { ...option,
    ...(legends && { legend: legends.map(legend => ({ ...legend,
      formatter: legend.formatter ?? ((value: unknown) => chartLabel(value, legendKind)),
    })) }),
    ...(grids && { grid: grids.map(grid => ({ ...grid, top: theme.grid.top })) }), series: series.map((entry, index) => {
    const selectable = { ...entry, selectedMode: 'single' as const }
    if (entry.type !== 'line' || !entry.areaStyle) return selectable
    return { ...selectable, areaStyle: { ...entry.areaStyle, color: {
      type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
      colorStops: [{ offset: 0, color: theme.color[index] ?? theme.color[3] },
        { offset: 1, color: 'transparent' }],
    } } }
  }) }
}
