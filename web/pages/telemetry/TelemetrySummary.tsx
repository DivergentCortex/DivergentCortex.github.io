import { Table } from '@/core/components/DataSurfaces'
import { useTelemetryData } from './data/useTelemetryData'
import { text } from './data/served'


export function TelemetrySummary() {
  const { apiData } = useTelemetryData(['summary'])
  const summary = apiData.summary?.rows?.[0] ?? null
  return (
    <Table caption="Telemetry">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="gpu_temp_c"><th scope="row">GPU temperature</th><td>{text(summary?.gpu_temp_c, '°C')}</td></tr>
        <tr data-field="vram_used_percent"><th scope="row">vram</th><td>{text(summary?.vram_used_percent, '%')}</td></tr>
      </tbody>
    </Table>
  )
}
