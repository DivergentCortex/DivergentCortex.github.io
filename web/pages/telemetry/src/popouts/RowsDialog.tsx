import { Dialog } from '@/core/components/Dialog'
import { ServedTable, type ServedTableCell } from '@/core/components/ServedTable'
import { valueStateInk } from '@/core/components/StateValue'
import { fieldLabel } from '@/core/data/fieldLabels'
import { rowsOf, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, Row, RowsSpec } from '../data/types'

/** The served cells of one row under the columns named, each in its served band's ink. */
export function servedCells(row: Row, columns: readonly ColumnSpec[]): ServedTableCell[] {
  return columns.map(spec => {
    const value = row[spec.col]
    const state = stateOf(row, spec.state, spec.col)
    const provider = spec.provider ? (row[spec.provider] as string | null | undefined) ?? null : null
    return {
      t: text(value, spec.unit),
      provider,
      color: spec.state || value == null ? valueStateInk[state] : undefined,
      align: typeof value === 'number' ? 'right' : 'left',
      tip: `${fieldLabel(spec.col)} (${spec.col})`,
    }
  })
}

export function servedColumns(columns: readonly ColumnSpec[]) {
  return columns.map(spec => ({ label: fieldLabel(spec.col) }))
}

/** A card's expand: every served row of its route, in the Foundation dialog and served table. */
export function RowsDialog({ spec, apiData, onClose }: { spec: RowsSpec | null; apiData: ApiData; onClose: () => void }) {
  if (!spec) return null
  const rows = rowsOf(apiData, spec.route)
  return (
    <Dialog open onClose={onClose} title={spec.title}>
      <ServedTable
        label={spec.title}
        columns={servedColumns(spec.columns)}
        rows={rows.map(row => ({ cells: servedCells(row, spec.columns) }))}
        grid={`repeat(${spec.columns.length}, minmax(0, 1fr))`}
        rowKey={index => `${spec.route}-${index}`}
      />
    </Dialog>
  )
}
