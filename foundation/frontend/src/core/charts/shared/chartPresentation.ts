import type { EChartsOption } from 'echarts'
import type { chartTheme } from './chartTheme'
import { chartLabel } from './chartLabels'

/** Bind paint and title clearance; data, datasets and encodings remain untouched. */
export function chartPresentation(option: EChartsOption, theme: ReturnType<typeof chartTheme>): EChartsOption {
  const series = Array.isArray(option.series) ? option.series : option.series ? [option.series] : []
  const grids = Array.isArray(option.grid) ? option.grid : option.grid ? [option.grid] : undefined
  const legends = Array.isArray(option.legend) ? option.legend : option.legend ? [option.legend] : undefined
  const legendKind = series.some(entry => entry.type === 'pie') ? 'category' : 'series'
  // A builder may name the palette slot each series keeps when empty series are not drawn.
  const hints = series.map(entry => (entry as typeof entry & { cortexColorIndex?: number }).cortexColorIndex)
  const palette = hints.some(hint => typeof hint === 'number') ? series.map((_entry, index) => {
    const hint = hints[index]
    return typeof hint === 'number' ? theme.color[hint % theme.color.length] : theme.color[index] ?? theme.color[3]
  }) : undefined
  return { ...option,
    ...(palette ? { color: palette } : {}),
    ...(legends && { legend: legends.map(legend => ({ ...legend,
      formatter: legend.formatter ?? ((value: unknown) => chartLabel(value, legendKind)),
    })) }),
    ...(grids && { grid: grids.map(grid => ({ ...grid,
      top: typeof grid.top === 'number' ? grid.top : theme.grid.top,
    })) }), series: series.map((rawEntry, index) => {
    const { cortexColorIndex, ...entry } = rawEntry as typeof rawEntry & { cortexColorIndex?: number }
    const selectable = { ...entry, selectedMode: entry.selectedMode ?? 'single' as const }
    const tone = palette ? palette[index] : theme.color[index] ?? theme.color[3]
    if (entry.type !== 'line' || !entry.areaStyle) return selectable
    return { ...selectable, areaStyle: { ...entry.areaStyle, color: {
      type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
      colorStops: [{ offset: 0, color: tone },
        { offset: 1, color: 'transparent' }],
    } } }
  }) }
}
