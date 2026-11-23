import { useMemo } from 'react'
import { ChartCanvas } from '../shared/ChartCanvas'
import { areaLine } from '../shared/builders/areaLine'
import { bars } from '../shared/builders/bars'
import type { ChartColumns } from '../shared/chartTypes'

/** Static supplied observations use the same builders as query-backed drill charts. */
export function CartesianChart<Row extends object>({ rows, columns, units, label, plot, onSelect }: {
  rows: Row[]
  columns: ChartColumns<Row>
  units: string
  label: string
  plot: 'areaLine' | 'bars'
  onSelect?: (row: Row, origin: HTMLElement) => void
}) {
  const option = useMemo(() => (plot === 'bars' ? bars : areaLine)({ rows, columns, units }),
    [rows, columns, units, plot])
  return <ChartCanvas option={option} rows={rows} columns={columns} label={label}
    sizing={plot === 'bars' ? 'ranked' : 'trend'} onSelect={onSelect} />
}
