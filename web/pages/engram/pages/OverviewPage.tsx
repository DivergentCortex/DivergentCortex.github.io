import { useEffect, useRef, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { BookOpen, GitBranch, Layers, Search } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { CartesianChart } from '@/core/charts/cartesian/CartesianChart'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Dialog } from '@/core/components/Dialog'
import { ErrorBoundary } from '@/core/components/ErrorBoundary'
import { Pill, ProseCell, ReadoutCell, Table, TableSkeleton, TagCell } from '@/core/components/DataSurfaces'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { Loader } from '@/core/loading/Loader'
import { ControlRow, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { navigate } from '@/core/runtime/navigation'
import { LibraryWorkspace, PageButtons, QueryState, Status, useCollections, useHealth, useSharedLibraryIndexRun } from '../features/library/WorkspaceParts'
import { request, type Envelope, type EntityRow } from '../features/library/api'
import { KnowledgeQuality, IntegrationFigures, type OverviewAudit } from '../features/knowledge/KnowledgeQuality'
import { RetrievalProblemQueue } from '../features/knowledge/RetrievalFeedback'
import { PipelineSummary } from '../features/processing/PipelineSummary'
import { CardHelp, ServedQueryState, formatCount } from '../features/knowledge/parts'
import { EvidenceFigures, auditHelp, useKnowledgeAudit } from '../features/knowledge/EvidenceFigures'

const entityHelp = {
  subject: 'Entities Engram knows',
  shows: 'Canonical entities ordered by the number of knowledge items that concern them.',
  read: 'Select an entity on the Knowledge page to read its profile, its items and their standing.',
  request: 'GET /api/entities',
  sqlView: 'knowledge.list_entities',
  fields: [
    { name: 'label', meaning: 'The canonical entity name.' },
    { name: 'kind', meaning: 'The kind the model proposed.' },
    { name: 'item_count', meaning: 'Knowledge items that concern the entity.' },
    { name: 'current_item_count', meaning: 'Items in current standing.' },
    { name: 'contested_item_count', meaning: 'Items disputed without an authorized replacement.' },
  ],
  filters: 'All readable collections, ordered by item count as served.',
  checklist: ['A bound identity without integrated items is still an entity.', 'The read requires migrations 0023 and 0024.'],
}

const coverageHelp = {
  subject: 'Corpus coverage',
  shows: 'Sources, documents and searchable passages per readable collection.',
  read: 'Open a collection to read its document inventory and processing state in the Library.',
  request: 'GET /api/collections',
  sqlView: null,
  fields: [
    { name: 'name', meaning: 'The collection name.' },
    { name: 'sources_count', meaning: 'Imported sources in the collection.' },
    { name: 'documents_count', meaning: 'Indexed documents in the collection.' },
    { name: 'passages_count', meaning: 'Searchable passages in the collection.' },
  ],
  filters: 'Every readable collection, paged as served.',
  checklist: ['Counts describe stored evidence, not knowledge quality.', 'A missing count is not reported; it is never zero.'],
}

const entityColumns = { category: 'label', value: 'item_count' } as const

export default function OverviewPage() {
  const [checksOpen, setChecksOpen] = useState(false)
  const state = useCollections()
  const health = useHealth()
  const audit = useKnowledgeAudit()
  const entities = useQuery({
    queryKey: ['engram', 'entities', 'overview'],
    queryFn: ({ signal }) => request<Envelope<EntityRow>>('/api/entities?limit=8', signal),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
    retry: false,
  })
  const index = useSharedLibraryIndexRun()
  const { library, runs } = index
  const latestRun = index.latestRun

  const auditData = audit.data && Array.isArray(audit.data.rows) ? audit.data : null
  const lastAudit = useRef<OverviewAudit | null>(null)
  useEffect(() => { if (auditData) lastAudit.current = auditData }, [auditData])
  const shownAudit = auditData ?? lastAudit.current

  const entityData = entities.data && Array.isArray(entities.data.rows) ? entities.data : null
  const lastEntities = useRef<Envelope<EntityRow> | null>(null)
  useEffect(() => { if (entityData) lastEntities.current = entityData }, [entityData])
  const shownEntities = entityData ?? lastEntities.current
  const entityRows = shownEntities?.rows ?? []

  const collectionData = state.collections.data && Array.isArray(state.collections.data.rows) ? state.collections.data : null
  const collections = collectionData ?? state.collections.data ?? null

  const runsData = runs.data && Array.isArray(runs.data.rows) ? runs.data : null
  const runsError = library.isError ? library.error : runsData ? null : runs.error
  const runsPending = (library.isPending || (library.data != null && runs.isPending)) && !runsData
  const runsEmpty = library.isFetched && library.data === null
    ? 'The shared library is not reported by this service.'
    : runsData?.returned === 0 ? 'No index run is reported for the shared library.' : undefined

  const emptyReason = latestRun?.is_running === true
    ? latestRun.documents_total == null
      ? `Re-extraction in progress: ${formatCount(latestRun.documents_seen)} documents done so far.`
      : `Re-extraction in progress: ${formatCount(latestRun.documents_seen)} of ${formatCount(latestRun.documents_total)} documents done.`
    : 'No findings are stored yet.'
  const refreshing = audit.isFetching || entities.isFetching || library.isFetching || runs.isFetching || state.collections.isFetching
  const holding = (auditData === null && shownAudit !== null) || (entityData === null && shownEntities !== null) || (runsData === null && runs.data !== undefined)
  return <LibraryWorkspace
    dashboard
    title="Knowledge overview"
    description="What Engram holds, what it is processing, and where its knowledge stands."
  >
    <ControlRow>
      <Button accent="frost" onClick={() => navigate('/engram/knowledge')}><Search aria-hidden="true" /> Explore knowledge</Button>
      <Button variant="secondary" onClick={() => navigate('/engram/library')}><BookOpen aria-hidden="true" /> Open library</Button>
      <Button variant="secondary" onClick={() => navigate('/engram/processing')}><Layers aria-hidden="true" /> Processing</Button>
      <Button variant="secondary" onClick={() => navigate('/engram/relationships')}><GitBranch aria-hidden="true" /> Relationships</Button>
      <Button variant="secondary" onClick={() => navigate('/engram/audit')}>Knowledge audit</Button>
    </ControlRow>
    {(refreshing || holding) && <div role="status">
      <Status tone={holding ? 'warning' : 'info'}>
        {holding ? 'Refreshing overview; showing the last loaded figures' : 'Refreshing overview'}
      </Status>
    </div>}
    {shownAudit && <ErrorBoundary title="Knowledge quality could not be rendered">
      <KnowledgeQuality audit={shownAudit} emptyReason={emptyReason} />
    </ErrorBoundary>}
    <WorkspaceBand grow scroll>
    <ErrorBoundary title="Pipeline progress could not be rendered"><PipelineSummary /></ErrorBoundary>
    <ErrorBoundary title="Answer problems could not be rendered"><RetrievalProblemQueue /></ErrorBoundary>
    {shownAudit && shownAudit.decisions_last_hour !== undefined && <ErrorBoundary title="Throughput figures could not be rendered">
      <IntegrationFigures audit={shownAudit} />
    </ErrorBoundary>}
    <ErrorBoundary title="Stored evidence figures could not be rendered">
    <WorkspaceSection title="What Engram holds" surface="atmospheric"
      actions={<CardHelp spec={auditHelp} />}>
      {audit.isPending && !shownAudit ? <Loader variant="skeleton" label="Loading stored evidence" /> :
        <ServedQueryState pending={false} error={shownAudit ? null : audit.error} retry={() => void audit.refetch()}>
          {shownAudit && <EvidenceFigures audit={shownAudit} />}
        </ServedQueryState>}
    </WorkspaceSection>
    </ErrorBoundary>
    <WorkspaceBand columns={2}>
      <ErrorBoundary title="Entity inventory could not be rendered">
      <WorkspaceSection title="Entities Engram knows" surface="atmospheric"
        actions={<CardHelp spec={entityHelp} />}>
        {entities.isPending && !shownEntities ? <>
          <Loader variant="page" label="Loading entity chart" />
          <TableSkeleton label="Loading entity inventory" />
        </> : <ServedQueryState pending={false} error={shownEntities ? null : entities.error}
          empty={shownEntities?.returned === 0 || (shownEntities && entityRows.length === 0)
            ? 'No canonical entity exists yet. Entities form as discoveries are integrated.' : undefined}
          retry={() => void entities.refetch()}>
          {shownEntities && entityRows.length > 0 && <>
            <CartesianChart rows={entityRows} columns={entityColumns} plot="bars"
              sizing="ranked" units="items" label="Knowledge items per entity" />
            <Table caption="Entities ordered by knowledge items" bounded>
              <thead><tr><th scope="col"><ColumnHeading>Entity</ColumnHeading></th><th scope="col"><ColumnHeading>Items</ColumnHeading></th><th scope="col"><ColumnHeading>Current</ColumnHeading></th><th scope="col"><ColumnHeading>Contested</ColumnHeading></th></tr></thead>
              <tbody>{entityRows.map(row => <tr key={row.object_id}>
                <td><ControlRow><Pill tone="violet">{row.label}</Pill>{row.kind == null ? <RecessedWell valueState="missing">{null}</RecessedWell> : <Pill tone="frost">{row.kind}</Pill>}</ControlRow></td>
                <ReadoutCell tone="violet" valueState={servedValueState(row.item_count_state)}>{row.item_count == null ? null : formatCount(row.item_count)}</ReadoutCell>
                <ReadoutCell tone="ok" valueState={servedValueState(row.current_item_count_state)}>{row.current_item_count == null ? null : formatCount(row.current_item_count)}</ReadoutCell>
                <ReadoutCell valueState={servedValueState(row.contested_item_count_state)} valueThreshold={row.contested_item_count_threshold?.toString()}>
                  {row.contested_item_count == null ? null : formatCount(row.contested_item_count)}
                </ReadoutCell>
              </tr>)}</tbody>
            </Table>
            <ControlRow><Button compact variant="quiet" onClick={() => navigate('/engram/knowledge')}>Explore all entities</Button></ControlRow>
          </>}
        </ServedQueryState>}
      </WorkspaceSection>
      </ErrorBoundary>
      <WorkspaceBand>
      <ErrorBoundary title="Corpus coverage could not be rendered">
      <WorkspaceSection title="Corpus coverage" surface="atmospheric" actions={<CardHelp spec={coverageHelp} />}>
        <QueryState pending={state.collections.isPending && !collectionData} error={collectionData ? null : state.collections.error}
          empty={collections?.returned === 0 ? 'Create a collection in Library to add documents.' : undefined}
          retry={() => void state.collections.refetch()}>
          {collections && collections.rows.length > 0 && <><Table caption="Coverage by collection" bounded><thead><tr>
            <th><ColumnHeading>Collection</ColumnHeading></th><th><ColumnHeading>Documents</ColumnHeading></th><th><ColumnHeading>Passages</ColumnHeading></th>
          </tr></thead><tbody>
            {collections.rows.map(row => <tr key={row.collection_id}>
              <td><ControlRow><Button compact variant="quiet" onClick={() => { state.select(String(row.collection_id)); navigate('/engram/library') }}>{row.name}</Button>
                <Status>{row.sources_count == null ? 'sources not reported' : `${formatCount(row.sources_count)} ${row.sources_count === 1 ? 'source' : 'sources'}`}</Status></ControlRow></td>
              <ReadoutCell tone="violet" valueState={servedValueState(row.documents_count_state)}>{row.documents_count == null ? null : formatCount(row.documents_count)}</ReadoutCell>
              <ReadoutCell tone="violet" valueState={servedValueState(row.passages_count_state)}>{row.passages_count == null ? null : formatCount(row.passages_count)}</ReadoutCell>
            </tr>)}
          </tbody></Table><PageButtons offset={state.offset} next={collections.next_offset} onChange={state.setOffset} /></>}
        </QueryState>
      </WorkspaceSection>
      </ErrorBoundary>
      <ErrorBoundary title="Processing activity could not be rendered">
      <WorkspaceSection title="Processing activity" surface="atmospheric"
        actions={<Button compact variant="quiet" onClick={() => navigate('/engram/processing')}>Open processing</Button>}>
        <ServedQueryState pending={runsPending} error={runsError} empty={runsData ? runsEmpty : undefined}
          retry={() => { void library.refetch(); void runs.refetch() }}>
          {runsData && <Table caption="Index runs" bounded><thead><tr>
            <th><ColumnHeading>State</ColumnHeading></th><th><ColumnHeading>Seen</ColumnHeading></th><th><ColumnHeading>Indexed</ColumnHeading></th><th><ColumnHeading>Failed</ColumnHeading></th><th><ColumnHeading>Passages embedded</ColumnHeading></th>
          </tr></thead><tbody>
            {runsData.rows.map(run => <tr key={run.index_run_id}>
              <td><Status tone={servedValueState(run.status_state)}>{run.status ?? 'not reported'}</Status>{run.error_code && <Status tone="critical">{run.error_code}</Status>}</td>
              <ReadoutCell tone="violet" valueState={servedValueState(run.documents_seen_state)}>{run.documents_seen == null ? null : formatCount(run.documents_seen)}</ReadoutCell>
              <ReadoutCell tone="ok" valueState={servedValueState(run.documents_indexed_state)}>{run.documents_indexed == null ? null : formatCount(run.documents_indexed)}</ReadoutCell>
              <ReadoutCell valueState={servedValueState(run.documents_failed_state)} valueThreshold={run.documents_failed_threshold?.toString()}>
                {run.documents_failed == null ? null : formatCount(run.documents_failed)}
              </ReadoutCell>
              <ReadoutCell tone="frost" valueState={servedValueState(run.passages_embedded_state)}>{run.passages_embedded == null ? null : formatCount(run.passages_embedded)}</ReadoutCell>
            </tr>)}
          </tbody></Table>}
        </ServedQueryState>
      </WorkspaceSection>
      </ErrorBoundary>
      <WorkspaceSection title="Service health" surface="atmospheric">
        <ControlRow><Status tone={health.data?.status === 'ok' ? 'ready' : health.isError ? 'critical' : 'info'}>{health.data?.status === 'ok' ? 'Service healthy' : health.isError ? 'Service unavailable' : health.data ? 'Service degraded' : 'Checking service'}</Status><Button variant="quiet" onClick={() => setChecksOpen(true)}>Service checks</Button></ControlRow>
      </WorkspaceSection>
      </WorkspaceBand>
    </WorkspaceBand>
    </WorkspaceBand>
    <Dialog open={checksOpen} onClose={() => setChecksOpen(false)} title="Service checks" focusPanel>
      <QueryState pending={health.isPending} error={health.error} retry={() => void health.refetch()}>
        <Table caption="Checks reported by Engram" bounded><thead><tr><th><ColumnHeading>Check</ColumnHeading></th><th><ColumnHeading>State</ColumnHeading></th><th><ColumnHeading>Detail</ColumnHeading></th></tr></thead>
          <tbody>{health.data?.checks.map(row => <tr key={row.name}>
            <TagCell tone="violet">{row.name}</TagCell><td><Status tone={row.ok ? 'ready' : 'critical'}>{row.ok ? 'Passed' : 'Failed'}</Status></td>
            <ProseCell text={row.detail} />
          </tr>)}</tbody>
        </Table>
      </QueryState>
    </Dialog>
  </LibraryWorkspace>
}
