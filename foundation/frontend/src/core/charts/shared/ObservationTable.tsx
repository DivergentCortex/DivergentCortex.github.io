import { ServedTable, type ServedTableColumn } from '../../components/ServedTable'

export interface ObservationCell {
  text: string
  /** The served name whose provider mark and colour the cell carries. */
  provider?: string | null
}

export interface Observation {
  key: string
  cells: readonly ObservationCell[]
  /** Set when the row can be selected. */
  onSelect?: (origin: HTMLElement) => void
}

/** A chart's served rows as a table with named columns. The last column holds the reading. */
export function ObservationTable({ label, headings, rows }: {
  label: string
  headings: readonly string[]
  rows: readonly Observation[]
}) {
  const selectable = rows.some(row => row.onSelect)
  const columns: ServedTableColumn[] = [
    ...(selectable ? [{ label: '' }] : []),
    ...headings.map((heading, index) => ({ label: heading, align: index === headings.length - 1 ? 'right' as const : undefined })),
  ]
  // The reading column keeps room for a whole number; the name columns give way and wrap.
  const readings = headings.slice(1).map((_heading, index) => index === headings.length - 2 ? 'minmax(12ch, 1fr)' : 'minmax(0, 1fr)')
  const firstColumn = readings.length > 1 ? 'minmax(0, 1fr)' : 'minmax(0, 1.4fr)'
  return <ServedTable<(origin: HTMLElement) => void> label={label} columns={columns}
    grid={[...(selectable ? ['auto'] : []), firstColumn, ...readings].join(' ')}
    rowKey={index => rows[index].key} openLabel="open"
    onOpenDetail={selectable ? (select, origin) => select(origin) : undefined}
    rows={rows.map(row => ({
      detail: row.onSelect,
      openName: 'Open ' + row.cells.map(cell => cell.text).join(', '),
      cells: row.cells.map((cell, index) => ({
        t: cell.text, provider: cell.provider, align: index === row.cells.length - 1 ? 'right' as const : undefined,
      })),
    }))} />
}
