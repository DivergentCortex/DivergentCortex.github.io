import { useState } from 'react'
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'
import { RankedBarDrillChart } from '@/core/charts/ranked-bar-drill/RankedBarDrillChart'
import { Button } from '@/core/components/Button'
import type { Coordinate, DrillLevel } from '@/core/charts/shared/chartTypes'

interface MonitorRow {
  bucket?: string
  provider?: string
  exact_model?: string
  total_tokens?: number | null
  generation_cost_usd?: number | null
}

export function modelTokenLevels(backend: string, filters: Coordinate) {
  return [
    { id: 'daily', title: 'Model daily tokens', units: 'tokens',
      source: backend + '/api/usage/exact-model-daily', plot: 'areaLine',
      columns: { category: 'bucket', value: 'total_tokens' },
      filterKeys: ['exact_model'], selectionKeys: ['bucket'], filters,
      help: 'Token detail, not generation cost. Calendar range is retained; provider is context only.' },
    { id: 'hourly', title: 'Model hourly tokens', units: 'tokens',
      source: backend + '/api/usage/exact-model-hourly', plot: 'areaLine',
      columns: { category: 'bucket', value: 'total_tokens' },
      filterKeys: ['exact_model', 'bucket'], selectionKeys: [],
      help: 'Terminal hourly observations for the selected day and exact model.' },
  ] as const satisfies readonly DrillLevel<MonitorRow>[]
}

export function MonitorChartFixture({ backend }: { backend: string }) {
  const [alternateRange, setAlternateRange] = useState(false)
  const filters = alternateRange ? { dateFrom: '2026-10-01', dateTo: '2026-10-31' } :
    { dateFrom: '2026-09-01', dateTo: '2026-10-31' }
  const levels = modelTokenLevels(backend, filters)
  const dayLevels: readonly DrillLevel<MonitorRow>[] = [
    { id: 'day-models', title: 'Day model tokens', source: backend + '/api/usage/day-model-tokens',
      plot: 'bars', columns: { category: 'exact_model', value: 'total_tokens' },
      filterKeys: ['bucket'], selectionKeys: ['exact_model'], units: 'tokens' }, ...levels,
  ]
  const providerLevels: readonly DrillLevel<MonitorRow>[] = [
    { id: 'provider-models', title: 'Provider model tokens', source: backend + '/api/usage/provider-model-tokens',
      plot: 'bars', columns: { category: 'exact_model', value: 'total_tokens' },
      filterKeys: ['provider'], selectionKeys: ['exact_model'], filters, units: 'tokens' }, ...levels,
  ]
  return <>
    <Button compact onClick={() => setAlternateRange(value => !value)}>Change fixture range</Button>
    <AreaTrendDrillChart<MonitorRow> title="Token usage trend" units="tokens"
      source={backend + '/api/usage/token-trend'} filters={filters}
      columns={{ category: 'bucket', series: 'provider', value: 'total_tokens' }}
      series={[{ id: 'anthropic', label: 'Anthropic' }, { id: 'openai', label: 'OpenAI' }]}
      selectionKeys={['bucket']} levels={dayLevels}
      help="Declared fixture only. Raw provider identity, measured zero and missing observations are retained."
      actions={[{ id: 'anthropic', label: 'Explore Anthropic provider',
        coordinate: { provider: 'anthropic' }, levels: providerLevels }]} />
    <RankedBarDrillChart<MonitorRow> title="Top models by generation cost" units="USD"
      source={backend + '/api/usage/models-generation-cost'} filters={filters}
      columns={{ category: 'exact_model', value: 'generation_cost_usd' }}
      selectionKeys={['exact_model']} levels={levels}
      help="SQL-supplied generation-cost ranking in USD. Selecting a model reveals daily tokens, not cost detail." />
  </>
}
