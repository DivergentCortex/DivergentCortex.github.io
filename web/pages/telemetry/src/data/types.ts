export type AreaId = 'overview' | 'thermals' | 'processes' | 'lab'

/** One served record, keyed by the view's own column names. */
export type Row = Record<string, unknown>

/** A route response exactly as the API serves it. */
export interface Envelope<R = Row> {
  service_version?: string
  ok?: boolean
  rows?: R[]
  returned?: number
  available?: number
  offset?: number
  complete?: boolean
  next_offset?: number | null
  error?: { code: string; message: string }
}

export type ApiData = Readonly<Record<string, Envelope | undefined>>

/** One column a card or detail table shows: the served column, the column holding its served band, and its unit. */
export interface ColumnSpec {
  col: string
  state?: string
  unit?: string
  /** A served provider column: the cell takes that provider's colour and mark. */
  provider?: string
}

/** A served series row: aligned clocks and values, one row per metric or fan. */
export interface SeriesRow extends Row {
  unit: string
  sample_clocks: string[]
  values: (number | null)[]
}

export type OpenHelp = (helpId: string) => void
export type OpenRows = (spec: RowsSpec) => void

/** What a card's expand shows: a slice's served rows under the columns named. */
export interface RowsSpec {
  title: string
  helpId: string
  route: string
  columns: readonly ColumnSpec[]
}
