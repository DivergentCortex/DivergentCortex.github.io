import { ChartPlaceholder, ChartThumbnail } from '@/core/charts/ChartFrame'
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'
import { NOT_REPORTED, text } from '../data/served'
import type { Envelope, SeriesRow } from '../data/types'

/** Served series rows (aligned sample clocks and values) drawn by the Foundation area-trend harness. */
export function TrendChart({ title, envelope, series, unit, mini = false, compact = false, height, name, observations = !mini }: {
  title: string
  /** The route's response as served; its completeness fields reach the harness unchanged. */
  envelope?: Envelope
  /** The served column that names each series, such as metric or fan_label. */
  series: string
  unit: string
  mini?: boolean
  compact?: boolean
  /** Left out, the plot takes the Foundation trend height. */
  height?: string
  /** The reading name of a single series whose served identity is a column name. */
  name?: string
  /** Renders the keyboard list of every drawn point. */
  observations?: boolean
}) {
  if (!envelope?.rows?.length || envelope.returned === undefined || envelope.complete === undefined) {
    return <ChartPlaceholder height={height ?? 'var(--cortex-chart-trend-height)'} />
  }
  const rows = envelope.rows as SeriesRow[]
  const plot = <AreaTrendDrillChart<SeriesRow>
    title={title}
    units={unit}
    series={name && rows.length === 1 ? [{ id: String(rows[0][series]), label: name }] : undefined}
    rows={{ rows, returned: envelope.returned, available: envelope.available, complete: envelope.complete, offset: envelope.offset }}
    columns={{ category: 'sample_clocks', series, value: 'values' }}
    prepared={{ category: 'sample_clocks', id: series, values: 'values', rows }}
    selectionKeys={[series]}
    levels={[]}
    frame="plain"
    observations={observations}
    height={height}
    display={{
      density: mini ? 'thumbnail' : compact ? 'compact' : 'panel',
      legend: !compact && rows.length > 1,
      areaMode: 'overlay',
      tooltip: compact ? 'none' : 'native',
      formatValue: value => text(value as number | null, unit),
      missingText: NOT_REPORTED,
      selectable: false,
    }}
  />
  return mini ? <ChartThumbnail>{plot}</ChartThumbnail> : plot
}
