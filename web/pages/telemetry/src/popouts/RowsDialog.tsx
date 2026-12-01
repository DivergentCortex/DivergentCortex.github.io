import { DataCardEvidenceRow, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Dialog } from '@/core/components/Dialog'
import { ServedTable, type ServedTableCell } from '@/core/components/ServedTable'
import { valueStateInk } from '@/core/components/StateValue'
import { fieldLabel } from '@/core/data/fieldLabels'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, Row, RowsSpec, SeriesRow } from '../data/types'
import './RowsDialog.css'

/** The served cells of one row under the columns named, each in its served band's ink. */
function servedCells(row: Row, columns: readonly ColumnSpec[], aligns: readonly ('left' | 'right')[]): ServedTableCell[] {
  return columns.map((spec, index) => {
    const value = row[spec.col]
    const state = stateOf(row, spec.state, spec.col)
    const provider = spec.provider ? (row[spec.provider] as string | null | undefined) ?? null : null
    return {
      t: text(spec.id && value != null ? String(value) : value, spec.unit),
      provider,
      color: spec.state || value == null ? valueStateInk[state] : undefined,
      align: aligns[index],
      tip: `${fieldLabel(spec.col)} (${spec.col})`,
    }
  })
}

/** A served table's header and rows. A column of numbers aligns right, its header and its missing cells with it. */
export function servedTable(columns: readonly ColumnSpec[], rows: readonly Row[]) {
  const aligns = columns.map(spec => !spec.id && rows.some(row => typeof row[spec.col] === 'number') ? 'right' as const : 'left' as const)
  return {
    columns: columns.map((spec, index) => ({ label: fieldLabel(spec.col), align: aligns[index] })),
    rows: rows.map(row => ({ cells: servedCells(row, columns, aligns) })),
  }
}

/** One served figure, in its served band's ink. */
function Figure({ row, spec }: { row: Row | null; spec: ColumnSpec }) {
  return <DataCardStat label={fieldLabel(spec.col)} value={text(row?.[spec.col], spec.unit)}
    ink={spec.state ? valueStateInk[stateOf(row, spec.state, spec.col)] : undefined} />
}

/** A card's expand: its served figures, its history drawn large, and every served row of its route. */
export function RowsDialog({ spec, apiData, onClose }: { spec: RowsSpec | null; apiData: ApiData; onClose: () => void }) {
  if (!spec) return null
  const { route, columns, figures, rowId } = spec
  const routeRows = route ? rowsOf(apiData, route) : []
  const figureRow = figures ? firstRow(apiData, figures.route) : null
  const trend = spec.trend ? firstRow(apiData, spec.trend) as SeriesRow | null : null
  return (
    <Dialog open onClose={onClose} title={spec.title} focusPanel className="cortex-rows-dialog">
      {trend && (
        <DataCardEvidenceRow>
          <Figure row={trend} spec={{ col: 'latest_value', unit: trend.unit, state: 'latest_value_state' }} />
        </DataCardEvidenceRow>
      )}
      {trend && <TrendChart title={spec.title} envelope={apiData[spec.trend!]} series="metric" unit={trend.unit} name={spec.title} observations />}
      {figures && (
        // The plain wrapper keeps the grid at its content height inside the dialog's column.
        <div>
          <DataCardStatsGrid>
            {figures.columns.map(column => <Figure key={column.col} row={figureRow} spec={column} />)}
          </DataCardStatsGrid>
        </div>
      )}
      {route && columns && (
        <ServedTable
          label={spec.title}
          {...servedTable(columns, routeRows)}
          grid={`repeat(${columns.length}, minmax(0, 1fr))`}
          rowKey={index => rowId ? String(routeRows[index][rowId]) : `${route}-${index}`}
        />
      )}
    </Dialog>
  )
}
