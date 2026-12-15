import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { Table } from '@/core/components/DataSurfaces'
import { SummaryReading } from '@/core/components/SummaryReading'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import type { HealthCapture } from './data/types'

/** The Overview card reads the current health response from Palimpsest. */
export function PalimpsestSummary() {
  const health = useLiveResponse<HealthCapture>('/upstream/palimpsest/api/health', 5000)
  useEffect(() => {
    if (health.error) logError(health.error, { source: 'PalimpsestSummary health' })
    else if (health.data?.ok === false) logError(new Error('Palimpsest health read failed'), { source: 'PalimpsestSummary health' })
  }, [health.error, health.data])
  const failed = health.isError || !health.data?.ok
  const engine_state = health.data?.engine_state
  const degraded = health.data?.degraded
  return (
    <Table caption="Palimpsest engine">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="engine_state"><th scope="row">engine</th><td>
          <SummaryReading pending={health.isPending} failed={failed} value={engine_state} tone={engine_state === 'running' ? 'ok' : 'quiet'} />
        </td></tr>
        <tr data-field="degraded"><th scope="row">status</th><td>
          <SummaryReading pending={health.isPending} failed={failed} value={degraded == null ? null : `degraded: ${degraded}`} tone={degraded ? 'warning' : 'ok'} />
        </td></tr>
      </tbody>
    </Table>
  )
}
