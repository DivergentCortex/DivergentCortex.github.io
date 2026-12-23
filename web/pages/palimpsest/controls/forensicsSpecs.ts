import { servedValueState, valueStateInk } from '@/core/components/StateValue'
import type { CaptureEnvelope, ChartOrModalSpec, ModalCell, ModalField, ModalRow } from '../data/types'
import { formatCount, formatLabel, formatUsd, NOT_REPORTED, ROW_STRIPE, T } from '../format/format'

export type ServedRow = Record<string, unknown>
export type ColumnKind = 'text' | 'count' | 'usd' | 'ratio' | 'percent' | 'label'

export interface ForensicsColumn {
  /** The served column name, character for character. */
  key: string
  kind?: ColumnKind
  align?: 'left' | 'right'
  /** The served value-state column whose word colours this column's cell, passed through as served. */
  stateKey?: string
}

/** A served value as screen text. The value is never changed; count, usd, ratio and label only set how it is written. */
export function servedText(value: unknown, kind: ColumnKind = 'text'): string {
  if (value == null || value === '') return NOT_REPORTED
  if (typeof value === 'object') return JSON.stringify(value)
  if (kind === 'count') return Number.isNaN(Number(value)) ? String(value) : formatCount(Number(value))
  if (kind === 'usd') return formatUsd(value as string | number)
  if (kind === 'ratio') return `${String(value)}×`
  if (kind === 'percent') return `${String(value)}%`
  if (kind === 'label') return formatLabel(String(value))
  return String(value)
}

/** The ink of one cell: its served value state, or nothing where the column carries none. */
export function stateInk(row: ServedRow, column: ForensicsColumn): string | undefined {
  const state = column.stateKey ? servedValueState(row[column.stateKey] as string | null | undefined) : undefined
  return state ? valueStateInk[state] : undefined
}

/** Every column the view served for one row, as served: the evidence behind a table row. */
export function rowFields(row: ServedRow): ModalField[] {
  return Object.entries(row).map(([key, value]) => ({ label: key, value: servedText(value), color: T.text }))
}

function cell(text: string, align: 'left' | 'right', color: string): ModalCell {
  return { t: text, color, align, bg: 'transparent', pad: '0' }
}

/**
 * The column tracks of an investigation table. They are sized in rem because the header and the rows
 * set different font sizes, so a character unit would give each its own column widths. Below the
 * minimum width the table scrolls sideways.
 */
export function forensicsTracks(columnCount: number): { grid: string; gridMinWidth: string } {
  return {
    grid: `7rem repeat(${columnCount}, minmax(0, 1fr))`,
    gridMinWidth: `calc(7rem + ${columnCount} * 7rem)`,
  }
}

interface TableSpecInput {
  id: string
  title: string
  help: string
  units: string
  range: string
  envelope: CaptureEnvelope<ServedRow> | undefined
  columns: readonly ForensicsColumn[]
  /** The served column whose value names a row in its detail dialog. */
  rowTitleKey: string
}

/** The evidence table for one served selector: one row per served row, each opening its full column list. */
export function forensicsTableSpec(input: TableSpecInput): ChartOrModalSpec {
  const { id, title, help, units, range, envelope, columns, rowTitleKey } = input
  const served = Array.isArray(envelope?.rows) ? envelope.rows : []
  const rows: ModalRow[] = served.map((row, index) => ({
    bg: index % 2 ? 'transparent' : ROW_STRIPE,
    stripe: 'none',
    detail: {
      kind: 'fields',
      sig: `${id}:${index}`,
      title: `${title} · ${servedText(row[rowTitleKey])}`,
      units: 'served row',
      help: 'Every column the view served for this row, exactly as served.',
      fields: rowFields(row),
    },
    cells: columns.map(column => cell(servedText(row[column.key], column.kind), column.align ?? 'left', stateInk(row, column) ?? T.text)),
  }))
  return {
    kind: 'table',
    sig: `${id}:${served.length}`,
    title,
    units,
    help,
    range,
    returned: envelope?.returned ?? null,
    available: envelope?.available ?? null,
    complete: envelope?.complete ?? null,
    ...forensicsTracks(columns.length),
    cols: [{ label: 'detail', align: 'left' }, ...columns.map(column => ({ label: column.key, align: column.align ?? 'left' }))],
    rows,
  }
}
