import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { FormattedText } from '@/core/components/FormattedText'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { RecordBlock } from '@/core/components/RecordBlock'
import { SectionHeader } from '@/core/components/SectionHeader'
import { ProseCell, ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { servedValueState } from '@/core/components/StateValue'
import { DocumentDialog } from '../library/DocumentDialog'
import { Status } from '../library/WorkspaceParts'
import {
  formatCount,
  EmptyList,
} from './parts'
import type { ItemRecord, ProvenanceRow } from '../library/api'

function isMissing<T>(values: readonly T[] | null | undefined): values is null | undefined {
  return values == null
}

export function ProvenanceBlock({ row, onOpenDocument }: { row: ProvenanceRow; onOpenDocument: (id: number) => void }) {
  const text = row.evidence ?? row.excerpt ?? row.context ?? null
  return <RecordBlock
    label={row.origin_kind}
    tone="frost"
    meta={<><Status>{row.origin_source}</Status><Status>{`observed ${row.observed_at ?? 'not reported'}`}</Status>{row.recorded_at && <Status>{`recorded ${row.recorded_at}`}</Status>}</>}
    end={row.document_id != null
      ? <Button compact variant="quiet" onClick={() => onOpenDocument(row.document_id as number)}>Open source</Button>
      : undefined}
    body="prose"
  >
    <p>{row.title ?? 'Untitled source'}{row.heading_path ? ` · ${row.heading_path}` : ''}{row.page != null ? ` · page ${row.page}` : ''}</p>
    {row.path && <Status>{row.path}</Status>}
    {text ? <FormattedText text={text} /> : <p>No citation text is stored for this origin. The passage reference remains available in the source reader.</p>}
  </RecordBlock>
}

export function ItemDetailBody({ item, onBack }: { item: ItemRecord; onBack?: () => void }) {
  const [documentId, setDocumentId] = useState<number | null>(null)
  const entities = item.entities
  const parts = item.parts
  const connected = item.connected_items
  const provenance = item.provenance
  const decisions = item.decision_history
  return <DialogBody>
    {onBack && <div><Button compact variant="quiet" onClick={onBack}>Back to profile</Button></div>}
    <RecordBlock label="Knowledge item" tone="frost" body="prose"
      meta={<><Status tone={servedValueState(item.standing_state) ?? 'info'}>{item.standing}</Status><Status>{item.epistemic_kind}</Status></>}>
      <p>{item.statement}</p>
    </RecordBlock>
    <Table caption="Knowledge item metadata">
      <thead><tr><th scope="col"><ColumnHeading>Field</ColumnHeading></th><th scope="col"><ColumnHeading>Served value</ColumnHeading></th></tr></thead>
      <tbody>
        <tr><th scope="row">Collection</th><TagCell tone="violet">{item.collection_name}</TagCell></tr>
        <tr><th scope="row">Slot</th><ReadoutCell>{item.slot}</ReadoutCell></tr>
        <tr><th scope="row">Effective on</th><StampCell value={item.effective_on} /></tr>
        <tr><th scope="row">Learned at</th><StampCell value={item.learned_at} /></tr>
        <tr><th scope="row">Support</th><ReadoutCell tone="violet">{item.support_count == null ? null : formatCount(item.support_count)}</ReadoutCell></tr>
        <tr><th scope="row">Independent origins</th><ReadoutCell tone="frost">{item.origin_count == null ? null : formatCount(item.origin_count)}</ReadoutCell></tr>
        <tr><th scope="row">Parent item</th><ReadoutCell>{item.parent_item_id}</ReadoutCell></tr>
        <tr><th scope="row">Part ordinal</th><ReadoutCell>{item.part_ordinal}</ReadoutCell></tr>
        <tr><th scope="row">Replaced by</th><ReadoutCell>{item.replaced_by}</ReadoutCell></tr>
        <tr><th scope="row">Contested by</th><TagCell tone="warning" values={item.contested_by?.map(String)}>{null}</TagCell></tr>
      </tbody>
    </Table>
    <SectionHeader title="Entities and roles" />
    {isMissing(entities) ? <EmptyList label="Entity bindings are not reported for this view." />
      : entities.length === 0 ? <EmptyList label="No entity binding is stored for this item." />
        : <Table caption="Entities the item concerns" bounded>
          <thead><tr><th scope="col"><ColumnHeading>Role</ColumnHeading></th><th scope="col"><ColumnHeading>Entity</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th><th scope="col"><ColumnHeading>Mentioned as</ColumnHeading></th></tr></thead>
          <tbody>{entities.map(entity => <tr key={`${entity.object_id}:${entity.role}:${entity.mention_name}`}>
            <TagCell tone="frost">{entity.role}</TagCell>
            <TagCell tone="violet">{entity.canonical_label}</TagCell>
            <TagCell>{entity.kind}</TagCell>
            <TagCell>{entity.mention_name}</TagCell>
          </tr>)}</tbody>
        </Table>}
    <SectionHeader title="Parts" />
    {isMissing(parts) ? <EmptyList label="Parts are not reported for this view." />
      : parts.length === 0 ? <EmptyList label="No part items are stored." />
        : <Table caption="Parts of this item" bounded>
          <thead><tr><th scope="col"><ColumnHeading>Part</ColumnHeading></th><th scope="col"><ColumnHeading>Statement</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th><th scope="col"><ColumnHeading>Standing</ColumnHeading></th></tr></thead>
          <tbody>{parts.map(part => <tr key={part.item_id}>
            <ReadoutCell>{part.part_ordinal}</ReadoutCell><ProseCell text={part.statement} />
            <TagCell tone="frost">{part.epistemic_kind}</TagCell><td><Status tone={servedValueState(part.standing_state) ?? 'info'}>{part.standing}</Status></td>
          </tr>)}</tbody>
        </Table>}
    <SectionHeader title="Connected knowledge" />
    {isMissing(connected) ? <EmptyList label="Connected items are not reported for this view." />
      : connected.length === 0 ? <EmptyList label="No stored connection reaches this item." />
        : <Table caption="Connected knowledge items" bounded>
          <thead><tr><th scope="col"><ColumnHeading>Direction</ColumnHeading></th><th scope="col"><ColumnHeading>Relation</ColumnHeading></th><th scope="col"><ColumnHeading>Statement</ColumnHeading></th><th scope="col"><ColumnHeading>Basis</ColumnHeading></th><th scope="col"><ColumnHeading>Standing</ColumnHeading></th></tr></thead>
          <tbody>{connected.map(link => <tr key={link.item_id + ':' + link.relation + ':' + link.direction}>
            <TagCell>{link.direction}</TagCell><TagCell tone="frost">{link.relation}</TagCell>
            <ProseCell text={link.statement} />
            <td><Status tone={servedValueState(link.basis_state) ?? 'info'}>{link.basis}</Status></td>
            <td><Status tone={servedValueState(link.standing_state) ?? 'info'}>{link.standing}</Status></td>
          </tr>)}</tbody>
        </Table>}
    <SectionHeader title="Supporting evidence" />
    {isMissing(provenance) ? <EmptyList label="Provenance is not reported for this view." />
      : provenance.length === 0 ? <EmptyList label="No active discovery supports this item." />
        : provenance.map(row => <ProvenanceBlock key={row.discovery_id} row={row} onOpenDocument={setDocumentId} />)}
    <SectionHeader title="Standing history" />
    {isMissing(decisions) ? <EmptyList label="Integration decisions are not reported for this view." />
      : decisions.length === 0 ? <EmptyList label="No integration decision is recorded for this item." />
        : <Table caption="Integration decisions" bounded>
          <thead><tr><th scope="col"><ColumnHeading>Action</ColumnHeading></th><th scope="col"><ColumnHeading>Proposed</ColumnHeading></th><th scope="col"><ColumnHeading>Guard</ColumnHeading></th><th scope="col"><ColumnHeading>Decided at</ColumnHeading></th></tr></thead>
          <tbody>{decisions.map(decision => <tr key={decision.decision_id}>
            <td><Status>{decision.action}</Status></td>
            <TagCell>{decision.proposed_action}</TagCell>
            <ProseCell text={decision.guard_reason} />
            <StampCell value={decision.decided_at} />
          </tr>)}</tbody>
        </Table>}
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
  </DialogBody>
}

export function ItemDetailDialog({ item, onClose }: { item: ItemRecord | null; onClose: () => void }) {
  return <Dialog open={item !== null} onClose={onClose} title="Knowledge item" focusPanel>
    {item && <ItemDetailBody item={item} />}
  </Dialog>
}
