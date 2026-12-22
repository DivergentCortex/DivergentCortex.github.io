import { StampCell, Table } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { PageButtons, TablePager } from '../library/WorkspaceParts'
import { ServedCount, ServedFlag, ServedText } from './display'
import { WorkDiagnostics } from './ProcessingDiagnostics'
import type { ProcessingRetry } from './api'

export function RetryQueue({ retries, returned, available, complete, nextOffset, offset, onOffset }: {
  retries: ProcessingRetry[] | null
  returned: number
  available: number
  complete: boolean
  nextOffset?: number | null
  offset: number
  onOffset: (offset: number) => void
}) {
  return <WorkspaceSection title="Retries">
    {retries && retries.length > 0
      ? <>
        <Table caption="Work awaiting retry" bounded>
          <thead><tr>
            <th><ColumnHeading>Stage</ColumnHeading></th>
            <th><ColumnHeading>Work</ColumnHeading></th>
            <th><ColumnHeading>Reason</ColumnHeading></th>
            <th><ColumnHeading>Next eligible</ColumnHeading></th>
            <th><ColumnHeading>Remaining (s)</ColumnHeading></th>
            <th><ColumnHeading>Retry delay (s)</ColumnHeading></th>
            <th><ColumnHeading>Attempt</ColumnHeading></th>
            <th><ColumnHeading>Retry limit</ColumnHeading></th>
            <th><ColumnHeading>Recoverable</ColumnHeading></th>
            <th><ColumnHeading>Details</ColumnHeading></th>
          </tr></thead>
          <tbody>{retries.map(retry => <tr key={retry.work_key}>
            <td><ServedText value={retry.stage_label ?? retry.stage} /></td>
            <td><ServedText value={retry.work_label} /></td>
            <td><ServedText value={retry.error_summary} /></td>
            <StampCell value={retry.next_eligible_at} />
            <ServedCount value={retry.remaining_seconds} />
            <ServedCount value={retry.retry_delay_seconds} />
            <ServedCount value={retry.attempt_count} />
            <ServedCount value={retry.retry_limit} />
            <td><ServedFlag value={retry.is_recoverable} /></td>
            <td><WorkDiagnostics work={retry} /></td>
          </tr>)}</tbody>
        </Table>
        <TablePager summary={`Showing ${returned} of ${available}; ${complete ? 'the list is complete.' : 'more retries are available.'}`}
          offset={offset} next={nextOffset} onChange={onOffset} />
      </>
      : <>
        <ContentState status="empty" detail={available > 0
          ? 'No retry rows are on this page.'
          : 'No work is waiting on a retry deadline.'} />
        {available > 0 && <PageButtons offset={offset} next={nextOffset} onChange={onOffset} />}
      </>}
  </WorkspaceSection>
}
