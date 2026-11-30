/** One served lane of a lane series: its dates and its values, aligned. */
export interface ChartLaneSeriesRow {
  usage_lane: string
  local_dates: string[]
  tracked_tokens_series: (number | null)[]
}

export type ChartSpecKind = 'area' | 'hstack' | 'hbars' | 'sankey' | 'calendar' | 'rose' | 'gauges' | 'weeks' | 'dual' | 'table' | 'fields'

/** A served chart, described by kind and served values. The spec chart draws it; it computes nothing from the values. */
export interface ChartSpec {
  kind: ChartSpecKind
  units: string
  stack?: boolean
  max?: number
  color?: string
  fmt?: (v: number | null | undefined) => string
  usageLaneRows?: readonly ChartLaneSeriesRow[]
  hiddenUsageLanes?: Readonly<Record<string, boolean>>
  cats?: string[]
  /**
   * The served first date of a time chart's data (the view's range start). Categories before it are not drawn,
   * so every time chart starts where its data starts. Selection by a served value only; nothing is computed.
   */
  rangeStart?: string | null
  /** The served row total of the read behind the chart (the envelope's available). A capped mini chart names it; nothing is counted. */
  available?: number | null
  values?: (number | null)[]
  series?: Array<{ name: string; color: string; data: (number | null)[]; dashed?: boolean; noFill?: boolean }>
  nodes?: Array<{ name: string; itemStyle?: { color: string } }>
  links?: Array<{ source: string; target: string; value: number | null }>
  points?: Array<unknown[]>
  calRange?: string[]
  items?: Array<{ name: string; value: number | null; color?: string }>
}

export interface ChartPoint {
  name?: string
  series?: string
  data?: unknown
  dataIndex?: number
}
