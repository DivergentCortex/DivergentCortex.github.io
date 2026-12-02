import { FactWell } from '@/core/components/OverviewModal'
import type { ValueState } from '@/core/components/StateValue'
import { FactStrip } from '@/core/layout/FactStrip'
import strings from '@telemetry/strings'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData } from '../data/types'

const factTone: Partial<Record<ValueState, 'ok' | 'warning' | 'critical'>> = {
  ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical',
}

/** The served sensor the header reads as the CPU's temperature. */
const CPU_TEMPERATURE_SENSOR = 'CPU package'

/** The machine's everyday readings, the same strip at the top of every Telemetry page, each in its served band. */
export function HeaderReadouts({ apiData, illustrative }: { apiData: ApiData; illustrative: string | null }) {
  const summary = firstRow(apiData, 'summary')
  const cpu = firstRow(apiData, 'cpu_now')
  const memory = firstRow(apiData, 'memory')
  const disk = firstRow(apiData, 'disk_now')
  const cpuTemperature = rowsOf(apiData, 'sensors').find(row => row.sensor_label === CPU_TEMPERATURE_SENSOR) ?? null
  const labels = strings.header_readouts
  const pair = (used: unknown, total: unknown, unit: string) =>
    used == null || total == null ? text(null) : `${text(used)} / ${text(total, unit)}`

  return <FactStrip size="wide" role="group" aria-label={labels.label}>
    {Boolean(summary?.model_loaded) && <FactWell label={labels.model}>{text(summary?.model_loaded)}</FactWell>}
    {summary?.tokens_per_second != null && <FactWell label={labels.tokens_per_second}>{text(summary.tokens_per_second)}</FactWell>}
    <FactWell label={labels.cpu} tone={factTone[stateOf(cpu, 'util_value_state', 'util_percent')]}
      note={cpu?.clock_ghz == null ? undefined : text(cpu.clock_ghz, 'GHz')}>
      {text(cpu?.util_percent, '%')}
    </FactWell>
    <FactWell label={labels.cpu_temperature} tone={factTone[stateOf(cpuTemperature, 'temp_value_state', 'temp_c')]}>
      {text(cpuTemperature?.temp_c, '°C')}
    </FactWell>
    <FactWell label={labels.ram} tone={factTone[stateOf(memory, 'mem_value_state', 'mem_used_percent')]}
      note={memory?.mem_used_percent == null ? undefined : text(memory.mem_used_percent, '%')}>
      {pair(memory?.mem_used_gb, memory?.mem_total_gb, 'GB')}
    </FactWell>
    <FactWell label={labels.disk} tone={factTone[stateOf(disk, 'disk_value_state', 'disk_used_percent')]}
      note={disk?.disk_used_percent == null ? undefined : text(disk.disk_used_percent, '%')}>
      {pair(disk?.disk_used_gb, disk?.disk_total_gb, 'GB')}
    </FactWell>
    <FactWell label={labels.vram} tone={factTone[stateOf(summary, 'vram_value_state', 'vram_used_percent')]}
      note={summary?.vram_used_percent == null ? undefined : text(summary.vram_used_percent, '%')}>
      {pair(summary?.vram_used_gb, summary?.vram_total_gb, 'GB')}
    </FactWell>
    <FactWell label={labels.gpu_temperature} tone={factTone[stateOf(summary, 'gpu_temp_value_state', 'gpu_temp_c')]}>
      {text(summary?.gpu_temp_c, '°C')}
    </FactWell>
    {rowsOf(apiData, 'runtimes').map(row => (
      <FactWell key={String(row.runtime)} label={text(row.runtime)} tone={factTone[stateOf(row, 'runtime_value_state', 'runtime_state')]}>
        {text(row.runtime_state)}
      </FactWell>
    ))}
    <FactWell label={labels.last_sample} note={illustrative ? labels.illustrative : undefined}>
      {summary?.sample_age_seconds == null ? text(null) : `${text(summary.sample_age_seconds, 's')} ago`}
    </FactWell>
  </FactStrip>
}
