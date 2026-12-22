import { StampCell, Table } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { ServedCount, ServedFlag, ServedText } from './display'
import { WorkDiagnostics } from './ProcessingDiagnostics'
import type { ProcessingWorker } from './api'

export function ActiveWork({ workers }: { workers: ProcessingWorker[] | null }) {
  return <WorkspaceSection title="Active work" wide>
    {workers && workers.length > 0
      ? <Table caption="Active workers" bounded>
        <thead><tr>
          <th><ColumnHeading>Work</ColumnHeading></th>
          <th><ColumnHeading>Stage</ColumnHeading></th>
          <th><ColumnHeading>Model</ColumnHeading></th>
          <th><ColumnHeading>Reasoning effort</ColumnHeading></th>
          <th><ColumnHeading>Thinking</ColumnHeading></th>
          <th><ColumnHeading>Started</ColumnHeading></th>
          <th><ColumnHeading>Elapsed (s)</ColumnHeading></th>
          <th><ColumnHeading>Attempt</ColumnHeading></th>
          <th><ColumnHeading>Retry limit</ColumnHeading></th>
          <th><ColumnHeading>Details</ColumnHeading></th>
        </tr></thead>
        <tbody>{workers.map(worker => <tr key={worker.work_key}>
          <td><ServedText value={worker.work_label} /></td>
          <td><ServedText value={worker.stage_label ?? worker.stage} /></td>
          <td><ServedText value={worker.model} /></td>
          <td><ServedText value={worker.reasoning_effort} /></td>
          <td><ServedFlag value={worker.thinking_enabled} /></td>
          <StampCell value={worker.started_at} />
          <ServedCount value={worker.elapsed_seconds} />
          <ServedCount value={worker.attempt_count} />
          <ServedCount value={worker.retry_limit} />
          <td><WorkDiagnostics work={worker} /></td>
        </tr>)}</tbody>
      </Table>
      : <ContentState status="empty" detail={workers === null
        ? 'Active worker assignments are not reported for this view.'
        : 'No active worker is reported.'} />}
  </WorkspaceSection>
}
