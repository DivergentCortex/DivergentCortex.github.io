import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { Table } from '@/core/components/DataSurfaces'
import { SummaryReading } from '@/core/components/SummaryReading'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { stateTone } from './format/stateTone'

interface FleetHealth { ok: boolean; health_status?: { overall?: string | null } }
interface OnlineRoster { ok: boolean; available?: number | null }

/** The Overview card reads health and the online roster from LinchMoot. */
export function LinchMootSummary() {
  const health = useLiveResponse<FleetHealth>('/upstream/linchmoot/api/linchmoot/fleet?view=health', 5000)
  const roster = useLiveResponse<OnlineRoster>('/upstream/linchmoot/api/linchmoot/agents?view=roster&only_online=true&page=1&page_size=100', 5000)
  useEffect(() => {
    if (health.error) logError(health.error, { source: 'LinchMootSummary health' })
    else if (health.data?.ok === false) logError(new Error('LinchMoot health read failed'), { source: 'LinchMootSummary health' })
  }, [health.error, health.data])
  useEffect(() => {
    if (roster.error) logError(roster.error, { source: 'LinchMootSummary roster' })
    else if (roster.data?.ok === false) logError(new Error('LinchMoot roster read failed'), { source: 'LinchMootSummary roster' })
  }, [roster.error, roster.data])
  const overall = health.data?.health_status?.overall
  return (
    <Table caption="LinchMoot fleet">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="health"><th scope="row">health</th><td>
          <SummaryReading pending={health.isPending} failed={health.isError || !health.data?.ok} value={overall} tone={stateTone(overall)} />
        </td></tr>
        <tr data-field="online_agents"><th scope="row">online agents</th><td>
          <SummaryReading pending={roster.isPending} failed={roster.isError || !roster.data?.ok} value={roster.data?.available} />
        </td></tr>
      </tbody>
    </Table>
  )
}
