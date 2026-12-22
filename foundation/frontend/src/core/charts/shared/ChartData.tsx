import type { ReactNode } from 'react'
import { ContentState } from '../../components/ContentState'
import { ApiResponseError, useLiveResponse } from '../../runtime/useApiRows'
import type { ChartColumns, ChartInput, ChartRows } from './chartTypes'
import { requireColumns } from './valueSiblings'

/** What a chart draws from: the rows, and the served envelope when the chart read them itself. */
interface ChartDataProps<Row extends object> {
  title: string
  /** The columns the page names, checked against the rows before anything is drawn. */
  columns?: ChartColumns<Row>
  children: (rows: Row[]) => ReactNode
  /** Above the chart, read from the served envelope, when the chart read its own route. */
  lead?: (response: ChartRows<Row>) => ReactNode
  /** Beside the chart whatever it shows, such as a dialog about one of its rows. */
  beside?: (rows: Row[], error: Error | null) => ReactNode
}

/** The rows drawn, or the reason they are not: none served, or a configuration the rows do not fit. */
function Drawn<Row extends object>({ title, columns, rows, children }: ChartDataProps<Row> & { rows: Row[] }) {
  if (rows.length === 0) return <ContentState status="empty" detail={`${title} has no readings.`} />
  try {
    if (columns) requireColumns(rows, columns)
    return <>{children(rows)}</>
  } catch (failure) {
    return <ContentState status="error" detail={'Chart configuration failed: ' +
      (failure instanceof Error ? failure.message : String(failure))} />
  }
}

/** A chart that reads its own route, again every `refreshMs` when it is given. */
function SourceData<Row extends object>({ source, refreshMs, ...view }: ChartDataProps<Row> & { source: string; refreshMs?: number }) {
  const query = useLiveResponse<ChartRows<Row>>(source, refreshMs ?? false)
  const retry = () => { void query.refetch() }
  if (query.isPending) return <ContentState status="loading" />
  if (query.error && !query.data) {
    const code = query.error instanceof ApiResponseError ? query.error.code : undefined
    const unavailable = ['not_found', 'backend_unavailable', 'service_unavailable'].includes(code ?? '')
    return <ContentState status={unavailable ? 'unavailable' : 'error'}
      detail={code ? code + ': ' + query.error.message : query.error.message} onRetry={retry} />
  }
  if (!query.data) return <ContentState status="unknown" />
  return <>
    {query.error && <ContentState status="stale" detail={query.error.message} onRetry={retry} />}
    {!query.data.complete && <ContentState status="unknown" detail="Partial observations. This is not the full selection." />}
    {view.lead?.(query.data)}
    <Drawn {...view} rows={query.data.rows} />
    {view.beside?.(query.data.rows, query.error)}
  </>
}

/**
 * The one way a chart takes its data. Give it a `source` to read and poll, or the `rows` a page already
 * holds. Loading, empty, failed, stale and partial answers are shown here, the same for every chart. A page
 * that hands over rows owns their freshness, so its `error` shows only while there is nothing to draw.
 */
export function ChartData<Row extends object>({ source, refreshMs, rows, error, ...view }: ChartDataProps<Row> & ChartInput<Row>) {
  if (source !== undefined) return <SourceData {...view} source={source} refreshMs={refreshMs} />
  if (error && !rows?.length) return <ContentState status="unavailable" detail={error} />
  if (!rows) return <ContentState status="loading" />
  return <><Drawn {...view} rows={rows} />{view.beside?.(rows, null)}</>
}
