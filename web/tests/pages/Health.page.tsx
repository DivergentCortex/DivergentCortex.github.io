import { Table } from '@/core/components/DataSurfaces'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { Workspace, WorkspaceSection } from '@/core/layout/Workspace'
import { Loader } from '@/core/loading/Loader'
import { useApiResponse } from '@/core/runtime/useApiRows'

interface HealthResponse {
  service: string
  status: string
  version: string
}

export default function HealthPage() {
  const health = useApiResponse<HealthResponse>('/health')
  return (
    <Workspace title="Service health" description="Live response from this website's API.">
      <WorkspaceSection title="API response">
        {health.isPending && <Loader variant="inline" label="Loading health" />}
        {health.isError && <ErrorNotice title="Health unavailable" detail={health.error.message} />}
        {health.data && <Table caption="Health endpoint">
          <thead><tr><th scope="col">service</th><th scope="col">status</th><th scope="col">version</th></tr></thead>
          <tbody><tr>
            <td data-field="service">{health.data.service}</td>
            <td data-field="status">{health.data.status}</td>
            <td data-field="version">{health.data.version}</td>
          </tr></tbody>
        </Table>}
      </WorkspaceSection>
    </Workspace>
  )
}
