import { useEffect, useRef, useState } from 'react'
import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { servedValueState } from '@/core/components/StateValue'
import { CardHelp, formatCount } from '../features/knowledge/parts'
import { FilePlus2, FileText, FolderOpen, Search, Sparkles } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { ExtractionDetails, ExtractionStatus } from '../features/library/ExtractionDetails'
import { ReadoutCell, Table, TableSkeleton } from '@/core/components/DataSurfaces'
import { Loader } from '@/core/loading/Loader'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { WorkspaceBand, WorkspaceSection, ControlRow } from '@/core/layout/Workspace'
import { navigate } from '@/core/runtime/navigation'
import { CollectionPicker, LIBRARY_NAME, LibraryWorkspace, QueryState, Status, TablePager, findLibrary, useCollections } from '../features/library/WorkspaceParts'
import { request, type Collection, type Document, type Envelope, type IndexRun } from '../features/library/api'
import { DocumentDialog } from '../features/library/DocumentDialog'
import { ReindexControl } from '../features/library/ReindexControl'
import { RunProgress } from '../features/library/RunProgress'

const libraryKey = ['engram', 'shared-library']
const libraryHelp = {
  subject: 'Shared library coverage',
  shows: 'Registered sources, indexed documents and searchable passages in the shared library.',
  read: 'One source can supply many documents. Open a document below to inspect its passages.',
  request: 'GET /api/collections',
  fields: [
    { name: 'sources_count', meaning: 'Registered files and directories.' },
    { name: 'documents_count', meaning: 'Documents stored for this collection.' },
    { name: 'passages_count', meaning: 'Stored passages for retrieval.' },
  ],
  filters: 'The shared library only. Administrative collections are separate.',
}

async function ensureLibrary(signal: AbortSignal) {
  const existing = await findLibrary(signal)
  if (existing) return existing
  try {
    return await request<Collection>('/api/collections', signal, { name: LIBRARY_NAME })
  } catch (error) {
    const created = await findLibrary(signal)
    if (!created) throw error
    return created
  }
}

function Inventory({ collectionId, refresh = false }: { collectionId: number; refresh?: boolean }) {
  const [documentId, setDocumentId] = useState<number | null>(null)
  const [documentOffset, setDocumentOffset] = useState(0)
  const [diagnosticsId, setDiagnosticsId] = useState<number | null>(null)
  const documents = useQuery({
    queryKey: ['engram', 'documents', collectionId, documentOffset],
    queryFn: ({ signal }) => request<Envelope<Document>>(
      '/api/collections/' + collectionId + '/documents?offset=' + documentOffset, signal),
    refetchInterval: refresh ? 5000 : false,
  })
  const inventory = documents.data
  return <>
    <QueryState pending={documents.isPending} error={documents.error}
      empty={inventory?.returned === 0 ? 'No documents to show yet.' : undefined}
      retry={() => void documents.refetch()}>
          {inventory && <><Table caption="Imported documents" bounded>
            <thead><tr><th><ColumnHeading>Document</ColumnHeading></th><th><ColumnHeading>Status</ColumnHeading></th><th><ColumnHeading>Knowledge extraction</ColumnHeading></th><th><ColumnHeading>Processing details</ColumnHeading></th><th><ColumnHeading>Passages</ColumnHeading></th></tr></thead>
            <tbody>{inventory.rows.map(row => <tr key={row.document_id} data-extraction={row.semantic_error_code === 'semantic_partial' ? 'partial' : row.semantic_status}>
              <td>
                <ControlRow>
                  <Button compact variant="secondary"
                    disabled={row.passage_count == null || row.passage_count === 0}
                    onClick={() => setDocumentId(row.document_id)}><FileText aria-hidden="true" /> {row.title}</Button>
                  <Status>{row.path}</Status>
                </ControlRow>
              </td>
              <td><Status tone={servedValueState(row.document_status_state)}>{row.document_status}</Status></td>
              <td><ExtractionStatus row={row} /></td>
              <td>{(Boolean(row.semantic_runs?.length) || row.semantic_error_code) &&
                <Button compact variant="secondary" onClick={() => setDiagnosticsId(row.document_id)}
                  aria-label={`Processing details for ${row.title}`}>Details</Button>}</td>
              <ReadoutCell tone="violet">{formatCount(row.passage_count)}</ReadoutCell>
            </tr>)}</tbody>
          </Table><TablePager summary={`Showing ${formatCount(inventory.returned)} of ${formatCount(inventory.available)} documents`}
            offset={documentOffset} next={inventory.next_offset} onChange={setDocumentOffset} /></>}
    </QueryState>
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
    <ExtractionDetails row={inventory?.rows.find(row => row.document_id === diagnosticsId)}
      onClose={() => setDiagnosticsId(null)} />
  </>
}

function AdministrativeInventory() {
  const state = useCollections()
  const selected = state.collections.data?.rows.find(row => String(row.collection_id) === state.selected)
  return <>
    <CollectionPicker state={state} />
    {selected && <Inventory key={selected.collection_id} collectionId={selected.collection_id} />}
  </>
}

export default function LibraryPage() {
  const client = useQueryClient()
  const [administration, setAdministration] = useState(false)
  const [registeredPath, setRegisteredPath] = useState<string | null>(null)
  const library = useQuery({
    queryKey: libraryKey,
    queryFn: ({ signal }) => findLibrary(signal),
    refetchInterval: 15_000,
  })
  const pendingImport = useRef<AbortController | null>(null)
  useEffect(() => () => {
    pendingImport.current?.abort()
    pendingImport.current = null
  }, [])
  const action = useMutation({
    mutationFn: async (kind: 'file' | 'directory' | 'index') => {
      pendingImport.current?.abort()
      pendingImport.current = new AbortController()
      const { signal } = pendingImport.current
      let collection = library.data
      if (kind !== 'index') {
        setRegisteredPath(null)
        const picked = await request<{ path: string | null }>('/api/library/select', signal, { kind })
        if (picked.path === null) return null
        collection = await ensureLibrary(signal)
        await request('/api/collections/' + collection.collection_id + '/sources', signal, { path: picked.path })
        client.setQueryData(libraryKey, collection)
        setRegisteredPath(picked.path)
      }
      if (!collection) throw Error('Import a file or directory before indexing.')
      return request<Pick<IndexRun, 'index_run_id' | 'status' | 'status_state'>>(
        '/api/collections/' + collection.collection_id + '/index-runs', signal, {})
    },
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: libraryKey }),
        client.invalidateQueries({ queryKey: ['engram', 'collections'] }),
        client.invalidateQueries({ queryKey: ['engram', 'documents'] }),
      ])
    },
  })

  return <LibraryWorkspace title="Library" description="Import source files, follow indexing and inspect the evidence in each document.">
    <WorkspaceBand columns="summary">
    <WorkspaceSection title="Import">
      <ControlRow>
        <Button accent="frost" disabled={action.isPending} onClick={() => action.mutate('directory')}>
          <FolderOpen aria-hidden="true" /> Import directory
        </Button>
        <Button variant="secondary" disabled={action.isPending} onClick={() => action.mutate('file')}>
          <FilePlus2 aria-hidden="true" /> Import file
        </Button>
        <Button variant="secondary" onClick={() => navigate('/engram/search')}><Search aria-hidden="true" /> Search</Button>
      </ControlRow>
      {action.isPending && <ContentState status="loading" />}
      {registeredPath && <Status>{registeredPath}</Status>}
      {action.isError && <ContentState status="error" detail={action.error.message} />}
      <div role="status">
        {action.data && <Status tone={servedValueState(action.data.status_state)}>
          {`Index run ${action.data.index_run_id} submitted: ${action.data.status}`}
        </Status>}
        {action.isSuccess && action.data === null && <Status>Import cancelled</Status>}
      </div>
      {action.isError && registeredPath && <Button variant="secondary" onClick={() => action.mutate('index')}>
        <Sparkles aria-hidden="true" /> Retry indexing
      </Button>}
    </WorkspaceSection>
    {library.isPending && <WorkspaceSection title="Shared library coverage" surface="atmospheric">
      <Loader variant="skeleton" label="Loading library coverage" />
    </WorkspaceSection>}
    {library.data && <WorkspaceSection title="Shared library coverage" surface="atmospheric" actions={<CardHelp spec={libraryHelp} />}>
      <FigureCardGrid label="Shared library coverage" density="compact">
        <FigureCard label="Sources" value={formatCount(library.data.sources_count)} valueState={servedValueState(library.data.sources_count_state)} tone={library.data.sources_count == null ? 'quiet' : 'violet'} />
        <FigureCard label="Documents" value={formatCount(library.data.documents_count)} valueState={servedValueState(library.data.documents_count_state)} tone={library.data.documents_count == null ? 'quiet' : 'violet'} />
        <FigureCard label="Passages" value={formatCount(library.data.passages_count)} valueState={servedValueState(library.data.passages_count_state)} tone={library.data.passages_count == null ? 'quiet' : 'violet'} />
      </FigureCardGrid>
    </WorkspaceSection>}
    </WorkspaceBand>
    {library.isPending && <WorkspaceSection title="Index activity" surface="atmospheric">
      <TableSkeleton label="Loading index activity" />
    </WorkspaceSection>}
    {library.data && <WorkspaceBand columns={2}>
      <ReindexControl collectionId={library.data.collection_id} />
      <RunProgress collectionId={library.data.collection_id} />
    </WorkspaceBand>}
    <WorkspaceSection title="Documents" wide>
      <QueryState pending={library.isPending} error={library.error}
        empty={library.isSuccess && !library.data ? 'Import a directory or file to get started.' : undefined}
        retry={() => void library.refetch()}>
        {library.data && <Inventory key={library.data.collection_id} collectionId={library.data.collection_id} refresh />}
      </QueryState>
    </WorkspaceSection>
    <ControlRow>
      <Button variant="secondary" aria-expanded={administration} onClick={() => setAdministration(!administration)}>Administrative collections</Button>
    </ControlRow>
    {administration && <AdministrativeInventory />}
  </LibraryWorkspace>
}
