import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { Table } from '@/core/components/DataSurfaces'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import type { HealthCapture } from './data/types'

/** The Overview card reads the current health response from Palimpsest. */
export function PalimpsestSummary() {
  const health = useLiveResponse<HealthCapture>('/upstream/palimpsest/api/health', 5000)
  useEffect(() => {
    if (health.error) logError(health.error, { source: 'PalimpsestSummary health' })
  }, [health.error])
  const engine_state = health.isPending ? 'loading' : health.isError || !health.data?.ok ? 'unavailable' : health.data.engine_state ?? 'not reported'
  const degraded = health.isPending ? 'loading' : health.isError || !health.data?.ok ? 'unavailable' : health.data.degraded == null ? 'not reported' : `degraded: ${health.data.degraded}`
  return (
    <Table caption="Palimpsest engine">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="engine_state"><th scope="row">engine</th><td>{engine_state}</td></tr>
        <tr data-field="degraded"><th scope="row">status</th><td>{degraded}</td></tr>
      </tbody>
    </Table>
  )
}
