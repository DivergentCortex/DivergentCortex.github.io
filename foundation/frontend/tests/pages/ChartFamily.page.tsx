import { memo, Profiler } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Streamgraph, type StreamPoint } from '../../src/core/charts/streamgraph/Streamgraph'
import { CalendarHeatmap, type CalendarPoint } from '../../src/core/charts/calendar-heatmap/CalendarHeatmap'
import { Sankey } from '../../src/core/charts/sankey/Sankey'
import { ChartCanvas } from '../../src/core/charts/shared/ChartCanvas'
import { chartOptions, chartSizing } from '../../src/core/charts/shared/chartOptions'
import type { DrillLevel } from '../../src/core/charts/shared/chartTypes'

type DetailRow = { '0'?: string; name?: string; family?: string; scope?: string; detail_key: string; amount: number }
const columns = { category: 'detail_key', value: 'amount' } as const
const range: [string, string] = ['2026-10-01', '2026-10-31']
const links = [{ source: 'input', target: 'output', value: 8 }]
const variants = ['line', 'areaLine', 'pie', 'donut', 'rose'] as const
const variantRows = [{ detail_key: 'first', amount: 8 }, { detail_key: 'second', amount: 4 }]

/** Mounted only by the existing disposable browser runner, never registered as a page. */
export function mountChartFamilyFixture(host: HTMLElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })
  let root = createRoot(host)
  let callbacks = 0
  let variantCommits = 0
  const VariantPlots = memo(function VariantPlots({ rows }: { rows: typeof variantRows }) {
    return <Profiler id="family-variants" onRender={() => { variantCommits++ }}>
      {variants.map(plot => <section key={plot} aria-label={'Variant ' + plot}><h2>{plot}</h2>
        <ChartCanvas option={chartOptions(plot, { rows, columns, units: 'calls' })}
          rows={rows} columns={columns} label={plot} sizing={chartSizing[plot]} />
      </section>)}
    </Profiler>
  })
  const render = (family: string, depth: number, value = 8) => {
    const levels: DrillLevel<DetailRow>[] = [
      { id: 'first', title: 'Family first level', source: '/__chart_family__/first', plot: 'pie', columns,
        selectionKeys: ['detail_key'], filterKeys: [family === 'flow' ? 'name' : '0', 'family', 'scope'] },
      { id: 'second', title: 'Family second level', source: '/__chart_family__/second', plot: 'line', columns,
        selectionKeys: [], filterKeys: ['detail_key', 'family', 'scope'] },
    ].slice(0, depth) as DrillLevel<DetailRow>[]
    const filters = { family, scope: 'literal & tenant' }
    const onSelect = () => { callbacks++ }
    const stream: StreamPoint[] = [['2026-10-01', value, 'model'], ['2026-10-02', 4, 'model']]
    const calendar: CalendarPoint[] = [['2026-10-01', value], ['2026-10-02', 0]]
    root.render(<QueryClientProvider client={client}>
      <section aria-label="Family fixture">
        <h2>{family}</h2>
        {family === 'stream' ? <Streamgraph rows={stream} label="Family stream" onSelect={onSelect}
          drill={{ selectionKeys: ['0', '2'], levels, filters }} /> :
          family === 'calendar' ? <CalendarHeatmap rows={calendar} range={range} maximum={500} label="Family calendar" onSelect={onSelect}
            drill={{ selectionKeys: ['0'], levels, filters }} /> :
            <Sankey rows={[{ name: 'input', value }, { name: 'output', value: 8 }]} links={links} label="Family flow" onSelect={onSelect}
              drill={{ selectionKeys: ['name'], levels, filters }} />}
      </section>
      <VariantPlots rows={variantRows} />
    </QueryClientProvider>)
  }
  return { render, callbacks: () => callbacks, variantCommits: () => variantCommits,
    remount() { root.unmount(); client.clear(); root = createRoot(host) },
    unmount() { root.unmount(); client.clear() } }
}
