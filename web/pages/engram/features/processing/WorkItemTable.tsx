import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { StampCell, Table } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { PageButtons, TablePager } from '../library/WorkspaceParts'
import { ServedCount, ServedFlag, ServedStateCell, ServedText } from './display'
import { WorkDiagnostics } from './ProcessingDiagnostics'
import type { ProcessingWorkItem } from './api'

export function WorkItemTable({ rows, returned, available, complete, nextOffset, offset, onOffset }: {
  rows: ProcessingWorkItem[]
  returned: number
  available: number
  complete: boolean
  nextOffset?: number | null
  offset: number
  onOffset: (offset: number) => void
}) {
  const [open, setOpen] = useState(false)
  return <WorkspaceSection title="Work items" wide
    actions={<Button compact variant="secondary" aria-expanded={open} aria-controls="work-items"
      onClick={() => setOpen(value => !value)}>
      <ChevronDown aria-hidden="true" /> {open ? 'Hide work items' : 'Show work items'}
    </Button>}>
    <div id="work-items" hidden={!open}>
      {open && (rows.length > 0
        ? <>
          <Table caption="Processing work items" bounded>
            <thead><tr>
              <th><ColumnHeading>Stage</ColumnHeading></th>
              <th><ColumnHeading>Work</ColumnHeading></th>
              <th><ColumnHeading>Status</ColumnHeading></th>
              <th><ColumnHeading>Disabled</ColumnHeading></th>
              <th><ColumnHeading>Attempt</ColumnHeading></th>
              <th><ColumnHeading>Retry limit</ColumnHeading></th>
              <th><ColumnHeading>Retry delay (s)</ColumnHeading></th>
              <th><ColumnHeading>Next eligible</ColumnHeading></th>
              <th><ColumnHeading>Remaining (s)</ColumnHeading></th>
              <th><ColumnHeading>Recoverable</ColumnHeading></th>
              <th><ColumnHeading>Elapsed (s)</ColumnHeading></th>
              <th><ColumnHeading>Issue</ColumnHeading></th>
              <th><ColumnHeading>Collection</ColumnHeading></th>
              <th><ColumnHeading>Details</ColumnHeading></th>
            </tr></thead>
            <tbody>{rows.map(item => <tr key={item.work_key}>
              <td><ServedText value={item.stage_label ?? item.stage} /></td>
              <td><ServedText value={item.work_label} /></td>
              <ServedStateCell value={item.status} state={item.status_state} />
              <td><ServedFlag value={item.is_disabled} /></td>
              <ServedCount value={item.attempt_count} />
              <ServedCount value={item.retry_limit} />
              <ServedCount value={item.retry_delay_seconds} />
              <StampCell value={item.next_eligible_at} />
              <ServedCount value={item.remaining_seconds} />
              <td><ServedFlag value={item.is_recoverable} /></td>
              <ServedCount value={item.elapsed_seconds} />
              <td><ServedText value={item.error_summary} /></td>
              <td><ServedText value={item.collection_name} /></td>
              <td><WorkDiagnostics work={item} /></td>
            </tr>)}</tbody>
          </Table>
          <TablePager summary={`Showing ${returned} of ${available}; ${complete ? 'the list is complete.' : 'more work is available.'}`}
            offset={offset} next={nextOffset} onChange={onOffset} />
        </>
        : <>
          <ContentState status="empty" detail={available > 0
            ? 'No work items are on this page.'
            : 'No work items are reported for this scope.'} />
          {available > 0 && <PageButtons offset={offset} next={nextOffset} onChange={onOffset} />}
        </>)}
    </div>
  </WorkspaceSection>
}
