import { FactWell } from '@/core/components/OverviewModal'
import type { ValueState } from '@/core/components/StateValue'
import { FactStrip } from '@/core/layout/FactStrip'
import strings from '../config/page-text.json'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData } from '../data/types'
import { SERVED } from '../data/units'
import { TemperatureScale } from './TemperatureScale'

const factTone: Partial<Record<ValueState, 'ok' | 'warning' | 'critical'>> = {
  ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical',
}

/** The served sensor the header reads as the CPU's temperature. */
const CPU_TEMPERATURE_SENSOR = 'CPU package'

type HeaderLabels = Record<'label' | 'model' | 'tokens_per_second' | 'cpu' | 'cpu_temperature' | 'ram' | 'swap' | 'vram' | 'gpu_temperature' | 'last_sample' | 'illustrative', string>
const labels = (strings as { header_readouts: HeaderLabels }).header_readouts

/** The machine's everyday readings, the same strip at the top of every Telemetry page, each in its served band. */
export function HeaderReadouts({ apiData }: { apiData: ApiData }) {
  const summary = firstRow(apiData, 'summary')
  const cpu = firstRow(apiData, 'cpu_now')
  const memory = firstRow(apiData, 'memory')
  const cpuTemperature = rowsOf(apiData, 'sensors').find(row => row.sensor_label === CPU_TEMPERATURE_SENSOR) ?? null
  const pair = (used: unknown, total: unknown, unit: string) =>
    used == null || total == null ? text(null) : `${text(used)} / ${text(total, unit)}`

  return <FactStrip size="wide" role="group" aria-label={labels.label}>
    {Boolean(summary?.model_loaded) && <FactWell label={labels.model}>{text(summary?.model_loaded)}</FactWell>}
    {summary?.tokens_per_second != null && <FactWell label={labels.tokens_per_second}>{text(summary.tokens_per_second)}</FactWell>}
    <FactWell label={labels.cpu} tone={factTone[stateOf(cpu, 'util_value_state', 'util_percent')]}
      note={cpu?.[SERVED.clock.col] == null ? undefined : text(cpu[SERVED.clock.col], SERVED.clock.unit)}>
      {text(cpu?.util_percent, '%')}
    </FactWell>
    <FactWell label={labels.cpu_temperature} tone={factTone[stateOf(cpuTemperature, 'temp_value_state', 'temp_c')]}
      note={<TemperatureScale label={labels.cpu_temperature} temperature={cpuTemperature?.temp_c} warnsAt={cpuTemperature?.green} limit={cpuTemperature?.red}
        state={stateOf(cpuTemperature, 'temp_value_state', 'temp_c')} unmonitored={cpuTemperature?.temp_unmonitored} />}>
      {text(cpuTemperature?.temp_c, '°C')}
    </FactWell>
    <FactWell label={labels.ram} tone={factTone[stateOf(memory, 'mem_value_state', 'mem_used_percent')]}
      note={memory?.mem_used_percent == null ? undefined : text(memory.mem_used_percent, '%')}>
      {pair(memory?.[SERVED.memUsed.col], memory?.[SERVED.memTotal.col], SERVED.memTotal.unit)}
    </FactWell>
    <FactWell label={labels.vram} tone={factTone[stateOf(summary, 'vram_value_state', 'vram_used_percent')]}
      note={summary?.vram_used_percent == null ? undefined : text(summary.vram_used_percent, '%')}>
      {pair(summary?.[SERVED.vramUsed.col], summary?.[SERVED.vramTotal.col], SERVED.vramTotal.unit)}
    </FactWell>
    <FactWell label={labels.swap} tone={factTone[stateOf(memory, 'swap_value_state', 'swap_used_percent')]}
      note={memory?.swap_used_percent == null ? undefined : text(memory.swap_used_percent, '%')}>
      {pair(memory?.[SERVED.swapUsed.col], memory?.[SERVED.swapTotal.col], SERVED.swapTotal.unit)}
    </FactWell>
    <FactWell label={labels.gpu_temperature} tone={factTone[stateOf(summary, 'gpu_temp_value_state', 'gpu_temp_c')]}
      note={<TemperatureScale label={labels.gpu_temperature} temperature={summary?.gpu_temp_c} warnsAt={undefined} limit={summary?.gpu_temp_red}
        state={stateOf(summary, 'gpu_temp_value_state', 'gpu_temp_c')} unmonitored={summary?.gpu_temp_unmonitored} />}>
      {text(summary?.gpu_temp_c, '°C')}
    </FactWell>
    {rowsOf(apiData, 'runtimes').map(row => (
      <FactWell key={String(row.runtime)} label={text(row.runtime)} tone={factTone[stateOf(row, 'runtime_value_state', 'runtime_state')]}>
        {text(row.runtime_state)}
      </FactWell>
    ))}
    <FactWell label={labels.last_sample} >
      {summary?.sample_age_seconds == null ? text(summary?.sampled_at) : `${text(summary.sample_age_seconds, 's')} ago`}
    </FactWell>
  </FactStrip>
}
