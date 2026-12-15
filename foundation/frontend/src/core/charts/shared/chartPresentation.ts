import type { EChartsOption } from 'echarts'
import type { chartTheme } from './chartTheme'
import { chartLabel } from './chartLabels'
import type { ChartCeiling, SeriesSlot } from './chartTypes'

/** Caller choices about paint: a rotated palette, each series keeping its own area fill, a capacity ceiling. */
export interface ChartPaint {
  seriesSlot?: SeriesSlot
  areaPaint?: 'series'
  ceiling?: ChartCeiling
}

/** Bind paint and title clearance; data, datasets and encodings remain untouched. */
export function chartPresentation(option: EChartsOption, theme: ReturnType<typeof chartTheme>, { seriesSlot, areaPaint, ceiling }: ChartPaint = {}): EChartsOption {
  const palette = seriesSlot ? [...theme.color.slice(seriesSlot - 1), ...theme.color.slice(0, seriesSlot - 1)] : theme.color
  const series = Array.isArray(option.series) ? option.series : option.series ? [option.series] : []
  const grids = Array.isArray(option.grid) ? option.grid : option.grid ? [option.grid] : undefined
  const legends = Array.isArray(option.legend) ? option.legend : option.legend ? [option.legend] : undefined
  const legendKind = series.some(entry => entry.type === 'pie') ? 'category' : 'series'
  const painted = series.map((entry, index) => {
    const selectable = { ...entry, selectedMode: 'single' as const }
    if (entry.type !== 'line' || !entry.areaStyle || areaPaint === 'series') return selectable
    return { ...selectable, areaStyle: { ...entry.areaStyle, color: {
      type: 'linear' as const, x: 0, y: 0, x2: 0, y2: 1,
      colorStops: [{ offset: 0, color: palette[index] ?? palette[3] },
        { offset: 1, color: 'transparent' }],
    } } }
  })
  const ceilingLine = ceiling && { type: 'line' as const, data: [], silent: true,
    // A static reference: an animating mark line is left at a stub when the chart resizes mid-draw.
    markLine: { silent: true, animation: false, symbol: 'none', data: [{ yAxis: ceiling.value }],
      lineStyle: { color: theme.textStyle.color, type: 'dashed' as const },
      label: { formatter: ceiling.label, position: 'insideEndTop' as const, color: theme.textStyle.color } } }
  return { ...option,
    ...(seriesSlot && { color: palette }),
    ...(ceiling && { yAxis: { ...(option.yAxis as object), max: ceiling.value } }),
    ...(legends && { legend: legends.map(legend => ({ ...legend,
      formatter: legend.formatter ?? ((value: unknown) => chartLabel(value, legendKind)),
    })) }),
    // Several grids are a panel layout that places itself; a single grid takes the theme's title clearance.
    ...(grids?.length === 1 && { grid: grids.map(grid => ({ ...grid, top: typeof grid.top === 'number' ? grid.top : theme.grid.top })) }),
    series: ceilingLine ? [...painted, ceilingLine] : painted }
}
