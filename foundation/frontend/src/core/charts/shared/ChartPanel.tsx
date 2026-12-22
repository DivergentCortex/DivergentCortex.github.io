import type { ReactNode } from 'react'
import { ChartData } from './ChartData'
import { ChartMetrics, type MetricField } from './ChartMetrics'
import { ChartPlot, type ChartPlotProps } from './ChartPlot'
import type { ChartInput, ChartRows } from './chartTypes'

/**
 * A chart with its data: the rows or their route, the states around them, and the plot or the page's own
 * reading of the rows. A chart on a `face` carries no units line, since its card or dialog already has one.
 */
export function ChartPanel<Row extends object>({ source, refreshMs, rows, error, title, units, summary, renderOverlay, ...view }: ChartInput<Row> & {
  title: string
  units: string
  summary?: readonly MetricField<ChartRows<Row>>[]
  renderOverlay?: (rows: Row[], error: Error | null) => ReactNode
} & ({ renderRows: (rows: Row[]) => ReactNode } | Omit<ChartPlotProps<Row>, 'title' | 'units' | 'rows'>)) {
  const plot = 'plot' in view ? view : undefined
  return <div>
    <ChartData<Row> source={source} refreshMs={refreshMs} rows={rows} error={error} title={title} columns={plot?.columns}
      lead={plot?.face ? undefined : response => <>
        <p>Units: {units}. Returned: {response.returned}.
          {response.available !== undefined && <> Available: {response.available}.</>}
          {response.offset !== undefined && <> Offset: {response.offset}.</>}
        </p>
        {summary && <ChartMetrics row={response} fields={summary} caption={title + ' summary'} />}
      </>}
      beside={renderOverlay}>
      {drawn => 'renderRows' in view ? view.renderRows(drawn) : <ChartPlot<Row> {...view} title={title} units={units} rows={drawn} />}
    </ChartData>
  </div>
}
