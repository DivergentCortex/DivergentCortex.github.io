import { useState } from 'react'
import { StampCell, Table } from '@/core/components/DataSurfaces'
import { servedValueState } from '@/core/components/StateValue'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { Button } from '@/core/components/Button'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { WorkRecord } from './ProcessingDiagnostics'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { PageButtons, Status, TablePager } from '../library/WorkspaceParts'
import { ServedCount, ServedFlag, ServedStateCell, ServedText } from './display'
import type { ProcessingFailure } from './api'

export function FailureLog({ failures, returned, available, complete, nextOffset, offset, onOffset }: {
  failures: ProcessingFailure[] | null
  returned: number
  available: number
  complete: boolean
  nextOffset?: number | null
  offset: number
  onOffset: (offset: number) => void
}) {
  const [selected, setSelected] = useState<ProcessingFailure | null>(null)
  return <WorkspaceSection title="Failures">
    {failures && failures.length > 0
      ? <>
        <Table caption="Unsuccessful work" bounded>
        <thead><tr>
          <th><ColumnHeading>Stage</ColumnHeading></th>
          <th><ColumnHeading>Status</ColumnHeading></th>
          <th><ColumnHeading>Issue</ColumnHeading></th>
          <th><ColumnHeading>Detail</ColumnHeading></th>
          <th><ColumnHeading>Assigned</ColumnHeading></th>
          <th><ColumnHeading>Attempt</ColumnHeading></th>
          <th><ColumnHeading>Retry limit</ColumnHeading></th>
          <th><ColumnHeading>Previous attempts</ColumnHeading></th>
          <th><ColumnHeading>Recoverable</ColumnHeading></th>
          <th><ColumnHeading>Last attempt</ColumnHeading></th>
        </tr></thead>
        <tbody>{failures.map(failure => <tr key={failure.work_key}>
          <td><ServedText value={failure.stage_label ?? failure.stage} /></td>
          <ServedStateCell value={failure.status} state={failure.status_state} />
          <td><ServedText value={failure.error_summary} /></td>
          <td><Button compact variant="quiet" onClick={() => setSelected(failure)}>Failure detail</Button></td>
          <td><ServedText value={failure.work_label} /></td>
          <ServedCount value={failure.attempt_count} />
          <ServedCount value={failure.retry_limit} />
          <ServedCount value={failure.previous_attempts} />
          <td><ServedFlag value={failure.is_recoverable} /></td>
          <StampCell value={failure.last_attempt_at} />
        </tr>)}</tbody>
      </Table>
      <TablePager summary={`Showing ${returned} of ${available}; ${complete ? 'the list is complete.' : 'more failures are available.'}`}
        offset={offset} next={nextOffset} onChange={onOffset} />
      </>
      : <>
        <ContentState status="empty" detail={available > 0
          ? 'No failure rows are on this page.'
          : 'No failed, interrupted or exhausted work is reported.'} />
        {available > 0 && <PageButtons offset={offset} next={nextOffset} onChange={onOffset} />}
      </>}
    <Dialog open={selected !== null} onClose={() => setSelected(null)} title="Failure detail" focusPanel>
      {selected && <DialogBody>
        <ControlRow>
          <Status tone={servedValueState(selected.status_state) ?? 'info'}>{`${selected.stage_label ?? selected.stage} reports ${selected.status}`}</Status>
          <Status>{`Attempt ${selected.attempt_count ?? 'not reported'} of ${selected.retry_limit ?? 'not reported'}`}</Status>
          <Status tone={selected.is_recoverable == null ? 'missing' : selected.is_recoverable ? 'ready' : 'critical'}>
            {selected.is_recoverable == null ? 'Recoverability not reported'
              : selected.is_recoverable ? 'Automatic recovery remains possible' : 'Automatic recovery is exhausted'}
          </Status>
        </ControlRow>
        <WorkRecord work={selected} />
      </DialogBody>}
    </Dialog>
  </WorkspaceSection>
}
