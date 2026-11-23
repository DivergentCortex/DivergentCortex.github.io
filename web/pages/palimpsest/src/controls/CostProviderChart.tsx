import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'
import { formatUsd, NOT_REPORTED } from '../format/format'
import type { CostProviderChartData, UsageCostByProviderRow } from '../data/types'

/** The Cost by provider plot: served date-aligned series drawn by the Foundation area-trend harness. */
export function CostProviderChart({ title, units, data, height, mini = false, onSelect }: {
  title: string
  units: string
  data?: CostProviderChartData
  height: string
  mini?: boolean
  onSelect?: (row: UsageCostByProviderRow) => void
}) {
  if (!data) return <div style={{ height }} />
  const plot = <AreaTrendDrillChart
    title={title}
    units={units}
    rows={{ rows: data.rows, returned: data.returned, complete: data.complete,
      available: data.available, offset: data.offset }}
    columns={data.columns}
    prepared={{ category: 'local_dates', id: 'provider', values: 'cost_usd_series', rows: data.rows }}
    selectionKeys={['provider']}
    levels={[]}
    frame="plain"
    observations={!mini}
    height={height}
    display={{
      density: mini ? 'thumbnail' : 'panel',
      areaMode: 'overlay',
      tooltip: 'native',
      formatValue: value => formatUsd(value as number | string | null | undefined),
      missingText: NOT_REPORTED,
      selectable: false,
    }}
    onSelectPoint={onSelect ? point => onSelect({
      local_date: point.row.local_dates[point.index],
      provider: point.row.provider,
      cost_usd: point.row.cost_usd_series[point.index],
      tracked_tokens: point.row.tracked_tokens_series[point.index],
      unpriced_tracked_tokens: point.row.unpriced_tracked_tokens_series[point.index],
    }) : undefined}
  />
  return mini ? <div style={{ pointerEvents: 'none' }}>{plot}</div> : plot
}
