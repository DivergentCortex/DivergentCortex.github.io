import { createElement, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Clock, Search } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { Input, Textarea } from '@/core/components/FormControls'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { ProseCell, ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { ControlRow, Field, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { PageToolbar, ToolbarField } from '@/core/layout/PageToolbar'
import { CollectionPicker, Status, TablePager, useCollections } from '../library/WorkspaceParts'
import { entityKindLook } from './entityKind'
import { request, type EntityProfileResult, type EntityRow, type Envelope, type ProfileItem } from '../library/api'
import { CardHelp, EmptyList, ServedQueryState, formatCount, formatList } from './parts'
import { ItemDetailBody } from './ItemDetail'

const entityHelp = {
  subject: 'Entity inventory',
  shows: 'The canonical entities Engram has bound knowledge to, with the roles they take and the count of items in each standing.',
  read: 'An entity is one durable thing: a person, system, concept, project or event. A merged entity folds its earlier identities into the canonical one. Counts are served by the view.',
  request: 'GET /api/entities',
  sqlView: 'knowledge.list_entities',
  fields: [
    { name: 'label', meaning: 'The canonical name.' },
    { name: 'kind', meaning: 'The kind the model proposed for the entity.' },
    { name: 'aliases', meaning: 'Names and merged identities bound to this entity.' },
    { name: 'item_count', meaning: 'Knowledge items that concern this entity.' },
    { name: 'current_item_count', meaning: 'Items in current standing.' },
    { name: 'contested_item_count', meaning: 'Items disputed without an authorized replacement.' },
  ],
  filters: 'Collection scope; optional name search. Ordering is served by the view.',
  checklist: ['An entity with no item count yet is a bound identity without integrated knowledge.', 'The read requires migrations 0023 and 0024.'],
}

function EntityProfileDialog({ object_id, onClose }: { object_id: number; onClose: () => void }) {
  const [item, setItem] = useState<ProfileItem | null>(null)
  const profile = useQuery({
    queryKey: ['engram', 'entity-profile', object_id],
    queryFn: ({ signal }) => request<EntityProfileResult>('/api/entities/' + object_id, signal),
    retry: false,
  })
  const entity = profile.data?.entity
  return <Dialog open onClose={onClose} title={item ? 'Knowledge item' : (entity?.label ?? 'Entity profile')} focusPanel>
    <ServedQueryState pending={profile.isPending} error={profile.error} retry={() => void profile.refetch()}>
      {entity && (item
        ? <ItemDetailBody item={item} onBack={() => setItem(null)} />
        : <DialogBody>
          <ControlRow>
            <Status tone="info">{entity.kind ?? 'kind not reported'}</Status>
            <Status tone={entity.identifier ? 'info' : 'missing'}>{entity.identifier ?? 'identifier not reported'}</Status>
            <Status>{entity.collection_name}</Status>
          </ControlRow>
          <WorkspaceBand columns={2}>
            <Field label="Roles" htmlFor="profile-roles">
              <Textarea id="profile-roles" readOnly compact rows={3} value={formatList(entity.roles)} />
            </Field>
            <Field label="Aliases" htmlFor="profile-aliases">
              <Textarea id="profile-aliases" readOnly compact rows={3} value={formatList(entity.aliases?.map(alias => alias.name))} />
            </Field>
          </WorkspaceBand>
          <FigureCardGrid label="Entity standing counts" density="compact">
            <FigureCard label="Current items" value={formatCount(entity.current_item_count)} valueState={servedValueState(entity.current_item_count_state)} tone="ok" />
            <FigureCard label="Contested items" tone="quiet" value={
              <RecessedWell valueState={servedValueState(entity.contested_item_count_state)} valueThreshold={entity.contested_item_count_threshold?.toString()}>
                {formatCount(entity.contested_item_count)}
              </RecessedWell>
            } />
            <FigureCard label="Superseded or corrected" value={formatCount(entity.superseded_item_count)} valueState={servedValueState(entity.superseded_item_count_state)} tone="violet" />
            <FigureCard label="Historical items" value={formatCount(entity.historical_item_count)} valueState={servedValueState(entity.historical_item_count_state)} tone="frost" />
          </FigureCardGrid>
          <WorkspaceSection title="What Engram knows" surface="atmospheric">
            {entity.items == null ? <EmptyList label="Items are not reported for this profile." />
              : entity.items.length === 0 ? <EmptyList label="No integrated knowledge item concerns this entity yet." />
                : <Table caption="Knowledge items about this entity" bounded>
                  <thead><tr><th scope="col"><ColumnHeading>Statement</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th><th scope="col"><ColumnHeading>Standing</ColumnHeading></th><th scope="col"><ColumnHeading>Effective</ColumnHeading></th><th scope="col"><ColumnHeading>Learned</ColumnHeading></th><th scope="col"><ColumnHeading>Support</ColumnHeading></th></tr></thead>
                  <tbody>{entity.items.map(row => <tr key={row.item_id}>
                    <td><Button compact variant="secondary" onClick={() => setItem(row)}>{row.statement}</Button></td>
                    <TagCell tone="frost">{row.epistemic_kind}</TagCell>
                    <td><Status tone={servedValueState(row.standing_state) ?? 'info'}>{row.standing}</Status></td>
                    <StampCell value={row.effective_on} />
                    <StampCell value={row.learned_at} />
                    <ReadoutCell tone="violet">{row.support_count == null ? null : formatCount(row.support_count)}</ReadoutCell>
                  </tr>)}</tbody>
                </Table>}
          </WorkspaceSection>
          <WorkspaceSection title="Connections" surface="atmospheric">
            {entity.links == null ? <EmptyList label="Connections are not reported for this profile." />
              : entity.links.length === 0 ? <EmptyList label="No stored connection reaches this entity." />
                : <Table caption="Stored connections to this entity" bounded>
                  <thead><tr><th scope="col"><ColumnHeading>Relation</ColumnHeading></th><th scope="col"><ColumnHeading>From</ColumnHeading></th><th scope="col"><ColumnHeading>To</ColumnHeading></th><th scope="col"><ColumnHeading>Basis</ColumnHeading></th></tr></thead>
                  <tbody>{entity.links.map(link => <tr key={link.link_id}>
                    <TagCell tone="frost">{link.relation}</TagCell>
                    <ProseCell text={link.from_statement} />
                    <ProseCell text={link.to_statement} />
                    <td><Status tone={servedValueState(link.basis_state) ?? 'info'}>{link.basis}</Status></td>
                  </tr>)}</tbody>
                </Table>}
          </WorkspaceSection>
          <WorkspaceSection title="Origins" surface="atmospheric">
            {entity.origins == null ? <EmptyList label="Origins are not reported for this profile." />
              : entity.origins.length === 0 ? <EmptyList label="No origin is recorded for this entity." />
                : <Table caption="Origins contributing to this entity" bounded>
                  <thead><tr><th scope="col"><ColumnHeading>Origin kind</ColumnHeading></th><th scope="col"><ColumnHeading>Origin source</ColumnHeading></th><th scope="col"><ColumnHeading>Discoveries</ColumnHeading></th><th scope="col"><ColumnHeading>Latest observed</ColumnHeading></th></tr></thead>
                  <tbody>{entity.origins.map(origin => <tr key={origin.origin_kind + ':' + origin.origin_source}>
                    <TagCell tone="frost">{origin.origin_kind}</TagCell><TagCell>{origin.origin_source}</TagCell>
                    <ReadoutCell tone="frost">{origin.discovery_count == null ? null : formatCount(origin.discovery_count)}</ReadoutCell>
                    <StampCell value={origin.latest_observed_at} />
                  </tr>)}</tbody>
                </Table>}
          </WorkspaceSection>
          {entity.merged_objects != null && entity.merged_objects.length > 0 && <WorkspaceSection title="Merged identities" surface="contained">
            <Table caption="Merged source identities" bounded>
              <thead><tr><th scope="col"><ColumnHeading>Source label</ColumnHeading></th><th scope="col"><ColumnHeading>Identifier</ColumnHeading></th><th scope="col"><ColumnHeading>Reason</ColumnHeading></th><th scope="col"><ColumnHeading>Decided by</ColumnHeading></th></tr></thead>
              <tbody>{entity.merged_objects.map(merged => <tr key={merged.source_object_id}>
                <TagCell>{merged.label}</TagCell><ReadoutCell>{merged.identifier}</ReadoutCell>
                <ProseCell text={merged.reason} /><ReadoutCell icon={Clock}>{`${merged.decided_by ?? 'not reported'} · ${merged.decided_at}`}</ReadoutCell>
              </tr>)}</tbody>
            </Table>
          </WorkspaceSection>}
        </DialogBody>)}
    </ServedQueryState>
  </Dialog>
}

export function EntityExplorer({ explorerSwitch }: { explorerSwitch: ReactNode }) {
  const collection = useCollections({ global: true })
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const entities = useQuery({
    queryKey: ['engram', 'entities', submitted, collection.selected, offset],
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ limit: '25', offset: String(offset) })
      if (submitted) params.set('query', submitted)
      if (collection.selected && collection.selected !== 'all') params.set('collection_id', collection.selected)
      return request<Envelope<EntityRow>>('/api/entities?' + params, signal)
    },
    retry: false,
  })
  return <>
    <form onSubmit={event => { event.preventDefault(); setOffset(0); setSubmitted(query.trim()) }}>
      <PageToolbar aria-label="Entity filters">
        <ToolbarField label="Explore" stacked>{explorerSwitch}</ToolbarField>
        <ToolbarField label="Entity name" htmlFor="entity-query" grow stacked>
          <Input id="entity-query" placeholder="Name or alias" value={query} onChange={event => setQuery(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="Search scope" stacked>
          <CollectionPicker state={collection} all />
        </ToolbarField>
        <Button type="submit" accent="frost" pending={entities.isFetching}><Search aria-hidden="true" /> Find entities</Button>
      </PageToolbar>
    </form>
    <WorkspaceSection title="Entity inventory" actions={<CardHelp spec={entityHelp} />}>
      <ServedQueryState pending={entities.isPending} error={entities.error}
        empty={entities.data?.returned === 0 ? 'No canonical entity matches this scope yet. Integrated knowledge creates entities as discoveries are reconciled.' : undefined}
        retry={() => void entities.refetch()}>
        {entities.data && <>
          <Table caption="Canonical entities">
            <thead><tr><th scope="col"><ColumnHeading>Entity</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th><th scope="col"><ColumnHeading>Items</ColumnHeading></th><th scope="col"><ColumnHeading>Current</ColumnHeading></th><th scope="col"><ColumnHeading>Contested</ColumnHeading></th><th scope="col"><ColumnHeading>Origins</ColumnHeading></th></tr></thead>
            <tbody>{entities.data.rows.map(row => <tr key={row.object_id}>
              <td><Button compact variant="secondary" onClick={() => setSelected(row.object_id)} aria-label={`Open profile for ${row.label}`}>{createElement(entityKindLook(row.kind).icon, { 'aria-hidden': true })} {row.label}</Button></td>
              <TagCell tone={entityKindLook(row.kind).tone} icon={entityKindLook(row.kind).icon}>{row.kind}</TagCell>
              <ReadoutCell tone="violet" valueState={servedValueState(row.item_count_state)}>{row.item_count == null ? null : formatCount(row.item_count)}</ReadoutCell>
              <ReadoutCell tone="ok" valueState={servedValueState(row.current_item_count_state)}>{row.current_item_count == null ? null : formatCount(row.current_item_count)}</ReadoutCell>
              <ReadoutCell valueState={servedValueState(row.contested_item_count_state)} valueThreshold={row.contested_item_count_threshold?.toString()}>
                {row.contested_item_count == null ? null : formatCount(row.contested_item_count)}
              </ReadoutCell>
              <TagCell tone="violet" values={row.origin_kinds}>{null}</TagCell>
            </tr>)}</tbody>
          </Table>
          <TablePager offset={offset} next={entities.data.next_offset} onChange={setOffset}
            summary={`${formatCount(entities.data.returned)} of ${formatCount(entities.data.available)} entities`
              + (offset > 0 ? `, after the first ${formatCount(offset)}` : ', from the top')} />
        </>}
      </ServedQueryState>
    </WorkspaceSection>
    {selected !== null && <EntityProfileDialog object_id={selected} onClose={() => setSelected(null)} />}
  </>
}
