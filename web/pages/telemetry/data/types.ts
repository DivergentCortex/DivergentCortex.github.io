export type AreaId = 'overview' | 'cpu' | 'gpu' | 'thermals' | 'network' | 'processes' | 'lab'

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
  /** An identifier: shown as served, with no digit grouping. */
  id?: boolean
}

/** A served series row: aligned clocks and values, one row per metric or fan. */
export interface SeriesRow extends Row {
  unit: string
  sample_clocks: string[]
  sample_timestamps?: number[]
  values: (number | null)[]
  /** A process series: its served dimension id. Its metric is a process name and is shown as it is. */
  dimension_id?: string
  /** The capacity the series fill, drawn as a reference ceiling. */
  capacity_mib?: number | null
}

/** Opens a card's help. A history card names its own read so the help shows that card's served row. */
export type OpenHelp = (helpId: string, route?: string) => void
export type OpenRows = (spec: RowsSpec) => void

/** The served figures of one slice's first row, under the columns named. */
export interface FigureSpec {
  title?: string
  route: string
  columns: readonly ColumnSpec[]
}

/** A named table of served rows, optionally filtered by one served field. */
export interface DetailTableSpec {
  title: string
  route: string
  columns: readonly ColumnSpec[]
  rowId?: string
  filter?: { col: string; value: string }
  /** The served columns drawn as one bar per row above the table. */
  chart?: { category: string; value: string; units: string; upright?: boolean; max?: number }
}

/** What a card's expand shows: the card's served figures, a history series drawn large, and a slice's served rows. */
export interface RowsSpec {
  title: string
  helpId: string
  figures?: FigureSpec
  relatedFigures?: FigureSpec
  readingsTable?: DetailTableSpec
  tables?: readonly DetailTableSpec[]
  /** The history read to draw large. */
  trend?: string
  trendFilter?: NonNullable<DetailTableSpec['filter']>
  additionalTrends?: readonly { title: string; route: string }[]
  relatedTrend?: { title: string; route: string }
  route?: string
  columns?: readonly ColumnSpec[]
  /** The served column that identifies a row of the route; a route that serves none keys its rows by position. */
  rowId?: string
}
