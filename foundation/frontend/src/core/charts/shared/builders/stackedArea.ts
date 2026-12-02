import type { EChartsOption } from 'echarts'
import { seriesTooltip } from '../tooltip'
import { chartLabel } from '../chartLabels'
import type { PlotInput } from '../chartTypes'

/** Panel geometry of the page look: a titled frame sits above the plot and a legend below it.
 *  The right margin holds the half of the last time label that overhangs the final point. */
const PANEL_GRID = { containLabel: true, left: '1%', right: 32, top: 34, bottom: 40 }
const COMPACT_GRID = { ...PANEL_GRID, top: 24, bottom: 24 }
/** Deck thumbnail geometry: no axes, no legend and no clearance. */
const THUMBNAIL_GRID = { left: 0, right: 0, top: 4, bottom: 0 }
const PERCENT_CEILING = 100
const PERCENT_STEP = 25

/** A served aligned array; anything else is an empty series. */
function servedArray(value: unknown): (string | number | null)[] {
  return Array.isArray(value) ? value as (string | number | null)[] : []
}

export function stackedArea<Row extends object>({ series = [], units, display, prepared }: PlotInput<Row>): EChartsOption {
  if (!prepared) throw new Error('Stacked area requires served categories and series.')
  const labels = new Map(series.map(entry => [entry.id, entry.label]))
  const entries = prepared.rows.map(row => ({
    row,
    id: String(row[prepared.id]),
    values: servedArray(row[prepared.values]),
    label: labels.get(String(row[prepared.id])) ?? chartLabel(row[prepared.id], 'series', display?.missingText),
  }))
  const categories = entries.length > 0 ? servedArray(entries[0].row[prepared.category]) : []
  const thumbnail = display?.density === 'thumbnail'
  const overlay = display?.areaMode === 'overlay'
  const legendHidden = thumbnail || display?.legend === false
  const legend = legendHidden ? { show: false } : {
    type: 'scroll' as const, bottom: 0, left: 0,
    ...(overlay ? { data: entries.map(entry => entry.label) } : {}),
  }
  const tooltip = display?.tooltip === 'none' ? { show: false } : display?.tooltip === 'native' ? {
    trigger: 'axis' as const, triggerOn: 'mousemove' as const, confine: true,
    ...(display.formatValue ? { valueFormatter: display.formatValue } : {}),
  } : {
    trigger: 'axis' as const, confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
    extraCssText: 'box-shadow:none', formatter: seriesTooltip(units, display?.missingText),
  }
  return {
    grid: thumbnail ? THUMBNAIL_GRID
      : display?.density === 'compact' ? { ...COMPACT_GRID, bottom: legendHidden ? 8 : COMPACT_GRID.bottom }
      : overlay ? PANEL_GRID
        : { containLabel: true, left: '2%', right: '6%', top: '8%', bottom: '20%' },
    legend,
    tooltip,
    xAxis: { type: 'category', boundaryGap: false, show: !thumbnail, data: categories as (string | number)[] },
    yAxis: {
      type: 'value', show: !thumbnail, name: units,
      // A percentage reading tops out at 100; stacked bands sum past it, so only overlaid lines take the ceiling.
      ...(overlay && units === '%' ? { min: 0, max: PERCENT_CEILING, interval: PERCENT_STEP } : {}),
      ...(display?.formatValue ? {
        axisLabel: { formatter: (value: number) => display.formatValue!(value) },
      } : {}),
    },
    series: entries.map((entry, index) => ({
      type: 'line' as const, id: entry.id, name: entry.label,
      data: entry.values as (number | null)[],
      ...(overlay ? { cortexColorIndex: index } : {}),
      ...(prepared.state ? { cortexValueState: entry.row[prepared.state] } : {}),
      stack: overlay ? undefined : 'observations',
      smooth: overlay ? 0.35 : 0.4,
      showSymbol: false,
      connectNulls: false,
      triggerLineEvent: overlay,
      areaStyle: overlay ? { opacity: 0.16 } : {},
      lineStyle: { width: thumbnail ? 1.5 : 2 },
      selectedMode: display?.selectable === false ? false as const : undefined,
      emphasis: { focus: 'series' as const },
    })),
  }
}
