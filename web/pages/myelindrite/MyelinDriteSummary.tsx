import { Table } from '@/core/components/DataSurfaces'
import { SummaryReading } from '@/core/components/SummaryReading'
import { useLauncherInventory } from './data/liveInventory'

export function MyelinDriteSummary() {
  const { roster, registry } = useLauncherInventory()
  return (
    <Table caption="MyelinDrite">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="agents_online"><th scope="row">agents</th><td>
          <SummaryReading pending={roster.pending} failed={!roster.data} value={roster.data?.available} />
        </td></tr>
        <tr data-field="projects_count"><th scope="row">projects</th><td>
          <SummaryReading pending={registry.pending} failed={!registry.data} value={registry.data?.projects.length} />
        </td></tr>
      </tbody>
    </Table>
  )
}
