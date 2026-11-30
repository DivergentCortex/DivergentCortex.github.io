import { ChartPlaceholder, ChartThumbnail } from '@/core/charts/ChartFrame'
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'
import { NOT_REPORTED, text } from '../data/served'
import type { SeriesRow } from '../data/types'

/** Served series rows (aligned sample clocks and values) drawn by the Foundation area-trend harness. */
export function TrendChart({ title, rows, series, unit, mini = false, height }: {
  title: string
  rows: SeriesRow[]
  /** The served column that names each series, such as metric or fan_label. */
  series: string
  unit: string
  mini?: boolean
  height: string
}) {
  if (rows.length === 0) return <ChartPlaceholder height={height} />
  const plot = <AreaTrendDrillChart<SeriesRow>
    title={title}
    units={unit}
    rows={{ rows, returned: rows.length, complete: true }}
    columns={{ category: 'sample_clocks', series, value: 'values' }}
    prepared={{ category: 'sample_clocks', id: series, values: 'values', rows }}
    selectionKeys={[series]}
    levels={[]}
    frame="plain"
    observations={!mini}
    height={height}
    display={{
      density: mini ? 'thumbnail' : 'panel',
      areaMode: 'overlay',
      tooltip: 'native',
      formatValue: value => text(value as number | null, unit),
      missingText: NOT_REPORTED,
      selectable: false,
    }}
  />
  return mini ? <ChartThumbnail>{plot}</ChartThumbnail> : plot
}
