import { useMemo } from 'react'
import { ChartCanvas, type CanvasOption } from '../shared/ChartCanvas'
import { chartOptions, chartSizing } from '../shared/chartOptions'
import type { ChartColumns, ChartSizing, SeriesSlot } from '../shared/chartTypes'

/** Static supplied observations use the same builders as query-backed drill charts. */
export function CartesianChart<Row extends object>({ rows, columns, units, label, plot, sizing, colorBy, seriesSlot, onSelect }: {
  rows: Row[]
  columns: ChartColumns<Row>
  units: string
  label: string
  /** `stackedBars` stacks the rows of each category by the `series` column. */
  plot: 'areaLine' | 'bars' | 'stackedBars'
  sizing?: ChartSizing
  /** Bars only: colour each category from the series palette, in served order. */
  colorBy?: 'category'
  /** The series colour this chart takes, so sibling charts of different measures stay distinct. */
  seriesSlot?: SeriesSlot
  onSelect?: (row: Row, origin: HTMLElement) => void
}) {
  const resolvedSizing = sizing ?? chartSizing[plot]
  const option = useMemo<CanvasOption>(() => ink => chartOptions(plot, { rows, columns, units, sizing: resolvedSizing, colorByCategory: colorBy === 'category' }, ink),
    [rows, columns, units, plot, resolvedSizing, colorBy])
  return <ChartCanvas option={option} rows={rows} columns={columns} label={label}
    sizing={resolvedSizing} seriesSlot={seriesSlot} onSelect={onSelect} />
}
