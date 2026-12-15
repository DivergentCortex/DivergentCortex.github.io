import { Table } from '@/core/components/DataSurfaces'
import { SummaryReading } from '@/core/components/SummaryReading'
import { useTelemetryData } from './data/useTelemetryData'
import { text } from './data/served'


export function TelemetrySummary() {
  const { apiData } = useTelemetryData(['summary'])
  const summary = apiData.summary?.rows?.[0] ?? null
  // No envelope yet is a read in flight; a served error fails every reading.
  const pending = !apiData.summary
  const failed = Boolean(apiData.summary?.error)
  const reading = (value: unknown, unit: string) => value === null || value === undefined || value === '' ? null : text(value, unit)
  return (
    <Table caption="Telemetry">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="gpu_temp_c"><th scope="row">GPU temperature</th><td>
          <SummaryReading pending={pending} failed={failed} value={reading(summary?.gpu_temp_c, '°C')} />
        </td></tr>
        <tr data-field="vram_used_percent"><th scope="row">vram</th><td>
          <SummaryReading pending={pending} failed={failed} value={reading(summary?.vram_used_percent, '%')} />
        </td></tr>
      </tbody>
    </Table>
  )
}
