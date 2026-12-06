import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { Table } from '@/core/components/DataSurfaces'
import { useLiveResponse } from '@/core/runtime/useApiRows'

interface FleetHealth { ok: boolean; health_status?: { overall?: string | null } }
interface OnlineRoster { ok: boolean; available?: number | null }

/** The Overview card reads health and the online roster from Synapse. */
export function SynapseSummary() {
  const health = useLiveResponse<FleetHealth>('/upstream/synapse/api/synapse/fleet?view=health', 5000)
  const roster = useLiveResponse<OnlineRoster>('/upstream/synapse/api/synapse/agents?view=roster&only_online=true&page=1&page_size=100', 5000)
  useEffect(() => {
    if (health.error) logError(health.error, { source: 'SynapseSummary health' })
    else if (health.data?.ok === false) logError(new Error('Synapse health read failed'), { source: 'SynapseSummary health' })
  }, [health.error, health.data])
  useEffect(() => {
    if (roster.error) logError(roster.error, { source: 'SynapseSummary roster' })
    else if (roster.data?.ok === false) logError(new Error('Synapse roster read failed'), { source: 'SynapseSummary roster' })
  }, [roster.error, roster.data])
  const healthValue = health.isPending ? 'loading' : health.isError || !health.data?.ok ? 'unavailable' : health.data.health_status?.overall ?? 'not reported'
  const online = roster.isPending ? 'loading' : roster.isError || !roster.data?.ok ? 'unavailable' : roster.data.available ?? 'not reported'
  return (
    <Table caption="Synapse fleet">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="health"><th scope="row">health</th><td>{healthValue}</td></tr>
        <tr data-field="online_agents"><th scope="row">online agents</th><td>{online}</td></tr>
      </tbody>
    </Table>
  )
}
