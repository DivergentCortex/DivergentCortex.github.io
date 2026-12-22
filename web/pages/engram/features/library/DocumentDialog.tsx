import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { RecordBlock } from '@/core/components/RecordBlock'
import { ProseCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Status } from './WorkspaceParts'
import { useQuery } from '@tanstack/react-query'
import { ContentState } from '@/core/components/ContentState'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { request, type Envelope, type Passage } from './api'

function PassageRecord({ row }: { row: Passage }) {
  const [open, setOpen] = useState(false)
  return <RecordBlock body="prose" tone="frost" label={row.heading_path || row.title}
    meta={row.page != null && <Status>{`Page ${row.page}`}</Status>}
    end={row.semantic_mentions && row.semantic_mentions.length > 0 && <Button compact variant="secondary"
      aria-expanded={open} onClick={() => setOpen(!open)}>Model discoveries</Button>}>
    <p>{row.content}</p>
    {open && <Table caption="Model discoveries" bounded>
      <thead><tr><th scope="col"><ColumnHeading>Mention</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th></tr></thead>
      <tbody>{row.semantic_mentions?.map(({ kind, label }) => <tr key={JSON.stringify([kind, label])}>
        <ProseCell text={label} /><TagCell tone="frost">{kind}</TagCell>
      </tr>)}</tbody>
    </Table>}
  </RecordBlock>
}

export function DocumentDialog({ document_id, onClose }: { document_id: number | null; onClose: () => void }) {
  const document = useQuery({
    queryKey: ['engram', 'document', document_id],
    enabled: document_id !== null,
    queryFn: ({ signal }) => request<Envelope<Passage>>(`/api/documents/${document_id}`, signal),
  })
  const source = document.data?.rows.find(row => row.document_id === document_id)
  return <Dialog open={document_id !== null} onClose={onClose} title={source?.title ?? 'Document passages'} focusPanel>
    {document.isLoading && <ContentState status="loading" />}
    {document.isError && <ContentState status="error" detail={document.error.message} onRetry={() => void document.refetch()} />}
    {document.data && <DialogBody>
      {!document.data.complete && <Status tone="warning">{`${document.data.returned} of ${document.data.available} passages shown`}</Status>}
      {document.data.returned === 0 && <ContentState status="empty" detail="No passages are available for this document." />}
      {document.data.rows.map(row => <PassageRecord key={row.passage_id} row={row} />)}
    </DialogBody>}
  </Dialog>
}
