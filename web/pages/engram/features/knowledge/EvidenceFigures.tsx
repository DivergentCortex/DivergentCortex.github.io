import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { servedValueState } from '@/core/components/StateValue'
import { request } from '../library/api'
import { type OverviewAudit } from './KnowledgeQuality'
import { formatCount } from './parts'

export const auditHelp = {
  subject: 'Knowledge figures',
  shows: 'Counts of stored documents, passages, extracted assertions and their attribution state, served by the knowledge audit.',
  read: 'These are operating figures for the stored evidence, not a measure of answer quality. A missing count is not reported; it is never shown as zero.',
  request: 'GET /api/knowledge-audit',
  sqlView: 'knowledge.audit_overview',
  fields: [
    { name: 'assertions', meaning: 'Stored source assertions in active revisions.' },
    { name: 'passages', meaning: 'Searchable source passages.' },
    { name: 'documents_with_discoveries', meaning: 'Documents carrying at least one extracted observation.' },
    { name: 'active_indexed_documents', meaning: 'Active documents indexed for discovery.' },
    { name: 'linked_relationships', meaning: 'Extracted statements that connect one mention to another.' },
    { name: 'unresolved_mentions', meaning: 'Mentions without a confirmed identity link.' },
    { name: 'uncertain_attribution', meaning: 'Assertions whose acting source is not established.' },
  ],
  filters: 'Active document revisions in readable collections. Counts are served; the page performs no arithmetic.',
  checklist: ['Audit counts are operating evidence, not product correctness.', 'A model extraction is not a verified fact.'],
}

export function useKnowledgeAudit() {
  return useQuery({
    queryKey: ['engram', 'knowledge-audit'],
    queryFn: ({ signal }) => request<OverviewAudit>('/api/knowledge-audit', signal),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
}

export function EvidenceFigures({ audit }: { audit: OverviewAudit }) {
  const measures = audit.measures ?? {}
  return <FigureCardGrid label="Stored evidence figures" density="compact">
    <FigureCard hero label="Assertions" value={formatCount(audit.assertions)} detail="source assertions"
      valueState={servedValueState(measures['Assertions']?.count_state)} tone={audit.assertions == null ? 'quiet' : 'violet'} />
    <FigureCard label="Passages" value={formatCount(audit.passages)} detail="searchable passages"
      valueState={servedValueState(measures['Passages']?.count_state)} tone={audit.passages == null ? 'quiet' : 'violet'} />
    <FigureCard label="Documents with discoveries" value={formatCount(audit.documents_with_discoveries)}
      detail={`of ${formatCount(audit.active_indexed_documents)} active indexed documents`}
      valueState={servedValueState(measures['Documents with discoveries']?.count_state)} tone={audit.documents_with_discoveries == null ? 'quiet' : 'violet'} />
    <FigureCard label="Linked relationships" value={formatCount(audit.linked_relationships)} detail="extracted mention links"
      valueState={servedValueState(measures['Linked relationships']?.count_state)} tone={audit.linked_relationships == null ? 'quiet' : 'violet'} />
    <FigureCard label="Unresolved mentions" value={formatCount(audit.unresolved_mentions)}
      detail={`identity pending · threshold ${formatCount(audit.unresolved_mentions_threshold)}`}
      valueState={servedValueState(audit.unresolved_mentions_state)} tone="quiet" />
    <FigureCard label="Uncertain attribution" value={formatCount(audit.uncertain_attribution)}
      detail={`${audit.uncertain_attribution_pct == null ? 'actor evidence unresolved' : audit.uncertain_attribution_pct + '% of assertions'} · threshold ${formatCount(audit.uncertain_attribution_threshold)}`}
      valueState={servedValueState(audit.uncertain_attribution_state)} tone="quiet" />
  </FigureCardGrid>
}
