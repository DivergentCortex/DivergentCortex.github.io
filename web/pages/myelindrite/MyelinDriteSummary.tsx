import { Table } from '@/core/components/DataSurfaces'
import { useLauncherInventory } from './data/liveInventory'

export function MyelinDriteSummary() {
  const { roster, registry } = useLauncherInventory()
  return (
    <Table caption="MyelinDrite">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="agents_online"><th scope="row">agents</th><td>{roster.data?.available ?? (roster.pending ? 'loading' : 'unavailable')}</td></tr>
        <tr data-field="projects_count"><th scope="row">projects</th><td>{registry.data?.projects.length ?? (registry.pending ? 'loading' : 'unavailable')}</td></tr>
      </tbody>
    </Table>
  )
}
