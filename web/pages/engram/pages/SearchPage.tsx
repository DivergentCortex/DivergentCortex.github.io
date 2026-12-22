import { useState } from 'react'
import { FileText, Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { Input, Textarea } from '@/core/components/FormControls'
import { RecordBlock } from '@/core/components/RecordBlock'
import { Table } from '@/core/components/DataSurfaces'
import { ControlRow, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { PageToolbar, ToolbarField } from '@/core/layout/PageToolbar'
import { CollectionPicker, LibraryWorkspace, QueryState, Status, useCollections } from '../features/library/WorkspaceParts'
import { DocumentDialog } from '../features/library/DocumentDialog'
import { request, type SearchResult } from '../features/library/api'

type RankedSearch = SearchResult & { selected_passage_id?: number | null }

export default function SearchPage() {
  const scope = useCollections({ global: true })
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState<{ query: string; collection: string } | null>(null)
  const [passageId, setPassageId] = useState<number | null>(null)
  const [documentId, setDocumentId] = useState<number | null>(null)
  const result = useQuery({
    queryKey: ['engram', 'search', search], enabled: search !== null,
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ query: search!.query, group_duplicates: 'true', full_content: 'true' })
      if (search!.collection && search!.collection !== 'all') params.set('collection_id', search!.collection)
      return request<RankedSearch>('/api/search?' + params, signal)
    },
  })
  const active = result.data?.rows.find(row => row.passage_id === (passageId ?? result.data?.selected_passage_id))
  const [copyState, setCopyState] = useState<'copied' | 'failed' | null>(null)
  async function copyExcerpt(content: string) {
    try {
      await navigator.clipboard.writeText(content)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }
  return <LibraryWorkspace title="Search" description="Find passages across the library and inspect their original sources.">
    <form onSubmit={event => { event.preventDefault(); if (query.trim()) { setCopyState(null); setPassageId(null); setSearch({ query: query.trim(), collection: scope.selected }) } }}>
      <PageToolbar aria-label="Search filters">
        <ToolbarField label="Question or keywords" htmlFor="search-query" grow stacked>
          <Input id="search-query" placeholder="Search indexed knowledge" value={query} onChange={event => setQuery(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="Search scope" stacked>
          <CollectionPicker state={scope} all />
        </ToolbarField>
        <Button type="submit" accent="frost" disabled={!query.trim()} pending={result.isFetching}>
          <Search aria-hidden="true" /> Search passages
        </Button>
      </PageToolbar>
    </form>
    {!search && <WorkspaceBand columns={2}>
      <WorkspaceSection title="Ranked passages">
        <ContentState status="empty" detail="Enter a question or keywords to search. Choose a collection to narrow the results." />
      </WorkspaceSection>
      <WorkspaceSection title="Passage reader">
        <ContentState status="empty" detail="Choose a ranked passage to read the full excerpt and open its source." />
      </WorkspaceSection>
    </WorkspaceBand>}
    {search && <QueryState pending={result.isPending} error={result.error}
      empty={result.data?.returned === 0 ? 'No passages matched this search.' : undefined} retry={() => void result.refetch()}>
      {result.data?.retrieval_mode === 'lexical' && <ContentState status="stale" detail="Gemini embedding unavailable. These results use lexical search." />}
      {result.data && <ControlRow>
        <Status tone={result.data.complete ? 'ready' : 'warning'}>{`Showing ${result.data.returned} of ${result.data.available ?? 'not reported'} candidates.${result.data.complete ? '' : ' The retrieval window is limited.'}`}</Status>
      </ControlRow>}
      {result.data && <WorkspaceBand columns={2}>
        <WorkspaceSection title="Ranked passages">
          <Table caption="Matching sources">
            <tbody>{result.data.rows.map(row => <tr key={row.passage_id}>
              <td>
                <Button variant={active?.passage_id === row.passage_id ? 'primary' : 'secondary'}
                  onClick={() => { setCopyState(null); setPassageId(row.passage_id) }}
                  aria-pressed={active?.passage_id === row.passage_id}>{row.title}</Button>
                {row.heading_path && <Status>{row.heading_path}</Status>}
                <Textarea compact readOnly rows={3} aria-label={`Preview of ${row.title}`} value={row.snippet ?? ''} />
              </td>
            </tr>)}</tbody>
          </Table>
        </WorkspaceSection>
        {!active && <WorkspaceSection title="Passage reader">
          <ContentState status="empty" detail="Choose a ranked passage to read the full excerpt and open its source." />
        </WorkspaceSection>}
        {active && <WorkspaceSection title={active.title} caption={active.heading_path ?? undefined}
          actions={<Button compact variant="secondary" onClick={() => void copyExcerpt(active.content ?? '')}>Copy excerpt</Button>}>
          <div role="status">
            {copyState === 'copied' && <Status tone="ready">Excerpt copied</Status>}
            {copyState === 'failed' && <Status tone="warning">Clipboard unavailable. Select the excerpt to copy it manually.</Status>}
          </div>
          <RecordBlock label="Excerpt" body="prose" tone="frost">{active.content}</RecordBlock>
          <WorkspaceSection title="Source documents" surface="atmospheric">
            {(active.provenance ?? [active]).map(source => <RecordBlock key={source.passage_id}
              label="Citation" body="mono" end={<Button variant="secondary" compact onClick={() => setDocumentId(source.document_id)}>
                <FileText aria-hidden="true" /> {source.title}</Button>}>
              {source.path}{source.page != null && ' · page ' + source.page}
            </RecordBlock>)}
          </WorkspaceSection>
        </WorkspaceSection>}
      </WorkspaceBand>}
    </QueryState>}
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
  </LibraryWorkspace>
}
