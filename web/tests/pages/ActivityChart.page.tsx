import { useState } from 'react'
import { RoseDrillChart } from '@/core/charts/rose-drill/RoseDrillChart'
import { RingGaugeDrillChart } from '@/core/charts/ring-gauge-drill/RingGaugeDrillChart'
import { MetricDrillChart } from '@/core/charts/metric-drill/MetricDrillChart'
import { RowDetailDrillChart } from '@/core/charts/row-detail-drill/RowDetailDrillChart'
import { Button } from '@/core/components/Button'
import type { DrillLevel } from '@/core/charts/shared/chartTypes'
import { modelTokenLevels } from './MonitorChart.page'

interface ActivityRow {
  agent_type?: string
  dispatch_count?: number
  success_rate_pct?: number | null
  avg_runtime_ms?: number | null
  outcome_known_count?: number
  runtime_sample_count?: number
  block_type?: string
  count?: number | null
  tool_status?: string | null
  rate_pct?: number | null
  tool_name?: string
  hook_event?: string
  event_subtype?: string
  source?: string
  provider?: string | null
  exact_model?: string
  bucket?: string
  total_tokens?: number | null
  fires?: number | null
  context?: number | null
  blocked?: number | null
  errors?: number | null
}

export function ActivityChartFixture({ backend }: { backend: string }) {
  const [alternateRange, setAlternateRange] = useState(false)
  const [missingRate, setMissingRate] = useState(false)
  const [unconfiguredSlot, setUnconfiguredSlot] = useState(false)
  const filters = alternateRange ? { dateFrom: '2026-10-01', dateTo: '2026-10-31' } :
    { dateFrom: '2026-09-01', dateTo: '2026-10-31' }
  const hookLevels: readonly DrillLevel<ActivityRow>[] = [
    { id: 'hooks', title: 'Combined hook totals', source: backend + '/api/activity/hook-totals',
      plot: 'bars', units: 'events', columns: { category: 'hook_event', value: 'count' }, filterKeys: [],
      selectionKeys: ['hook_event'], filters,
      help: 'Combined hook fire and context totals, not filtered to the selected event type.' },
    { id: 'subtypes', title: 'Hook subtypes', source: backend + '/api/activity/hook-subtypes',
      plot: 'bars', units: 'events', columns: { category: 'event_subtype', value: 'count' },
      filterKeys: ['hook_event'], selectionKeys: [], filters },
  ]
  const toolLevels: readonly DrillLevel<ActivityRow>[] = [
    { id: 'tools', title: 'Combined tool totals', source: backend + '/api/activity/tools',
      plot: 'bars', units: 'events', columns: { category: 'tool_name', value: 'count' }, filterKeys: [],
      selectionKeys: ['tool_name'], filters,
      help: 'Selecting either tool block type opens tool-use totals, not totals filtered to that selected block type.' },
    { id: 'statuses', title: 'Tool outcome detail', source: backend + '/api/activity/tool-status',
      plot: 'bars', units: 'events', columns: { category: 'tool_status', value: 'count' }, filterKeys: ['tool_name'],
      selectionKeys: [], filters, help: 'Actual outcome status, not a source or conversation list. Null is unresolved.' },
  ]
  const statusLevels: readonly DrillLevel<ActivityRow>[] = [
    { id: 'status-tools', title: 'Tools for outcome', source: backend + '/api/activity/status-tools',
      plot: 'bars', units: 'events', columns: { category: 'tool_name', value: 'count' },
      filterKeys: ['tool_status'], selectionKeys: [], filters },
  ]
  const sourceLevels: readonly DrillLevel<ActivityRow>[] = [
    { id: 'sources', title: 'Block source counts', source: backend + '/api/activity/sources',
      plot: 'bars', columns: { category: 'source', value: 'count' }, filterKeys: ['block_type'],
      selectionKeys: ['source', 'provider'], filters },
    { id: 'provider-models', title: 'Provider model tokens', source: backend + '/api/usage/provider-model-tokens',
      plot: 'bars', columns: { category: 'exact_model', value: 'total_tokens' }, filterKeys: ['provider'],
      selectionKeys: ['exact_model'], filters, units: 'tokens',
      help: 'Provider-wide tokens across the calendar range, not a block-type or exact-source count.' },
    ...modelTokenLevels(backend, filters),
  ]
  return <>
    <Button compact onClick={() => setAlternateRange(value => !value)}>Change activity range</Button>
    <Button compact onClick={() => setMissingRate(value => !value)}>Toggle missing outcome rate</Button>
    <Button compact onClick={() => setUnconfiguredSlot(value => !value)}>Toggle unconfigured gauge slot</Button>
    <RowDetailDrillChart<ActivityRow> title="Agent dispatch" units="calls" source={backend + '/api/activity/dispatch'}
      filters={filters} columns={{ category: 'agent_type', value: 'dispatch_count' }}
      detail={{ title: 'Agent dispatch detail', help: 'Runtime spans indexed subagent events. Coverage is explicitly supplied.', fields: [
        { column: 'success_rate_pct', label: 'Success rate', units: '%' },
        { column: 'avg_runtime_ms', label: 'Average runtime', units: 'ms' },
        { column: 'outcome_known_count', label: 'Known outcomes', units: 'calls' },
        { column: 'runtime_sample_count', label: 'Runtime samples', units: 'calls' },
      ] }} />
    <RoseDrillChart<ActivityRow> title="Block composition" units="blocks" source={backend + '/api/activity/composition'}
      filters={filters} columns={{ category: 'block_type', value: 'count' }} selectionKeys={['block_type']}
      levels={sourceLevels} summary={[{ column: 'total', label: 'Total blocks', units: 'blocks' }]}
      branches={[
        { column: 'block_type', values: ['tool_use', 'tool_result'], levels: toolLevels },
        { column: 'block_type', values: ['hook_fire', 'hook_context'], levels: hookLevels },
      ]} />
    <MetricDrillChart<ActivityRow> title="Hook activity" units="events" source={backend + '/api/activity/hooks'}
      filters={filters} metrics={[
        { column: 'fires', label: 'Fires', units: 'events', levels: hookLevels },
        { column: 'context', label: 'Context', units: 'events', levels: hookLevels },
        { column: 'blocked', label: 'Blocked', units: 'events', levels: [
          { id: 'blocked', title: 'Blocked tools', source: backend + '/api/activity/blocked-tools',
            plot: 'bars', columns: { category: 'tool_name', value: 'count' }, filterKeys: [], selectionKeys: [],
            filters: { ...filters, tool_status: 'blocked' },
            help: 'Hook-blocked summary opens the donor tool-status scope, not a claim these are the same population.' },
        ] },
        { column: 'errors', label: 'Errors', units: 'events', levels: [
          { id: 'errors', title: 'Hook errors by event', source: backend + '/api/activity/error-hooks',
            plot: 'bars', columns: { category: 'hook_event', value: 'count' }, filterKeys: [], selectionKeys: [],
            filters: { ...filters, event_subtype: 'hook_non_blocking_error' } },
        ] },
      ]} />
    <RingGaugeDrillChart<ActivityRow> title="Tool outcomes" units="%"
      source={backend + (missingRate ? '/api/activity/missing-outcomes' : '/api/activity/outcomes')}
      filters={filters} columns={{ category: 'tool_status', value: 'rate_pct' }}
      selectionKeys={['tool_status']} levels={statusLevels}
      summary={[{ column: 'total', label: 'Total outcomes', units: 'events' }]}
      gaugeSlots={unconfiguredSlot ? [] : [
        { id: 'success', label: 'Success', center: ['16.7%', '50%'], radius: '27%' },
        { id: 'error', label: 'Error', center: ['50%', '50%'], radius: '27%' },
        { id: 'blocked', label: 'Blocked', center: ['83.3%', '50%'], radius: '27%' },
      ]} />
  </>
}
