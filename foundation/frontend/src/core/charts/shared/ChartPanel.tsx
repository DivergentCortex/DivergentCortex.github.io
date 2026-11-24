import type { ReactNode } from 'react'
import type { EChartsOption } from 'echarts'
import { logError } from '@modules/tslogger/browser'
import { ChartMetrics, type MetricField } from './ChartMetrics'
import { ApiResponseError, useApiResponse } from '../../runtime/useApiRows'
import { ContentState } from '../../components/ContentState'
import { ChartCanvas } from './ChartCanvas'
import type { ChartColumns, ChartRows, ChartSizing, PreparedPlot, PreparedPoint } from './chartTypes'

/** The frame every chart panel renders around its content, fetched or supplied. */
interface ChartPanelFrame<Row extends object> {
  title: string
  units: string
  sizing?: ChartSizing
  /** Drawn height of the plot; the sizing token applies when omitted. */
  height?: string
  /** Renders the Units and Returned paragraph. A frame that already carries it turns it off. */
  notes?: boolean
  /** Renders the keyboard observation list under the plot. */
  observations?: boolean
  /** `focus` keeps the list visually hidden until it receives keyboard focus. */
  observationMode?: 'inline' | 'focus'
  /** Display text for a null or undefined value in the keyboard list. */
  missingText?: string
  summary?: readonly MetricField<ChartRows<Row>>[]
  renderOverlay?: (rows: Row[], error: Error | null) => ReactNode
}

interface ChartPanelRowsContent<Row extends object> {
  renderRows: (rows: Row[]) => ReactNode
}

interface ChartPanelPlotContent<Row extends object> {
  columns: ChartColumns<Row>
  options: (rows: Row[]) => EChartsOption
  onSelect?: (row: Row, origin: HTMLElement) => void
  onSelectPoint?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
  prepared?: PreparedPlot<Row>
}

export type ChartPanelProps<Row extends object> = ChartPanelFrame<Row> & {
  /** The route the panel fetches. A panel given `rows` renders them instead. */
  source?: string
  /** A supplied response, as the API serves it. Skips the request and renders these rows. */
  rows?: ChartRows<Row>
} & (ChartPanelRowsContent<Row> | ChartPanelPlotContent<Row>)

interface ChartPanelViewState<Row extends object> {
  data: ChartRows<Row>
  error?: Error | null
  retry?: () => void
}

type ChartPanelViewProps<Row extends object> = ChartPanelFrame<Row> & ChartPanelViewState<Row> &
  (ChartPanelRowsContent<Row> | ChartPanelPlotContent<Row>)

function ChartPanelView<Row extends object>(props: ChartPanelViewProps<Row>) {
  const { data, error, retry, title, units, sizing, height, notes = true, observations = true,
    observationMode = 'inline', missingText, summary, renderOverlay } = props
  let content: ReactNode
  try {
    content = data.rows.length === 0 ? <ContentState status="empty" /> :
      'renderRows' in props ? props.renderRows(data.rows) :
        <ChartCanvas option={props.options(data.rows)} rows={data.rows} columns={props.columns} sizing={sizing}
          height={height} observations={observations} observationMode={observationMode}
          label={title + '. ' + units + '. Categories and missing observations as supplied.'}
          onSelect={props.onSelect} onSelectPoint={props.onSelectPoint} prepared={props.prepared} missingText={missingText} />
  } catch (failure) {
    logError(failure, { source: 'foundation.chart.panel.configuration', data: { chart: title } })
    content = <ContentState status="error" detail={'Chart configuration failed: ' +
      (failure instanceof Error ? failure.message : String(failure))} />
  }
  return <div>
    {error && <ContentState status="stale" detail={error.message} onRetry={retry} />}
    {!data.complete && <ContentState status="unknown" detail="Partial observations. This is not the full selection." />}
    {notes && <p>Units: {units}. Returned: {data.returned}.
      {data.available !== undefined && <> Available: {data.available}.</>}
      {data.offset !== undefined && <> Offset: {data.offset}.</>}
    </p>}
    {summary && <ChartMetrics row={data} fields={summary} caption={title + ' summary'} />}
    {content}
    {renderOverlay?.(data.rows, error ?? null)}
  </div>
}

function FetchedChartPanel<Row extends object>(props: ChartPanelProps<Row>) {
  const query = useApiResponse<ChartRows<Row>>(props.source ?? '')
  const { source, rows, ...view } = props
  if (query.isPending) return <ContentState status="loading" />
  if (query.error && !query.data) {
    const unavailable = query.error instanceof ApiResponseError &&
      ['not_found', 'backend_unavailable', 'unavailable', 'http_404', 'http_503'].includes(query.error.code ?? '')
    return <ContentState status={unavailable ? 'unavailable' : 'error'}
      detail={query.error instanceof ApiResponseError && query.error.code ? query.error.code + ': ' + query.error.message : query.error.message}
      onRetry={() => { void query.refetch() }} />
  }
  if (!query.data) return <ContentState status="unknown" />
  return <ChartPanelView data={query.data} error={query.error}
    retry={() => { void query.refetch() }} {...view} />
}

export function ChartPanel<Row extends object>(props: ChartPanelProps<Row>) {
  if (props.rows) {
    const { source, rows, ...view } = props
    return <ChartPanelView data={rows} {...view} />
  }
  if (!props.source) {
    return <ContentState status="unavailable" detail="This chart has no source and no supplied rows." />
  }
  return <FetchedChartPanel {...props} />
}
