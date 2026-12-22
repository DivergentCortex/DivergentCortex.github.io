import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { History, Search } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ConnectionCard } from '@/core/components/ConnectionCard'
import { ContentState } from '@/core/components/ContentState'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { Input, Select } from '@/core/components/FormControls'
import { formatStoredTimestamp } from '@/core/format/timestamp'
import { Loader } from '@/core/loading/Loader'
import { RecordBlock } from '@/core/components/RecordBlock'
import { SectionHeader } from '@/core/components/SectionHeader'
import { servedValueState } from '@/core/components/StateValue'
import { ProseCell, ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { ControlRow, Field, WorkspaceBand, WorkspaceSection, WorkspaceSplit } from '@/core/layout/Workspace'
import { PageToolbar, ToolbarField } from '@/core/layout/PageToolbar'
import { CollectionPicker, PageButtons, Status, TablePager, useCollections } from '../library/WorkspaceParts'
import { DocumentDialog } from '../library/DocumentDialog'
import { request, type Envelope, type LifecycleEvent, type RelationshipEntity, type RelationshipRow } from '../library/api'
import { CardHelp, EmptyList, ServedQueryState, formatCount, formatList } from './parts'
import { ProvenanceBlock } from './ItemDetail'

const relationshipHelp = {
  subject: 'Relationship inventory',
  shows: 'Connections Engram stored between knowledge items, with the relation in the model\'s own words, whether the source states it or the model inferred it, and both endpoints.',
  read: 'Observed means the discovery itself states the connection. Inferred means integration associated the items. A relation is not a verified identity or an authorized decision.',
  request: 'GET /api/relationships',
  sqlView: 'knowledge.read_relationships',
  fields: [
    { name: 'relation', meaning: 'The connection in the model\'s own words.' },
    { name: 'basis', meaning: 'observed or inferred.' },
    { name: 'from_statement', meaning: 'The source knowledge item.' },
    { name: 'to_statement', meaning: 'The target knowledge item.' },
    { name: 'from_standing', meaning: 'The source item\'s standing.' },
    { name: 'to_standing', meaning: 'The target item\'s standing.' },
    { name: 'decision_action', meaning: 'The accepted integration action behind the link.' },
    { name: 'origin_provenance', meaning: 'The discovery that proposed the relationship.' },
  ],
  filters: 'Collection scope, relation text, basis and free text over both statements and entities. Ordering is served by the view.',
  checklist: [
    'An inferred relation is a model association, not source evidence.',
    'The read requires migrations 0023 and 0024 and the integration worker.',
  ],
}

function entitySummary(entities: RelationshipEntity[] | null | undefined): string {
  if (entities == null) return 'not reported'
  if (entities.length === 0) return 'none reported'
  return entities.map(entity => `${entity.role}: ${entity.label}`).join(' · ')
}

function connectionEnd(label: string, text: string, standing: string, entities: RelationshipEntity[] | null, state?: string | null) {
  const valueState = servedValueState(state) ?? 'missing'
  return {
    label,
    text,
    valueState,
    marks: <Status tone={valueState}>{standing}</Status>,
    keys: entities?.map((entity, position) => ({
      id: entity.evidence ? String(entity.object_id) : `${entity.object_id}:${entity.role}:${entity.mention_name}:${position}`,
      label: `${entity.roles ? formatList(entity.roles) : entity.role}: ${entity.label}`,
      detail: entity.mention_names ? formatList(entity.mention_names) : entity.mention_name,
    })),
    keysNote: entities == null ? 'Entities not reported' : 'No entities reported',
  }
}

function LifecycleHistory() {
  const collection = useCollections()
  const [scope, setScope] = useState('')
  const [submitted, setSubmitted] = useState<{ collection: string; scope: string } | null>(null)
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<LifecycleEvent | null>(null)
  const result = useQuery({
    queryKey: ['engram', 'lifecycle', submitted, offset],
    enabled: submitted !== null,
    queryFn: ({ signal }) => request<Envelope<LifecycleEvent>>(
      '/api/collections/' + submitted!.collection + '/lifecycle?' + new URLSearchParams({
        scope: submitted!.scope, offset: String(offset),
      }), signal),
  })
  return <>
    <form onSubmit={event => {
      event.preventDefault()
      if (!collection.selected || collection.selected === 'all' || !scope.trim()) return
      setOffset(0)
      setSubmitted({ collection: collection.selected, scope: scope.trim() })
    }}>
      <ControlRow>
        <CollectionPicker state={collection} />
        <Field label="Lifecycle scope" htmlFor="relationship-scope">
          <Input id="relationship-scope" autoComplete="off" required value={scope} onChange={event => setScope(event.target.value)} />
        </Field>
        <Button type="submit" accent="frost" pending={result.isFetching}
          disabled={!collection.selected || collection.selected === 'all' || !scope.trim()}>
          <History aria-hidden="true" /> Read history
        </Button>
      </ControlRow>
    </form>
    {submitted && <WorkspaceSection title="Lifecycle directives" surface="atmospheric">
      <ServedQueryState pending={result.isPending} error={result.error}
        empty={result.data?.returned === 0 ? 'No recorded directives for this scope.' : undefined}
        retry={() => void result.refetch()}>
        {result.data && <>
          <Table caption="Source directives by lifecycle scope" bounded>
            <thead><tr><th scope="col"><ColumnHeading>Action</ColumnHeading></th><th scope="col"><ColumnHeading>Target</ColumnHeading></th><th scope="col"><ColumnHeading>Replacement</ColumnHeading></th><th scope="col"><ColumnHeading>Authority</ColumnHeading></th><th scope="col"><ColumnHeading>Effective</ColumnHeading></th></tr></thead>
            <tbody>{result.data.rows.map(row => <tr key={row.directive_id}>
              <td><Button variant="quiet" onClick={() => setSelected(row)}>{row.action}</Button></td>
              <TagCell tone="quiet">{row.target_identifier}</TagCell>
              <TagCell tone="quiet">{row.replacement_identifier}</TagCell>
              <td><Status tone={row.source_authorized ? 'ready' : 'warning'}>{row.source_authorized ? 'authorized' : 'unauthorized'}</Status></td>
              <StampCell value={row.effective_on} />
            </tr>)}</tbody>
          </Table>
          <PageButtons offset={offset} next={result.data.next_offset} onChange={setOffset} />
        </>}
      </ServedQueryState>
    </WorkspaceSection>}
    <Dialog open={selected !== null} title="Directive evidence" onClose={() => setSelected(null)} focusPanel>
      {selected && <RecordBlock label="Source directive" tone="frost" body="prose">
        <blockquote>{selected.evidence}</blockquote>
        <ControlRow>
          <Status>{selected.path}</Status>
          <Status>{`Scope ${selected.scope}`}</Status>
          <Status>{`Directive ${selected.directive_id}`}</Status>
          <Status>{`Effective ${selected.effective_on ?? 'not reported'}`}</Status>
          <Status>{`Recorded ${formatStoredTimestamp(selected.recorded_at)}`}</Status>
        </ControlRow>
      </RecordBlock>}
    </Dialog>
  </>
}

function EntitySupport({ entities }: { entities: RelationshipEntity[] | null }) {
  const [selected, setSelected] = useState<RelationshipEntity | null>(null)
  return <>
    {entities?.map(entity => entity.evidence && <Button key={entity.object_id} compact variant="quiet"
      onClick={() => setSelected(entity)}>
      {entity.label}: supporting decisions ({formatCount(entity.support_count)})
    </Button>)}
    {selected && <Dialog open onClose={() => setSelected(null)} title={selected.label} focusPanel>
      <DialogBody>
        <RecordBlock label="Roles" body="prose">{formatList(selected.roles)}</RecordBlock>
        <RecordBlock label="Names in evidence" body="prose">{formatList(selected.mention_names)}</RecordBlock>
        <Table caption="Evidence for this entity" bounded>
          <thead><tr>
            <th scope="col"><ColumnHeading>Role</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Mention</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Original object</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Decision</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Discovery</ColumnHeading></th>
          </tr></thead>
          <tbody>{selected.evidence?.map(source => <tr key={`${source.original_object_id}:${source.role}:${source.decision_id}`}>
            <TagCell tone="frost">{source.role}</TagCell>
            <ProseCell text={source.mention_name} />
            <ReadoutCell>{source.original_object_id}</ReadoutCell>
            <ReadoutCell>{source.decision_id}</ReadoutCell>
            <ReadoutCell>{source.discovery_id}</ReadoutCell>
          </tr>)}</tbody>
        </Table>
      </DialogBody>
    </Dialog>}
  </>
}

function RelationshipEvidence({ row, onClose }: { row: RelationshipRow; onClose: () => void }) {
  const [documentId, setDocumentId] = useState<number | null>(null)
  return <Dialog open onClose={onClose} title="Relationship evidence" focusPanel>
    <DialogBody>
      <RecordBlock label="Relation" body="prose" meta={<Status tone={servedValueState(row.basis_state) ?? 'missing'}>{row.basis}</Status>}
        end={<ControlRow><Status>{row.collection_name}</Status><Status>{`Recorded ${formatStoredTimestamp(row.recorded_at)}`}</Status></ControlRow>}>
        <p>{row.relation}</p>
      </RecordBlock>
      <WorkspaceSplit>
        <RecordBlock label="From" tone="frost" body="prose" meta={<Status tone={servedValueState(row.from_standing_state) ?? 'missing'}>{row.from_standing}</Status>}>
          <p>{row.from_statement}</p>
          <ControlRow><Status>{entitySummary(row.from_entities)}</Status><Status>{`Origins ${formatList(row.from_origin_kinds)}`}</Status></ControlRow>
          <EntitySupport entities={row.from_entities} />
        </RecordBlock>
        <RecordBlock label="To" tone="frost" body="prose" meta={<Status tone={servedValueState(row.to_standing_state) ?? 'missing'}>{row.to_standing}</Status>}>
          <p>{row.to_statement}</p>
          <ControlRow><Status>{entitySummary(row.to_entities)}</Status><Status>{`Origins ${formatList(row.to_origin_kinds)}`}</Status></ControlRow>
          <EntitySupport entities={row.to_entities} />
        </RecordBlock>
      </WorkspaceSplit>
      <Table caption="Integration decision behind the relationship">
        <thead><tr><th scope="col"><ColumnHeading>Field</ColumnHeading></th><th scope="col"><ColumnHeading>Served value</ColumnHeading></th></tr></thead>
        <tbody>
          <tr><th scope="row">Decision</th><ReadoutCell>{row.decision_id}</ReadoutCell></tr>
          <tr><th scope="row">Action</th><TagCell tone="violet">{row.decision_action}</TagCell></tr>
          <tr><th scope="row">Rationale</th><ProseCell text={row.decision_rationale} /></tr>
        </tbody>
      </Table>
      <SectionHeader title="Proposing evidence" />
      {row.origin_provenance == null ? <EmptyList label="Provenance is not reported for this relationship." />
        : row.origin_provenance.length === 0 ? <EmptyList label="No active discovery proposed this relationship." />
          : row.origin_provenance.map(source => <ProvenanceBlock key={source.discovery_id} row={source} onOpenDocument={setDocumentId} />)}
    </DialogBody>
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
  </Dialog>
}

function RelationshipTotals({ collectionId }: { collectionId: string }) {
  const totals = useQuery({
    queryKey: ['engram', 'relationships', 'totals', collectionId],
    queryFn: async ({ signal }) => {
      const read = (basis?: 'observed' | 'inferred') => {
        const params = new URLSearchParams({ limit: '1' })
        if (basis) params.set('basis', basis)
        if (collectionId && collectionId !== 'all') params.set('collection_id', collectionId)
        return request<Envelope<RelationshipRow>>('/api/relationships?' + params, signal)
      }
      const [every, observed, inferred] = await Promise.all([read(), read('observed'), read('inferred')])
      return { every: every.available, observed: observed.available, inferred: inferred.available }
    },
    placeholderData: keepPreviousData,
    staleTime: 15_000,
    retry: false,
  })
  if (totals.isPending) return <Loader variant="inline" label="Loading relationship totals" />
  if (totals.error && !totals.data) return <ContentState status="error" detail={totals.error.message} onRetry={() => void totals.refetch()} />
  return <FigureCardGrid label="Relationship totals" density="compact">
    {totals.data && <>
      <FigureCard tone="violet" label="Relationships" value={formatCount(totals.data.every)} detail="connections stored in this scope" />
      <FigureCard tone="ok" label="Observed" value={formatCount(totals.data.observed)} detail="the discovery states the connection" />
      <FigureCard tone="frost" label="Inferred" value={formatCount(totals.data.inferred)} detail="integration associated the items" />
    </>}
  </FigureCardGrid>
}

export function RelationshipBrowser() {
  const collection = useCollections({ global: true })
  const [relation, setRelation] = useState('')
  const [query, setQuery] = useState('')
  const [basis, setBasis] = useState('any')
  const [submitted, setSubmitted] = useState({ relation: '', query: '', basis: 'any', collection: collection.selected })
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<RelationshipRow | null>(null)
  const [historyOpen, setHistoryOpen] = useState(false)
  const relationships = useQuery({
    queryKey: ['engram', 'relationships', submitted, offset],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ limit: '25', offset: String(offset) })
      if (submitted.relation) params.set('relation', submitted.relation)
      if (submitted.query) params.set('query', submitted.query)
      if (submitted.basis !== 'any') params.set('basis', submitted.basis)
      if (submitted.collection && submitted.collection !== 'all') params.set('collection_id', submitted.collection)
      return request<Envelope<RelationshipRow>>('/api/relationships?' + params, signal)
    },
    placeholderData: keepPreviousData,
    retry: false,
  })
  return <>
    <RelationshipTotals collectionId={submitted.collection} />
    <form onSubmit={event => {
      event.preventDefault()
      setOffset(0)
      setSubmitted({ relation: relation.trim(), query: query.trim(), basis, collection: collection.selected })
    }}>
      <PageToolbar aria-label="Relationship filters">
        <ToolbarField stacked grow label="Relation or subject" htmlFor="relationship-query">
          <Input id="relationship-query" placeholder="Search relation, statements or entities" value={query} onChange={event => setQuery(event.target.value)} />
        </ToolbarField>
        <ToolbarField stacked label="Relation contains" htmlFor="relationship-relation">
          <Input id="relationship-relation" value={relation} onChange={event => setRelation(event.target.value)} />
        </ToolbarField>
        <ToolbarField stacked label="Basis">
          <Select label="Basis" value={basis} onValueChange={setBasis}
            options={[{ value: 'any', label: 'Any basis' }, { value: 'observed', label: 'Observed' }, { value: 'inferred', label: 'Inferred' }]} />
        </ToolbarField>
        <ToolbarField stacked label="Search scope">
          <CollectionPicker state={collection} all />
        </ToolbarField>
        <Button type="submit" accent="frost" pending={relationships.isFetching}><Search aria-hidden="true" /> Find relationships</Button>
      </PageToolbar>
    </form>
    <WorkspaceSection title="Relationship inventory" surface="atmospheric"
      caption={relationships.data ? `${formatCount(relationships.data.returned)} of ${formatCount(relationships.data.available)} relationships` : undefined}
      actions={<CardHelp spec={relationshipHelp} />}>
      {relationships.isPending ? <Loader variant="viewport" label="Loading relationships" /> : <ServedQueryState pending={false} error={relationships.error}
        empty={relationships.data?.returned === 0 ? 'No stored relationship matches this scope yet. Relationships appear as discoveries are integrated.' : undefined}
        retry={() => void relationships.refetch()}>
        {relationships.data && <>
          <WorkspaceBand columns={2}>
          {relationships.data.rows.map(row => <ConnectionCard
            key={row.link_id}
            from={connectionEnd('From', row.from_statement, row.from_standing, row.from_entities, row.from_standing_state)}
            to={connectionEnd('To', row.to_statement, row.to_standing, row.to_entities, row.to_standing_state)}
            relation={row.relation}
            line={row.basis === 'observed' ? 'solid' : 'dashed'}
            linkMark={<Status tone={servedValueState(row.basis_state) ?? 'missing'}>{row.basis}</Status>}
            footer={<>
              <ControlRow><Status>{row.collection_name}</Status><Status>{`Recorded ${formatStoredTimestamp(row.recorded_at)}`}</Status></ControlRow>
              <Button compact variant="secondary" onClick={() => setSelected(row)}>Evidence</Button>
            </>}
          />)}
          </WorkspaceBand>
          <TablePager summary={`Showing ${formatCount(relationships.data.returned)} of ${formatCount(relationships.data.available)} relationships`}
            offset={offset} next={relationships.data.next_offset} onChange={setOffset} />
        </>}
      </ServedQueryState>}
    </WorkspaceSection>
    <ControlRow>
      <Button variant="secondary" aria-expanded={historyOpen} onClick={() => setHistoryOpen(open => !open)}>
        <History aria-hidden="true" /> Recorded lifecycle directives
      </Button>
    </ControlRow>
    <div hidden={!historyOpen}><LifecycleHistory /></div>
    {selected && <RelationshipEvidence row={selected} onClose={() => setSelected(null)} />}
  </>
}
