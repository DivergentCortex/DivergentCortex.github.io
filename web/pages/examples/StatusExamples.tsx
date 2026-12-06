import { Activity, AlertTriangle, CheckCircle2, Circle, XCircle } from '@/core/components/icons'
import { StatusCard, StatusCardSkeleton, type StatusCardProps } from '@/core/components/StatusCard'
import { StatusCardGrid } from '@/core/components/StatusCardGrid'
import { IconBadge, MetricPill, Table, TableSkeleton } from '@/core/components/DataSurfaces'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { Loader } from '@/core/loading/Loader'
import { useApiRows } from '@/core/runtime/useApiRows'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'

interface StatusCardRow extends StatusCardProps { status_card_id: number }

export function StatusExamples() {
  const { data, isPending, isError, error } = useApiRows<StatusCardRow>('/api/status/cards')
  if (isPending) return <>
    <WorkspaceSection title="Live status cards" wide>
      <StatusCardGrid><StatusCardSkeleton /><StatusCardSkeleton /><StatusCardSkeleton /><StatusCardSkeleton /></StatusCardGrid>
      <Loader variant="inline" label="Loading status badges" />
    </WorkspaceSection>
    <WorkspaceSection title="Dense table" wide><TableSkeleton label="Loading status card evidence" /></WorkspaceSection>
  </>
  if (isError) return <ErrorNotice title="Example cards unavailable" detail={error.message} />
  if (data.complete !== 1) return <ErrorNotice title="Incomplete example list" detail="The server did not return the complete card list." />
  return (
    <>
      <WorkspaceSection title="Live status cards" wide>
        <StatusCardGrid>{data.rows.map((row) => <StatusCard key={row.status_card_id} {...row} />)}</StatusCardGrid>
        <ControlRow>
          <IconBadge icon={CheckCircle2} tone="ok">Healthy</IconBadge>
          <IconBadge icon={AlertTriangle} tone="warning">Warning</IconBadge>
          <IconBadge icon={XCircle} tone="critical">Critical</IconBadge>
          <IconBadge icon={Circle}>Unknown</IconBadge>
          <IconBadge icon={Activity} tone="frost">Telemetry</IconBadge>
          <MetricPill tone="violet">Near space</MetricPill>
          <MetricPill tone="sodium">Revealed result</MetricPill>
        </ControlRow>
      </WorkspaceSection>
      <WorkspaceSection title="Dense table" wide>
        <Table caption="Status card evidence">
          <thead><tr><th scope="col">Status card label</th><th scope="col">Status card value</th><th scope="col">Status card state</th><th scope="col">Status card detail</th></tr></thead>
          <tbody>{data.rows.map((row) => <tr key={row.status_card_id}>
            <th scope="row">{row.status_card_label}</th>
            <td>{row.status_card_value}</td>
            <td data-tone={row.status_card_state} className={row.status_card_state === 'idle' ? 'cortex-tone--quiet' : `cortex-tone--${row.status_card_state}`}>{row.status_card_state}</td>
            <td>{row.status_card_detail}</td>
          </tr>)}</tbody>
        </Table>
      </WorkspaceSection>
    </>
  )
}
