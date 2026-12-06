import { FactWell } from '@/core/components/OverviewModal'
import type { ValueState } from '@/core/components/StateValue'
import { FactStrip } from '@/core/layout/FactStrip'
import strings from '../config/page-text.json'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData } from '../data/types'

const factTone: Partial<Record<ValueState, 'ok' | 'warning' | 'critical'>> = {
  ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical',
}

type HeaderLabels = Record<'vram' | 'tokens_per_second', string>
type OverviewLabels = Record<'model' | 'gpu_temperature' | 'last_sample' | 'illustrative', string>
const header = (strings as { header: HeaderLabels }).header
const labels = (strings as { overview_readouts: OverviewLabels }).overview_readouts
const pageTitle = (strings as { page_title: string }).page_title

export function OverviewReadouts({ apiData }: { apiData: ApiData }) {
  const summary = firstRow(apiData, 'summary')
  const vram = summary?.vram_used_gb == null || summary.vram_total_gb == null
    ? text(null)
    : `${text(summary.vram_used_gb)} / ${text(summary.vram_total_gb, 'GiB')}`

  return <FactStrip size="wide" role="group" aria-label={pageTitle}>
    {Boolean(summary?.model_loaded) && <FactWell label={labels.model}>{text(summary?.model_loaded)}</FactWell>}
    {summary?.tokens_per_second != null && <FactWell label={header.tokens_per_second}>{text(summary.tokens_per_second)}</FactWell>}
    <FactWell label={header.vram} tone={factTone[stateOf(summary, 'vram_value_state', 'vram_used_percent')]}
      note={summary?.vram_used_percent == null ? undefined : text(summary.vram_used_percent, '%')}>
      {vram}
    </FactWell>
    <FactWell label={labels.gpu_temperature} tone={factTone[stateOf(summary, 'gpu_temp_value_state', 'gpu_temp_c')]}>
      {text(summary?.gpu_temp_c, '°C')}
    </FactWell>
    {rowsOf(apiData, 'runtimes').map(row => (
      <FactWell key={String(row.runtime)} label={text(row.runtime)} tone={factTone[stateOf(row, 'runtime_value_state', 'runtime_state')]}>
        {text(row.runtime_state)}
      </FactWell>
    ))}
    <FactWell label={labels.last_sample}>
      {summary?.sample_age_seconds == null ? text(null) : `${text(summary.sample_age_seconds, 's')} ago`}
    </FactWell>
  </FactStrip>
}
