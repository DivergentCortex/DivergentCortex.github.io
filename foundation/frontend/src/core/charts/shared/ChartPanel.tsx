import type { ReactNode } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartMetrics, type MetricField } from './ChartMetrics'
import { ApiResponseError, useApiResponse } from '../../runtime/useApiRows'
import { ContentState } from '../../components/ContentState'
import { ChartCanvas } from './ChartCanvas'
import type { ChartColumns, ChartRows, ChartSizing } from './chartTypes'

export function ChartPanel<Row extends object>({ source, title, units, summary, sizing, renderOverlay, ...view }: {
  source: string
  title: string
  units: string
  sizing?: ChartSizing
  summary?: readonly MetricField<ChartRows<Row>>[]
  renderOverlay?: (rows: Row[], error: Error | null) => ReactNode
} & ({ renderRows: (rows: Row[]) => ReactNode } | {
  columns: ChartColumns<Row>
  options: (rows: Row[]) => EChartsOption
  onSelect?: (row: Row, origin: HTMLElement) => void
})) {
  const query = useApiResponse<ChartRows<Row>>(source)
  if (query.isPending) return <ContentState status="loading" />
  if (query.error && !query.data) {
    const unavailable = query.error instanceof ApiResponseError &&
      ['not_found', 'backend_unavailable', 'unavailable', 'http_404', 'http_503'].includes(query.error.code ?? '')
    return <ContentState status={unavailable ? 'unavailable' : 'error'}
      detail={query.error instanceof ApiResponseError && query.error.code ? query.error.code + ': ' + query.error.message : query.error.message}
      onRetry={() => { void query.refetch() }} />
  }
  if (!query.data) return <ContentState status="unknown" />
  let content: ReactNode
  try {
    content = query.data.rows.length === 0 ? <ContentState status="empty" /> :
      'renderRows' in view ? view.renderRows(query.data.rows) :
        <ChartCanvas option={view.options(query.data.rows)} rows={query.data.rows} columns={view.columns} sizing={sizing}
          label={title + '. ' + units + '. Categories and missing observations as supplied.'} onSelect={view.onSelect} />
  } catch (error) {
    content = <ContentState status="error" detail={'Chart configuration failed: ' +
      (error instanceof Error ? error.message : String(error))} />
  }
  return <div>
    {query.error && <ContentState status="stale" detail={query.error.message} onRetry={() => { void query.refetch() }} />}
    {!query.data.complete && <ContentState status="unknown" detail="Partial observations. This is not the full selection." />}
    <p>Units: {units}. Returned: {query.data.returned}.
      {query.data.available !== undefined && <> Available: {query.data.available}.</>}
      {query.data.offset !== undefined && <> Offset: {query.data.offset}.</>}
    </p>
    {summary && <ChartMetrics row={query.data} fields={summary} caption={title + ' summary'} />}
    {content}
    {renderOverlay?.(query.data.rows, query.error)}
  </div>
}
