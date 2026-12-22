import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { Meter } from '@/core/components/Meter'
import { servedValueState } from '@/core/components/StateValue'
import { WorkspaceSection } from '@/core/layout/Workspace'
import type { KnowledgeAuditResponse } from '../library/api'
import { Status } from '../library/WorkspaceParts'
import { CardHelp, formatCount } from './parts'
import { RetrievalQualityCards } from './RetrievalFeedback'
type Percentage = string | number | null

export interface OverviewAudit extends KnowledgeAuditResponse {
  mentions?: number | null
  passages_with_discoveries?: number | null
  document_coverage_pct?: Percentage
  passage_coverage_pct?: Percentage
  confirmed_mentions?: number | null
  confirmed_mentions_pct?: Percentage
  uncertain_attribution_pct?: Percentage
  published_items?: number | null
  rejected_decisions?: number | null
  integrated_entities?: number | null
  cross_document_entities?: number | null
  proposed_mention_resolutions?: number | null
  pending_proposal_objects?: number | null
  confirmed_proposal_objects?: number | null
  conflicting_pending_objects?: number | null
  extraction_accuracy_pct?: Percentage
  integration_accuracy_pct?: Percentage
  extraction_accuracy_state?: string | null
  integration_accuracy_state?: string | null
  documents_completed_last_hour?: number | null
  decisions_last_hour?: number | null
  assertions_state?: string | null
  passages_state?: string | null
  documents_with_discoveries_state?: string | null
  linked_relationships_state?: string | null
  document_coverage_state?: string | null
  passage_coverage_state?: string | null
  confirmed_mentions_state?: string | null
  documents_completed_last_hour_state?: string | null
  decisions_last_hour_state?: string | null
  published_items_state?: string | null
  rejected_decisions_state?: string | null
  integrated_entities_state?: string | null
  proposed_mention_resolutions_state?: string | null
  pending_proposal_objects_state?: string | null
  confirmed_proposal_objects_state?: string | null
  conflicting_pending_objects_state?: string | null
}

const qualityHelp = {
  subject: 'Knowledge quality and throughput',
  shows: 'Discovery coverage, confirmed identities, agent ratings of answers and work completed in the last hour.',
  read: 'Coverage means evidence contains discoveries. It does not mean processing is finished or the discoveries are correct. Answer quality comes from agent ratings; see Answer problems to review.',
  request: 'GET /api/knowledge-audit',
  sqlView: 'knowledge.audit_overview',
  fields: [
    { name: 'document_coverage_pct', meaning: 'Active indexed documents containing discoveries.' },
    { name: 'passage_coverage_pct', meaning: 'Passages containing discoveries.' },
    { name: 'confirmed_mentions_pct', meaning: 'Mention identities confirmed, excluding proposals.' },
    { name: 'mean_score', meaning: 'Mean agent rating of answers, 1 to 5 (knowledge.retrieval_quality).' },
    { name: 'wrong_fact_items', meaning: 'Returned items raters reported as factually wrong (knowledge.retrieval_quality).' },
    { name: 'documents_completed_last_hour', meaning: 'Documents completed in the preceding hour.' },
    { name: 'decisions_last_hour', meaning: 'Integration decisions in the preceding hour.' },
    { name: 'published_items', meaning: 'Items published by integration, not verified facts.' },
    { name: 'rejected_decisions', meaning: 'Integration decisions that rejected a discovery.' },
    { name: 'integrated_entities', meaning: 'Entities linked to published items.' },
    { name: 'cross_document_entities', meaning: 'Integrated entities shared across documents.' },
    { name: 'proposed_mention_resolutions', meaning: 'Model proposals, not confirmed identity links.' },
    { name: 'pending_proposal_objects', meaning: 'Mention objects with proposals but no active identity link.' },
    { name: 'confirmed_proposal_objects', meaning: 'Mention objects linked to a proposed target. Reversing the link restores pending status.' },
    { name: 'conflicting_pending_objects', meaning: 'Pending objects with more than one proposed target. These are included in pending, not additional objects.' },
  ],
  filters: 'Readable collections only. The activity window is independent of lifetime coverage.',
}

function Coverage({ label, percent, count, total, state, emptyReason }: {
  label: string
  percent?: Percentage
  count?: number | null
  total?: number | null
  state?: string | null
  emptyReason?: string
}) {
  const valueState = servedValueState(state)
  return <FigureCard label={label} valueState={valueState} tone="quiet"
    value={percent == null ? (emptyReason ?? 'Not reported') : percent + '%'}
    detail={<>{count == null || total == null ? 'Not reported' : formatCount(count) + ' of ' + formatCount(total)}
      {valueState && <Status tone={valueState}>{valueState === 'warning' ? 'Incomplete' : valueState === 'missing' ? 'Not reported' : valueState}</Status>}
      {percent != null && <Meter label={label} percent={percent} valueState={valueState} />}</>} />
}

export function KnowledgeQuality({ audit, emptyReason }: { audit: OverviewAudit; emptyReason?: string }) {
  return <WorkspaceSection title="Discovery coverage and accuracy" surface="atmospheric"
    actions={<CardHelp spec={qualityHelp} />}
    caption={audit.document_coverage_pct === undefined
      ? <Status tone="warning">Coverage and accuracy unavailable. Integration totals may be stale on this release.</Status>
      : 'Coverage measures discovery, not processing completion or factual accuracy.'}>
    <FigureCardGrid density="compact" label="Discovery and validation">
      <Coverage label="Documents with findings" percent={audit.document_coverage_pct} count={audit.documents_with_discoveries} total={audit.active_indexed_documents} state={audit.document_coverage_state} emptyReason={emptyReason} />
      <Coverage label="Passages with findings" percent={audit.passage_coverage_pct} count={audit.passages_with_discoveries} total={audit.passages} state={audit.passage_coverage_state} emptyReason={emptyReason} />
      <Coverage label="Confirmed identities" percent={audit.confirmed_mentions_pct} count={audit.confirmed_mentions} total={audit.mentions} state={audit.confirmed_mentions_state} emptyReason={emptyReason} />
      <RetrievalQualityCards />
    </FigureCardGrid>
  </WorkspaceSection>
}

export function IntegrationFigures({ audit }: { audit: OverviewAudit }) {
  return <WorkspaceSection title="Throughput and integration" surface="atmospheric" actions={<CardHelp spec={qualityHelp} />}>
    <FigureCardGrid density="compact" label="Recent work and published knowledge">
      <FigureCard label="Documents completed" value={formatCount(audit.documents_completed_last_hour)} detail="last hour" valueState={servedValueState(audit.documents_completed_last_hour_state)} />
      <FigureCard label="Decisions" value={formatCount(audit.decisions_last_hour)} detail="last hour" valueState={servedValueState(audit.decisions_last_hour_state)} />
      <FigureCard label="Published items" value={formatCount(audit.published_items)} detail="not verified facts" valueState={servedValueState(audit.published_items_state)} />
      <FigureCard label="Rejected decisions" value={formatCount(audit.rejected_decisions)} valueState={servedValueState(audit.rejected_decisions_state)} />
      <FigureCard label="Integrated entities" value={formatCount(audit.integrated_entities)} detail={formatCount(audit.cross_document_entities) + ' across documents'} valueState={servedValueState(audit.integrated_entities_state)} />
      <FigureCard label="Identity proposals" value={formatCount(audit.proposed_mention_resolutions)} detail="all proposals, not confir&shy;mations" valueState={servedValueState(audit.proposed_mention_resolutions_state)} />
      <FigureCard label="Pending matches" value={formatCount(audit.pending_proposal_objects)} detail="objects awaiting resolution" valueState={servedValueState(audit.pending_proposal_objects_state)} />
      <FigureCard label="Confirmed matches" value={formatCount(audit.confirmed_proposal_objects)} detail="objects linked to a proposed target" valueState={servedValueState(audit.confirmed_proposal_objects_state)} />
      <FigureCard label="Pending conflicts" value={formatCount(audit.conflicting_pending_objects)} detail="pending with multiple targets" valueState={servedValueState(audit.conflicting_pending_objects_state)} />
    </FigureCardGrid>
  </WorkspaceSection>
}
