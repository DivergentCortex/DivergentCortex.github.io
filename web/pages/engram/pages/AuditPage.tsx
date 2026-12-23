import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { HelpButton } from '@/core/components/CardButtons'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ConnectionCard } from '@/core/components/ConnectionCard'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { Pill, ReadoutCell, Table } from '@/core/components/DataSurfaces'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { FormattedText } from '@/core/components/FormattedText'
import { SectionHeader } from '@/core/components/SectionHeader'
import { Card } from '@/core/components/Surface'
import { VerdictCard } from '@/core/components/VerdictCard'
import { ControlRow, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { PageToolbar } from '@/core/layout/PageToolbar'
import { navigate } from '@/core/runtime/navigation'
import { LibraryWorkspace, QueryState, Status, useSharedLibraryIndexRun } from '../features/library/WorkspaceParts'
import { request } from '../features/library/api'
import { CardHelp, formatCount, type HelpSpec } from '../features/knowledge/parts'

interface AuditRow {
  view_version: string | null
  section: string
  label: string
  count: number | null
  relationship?: {
    subject_label: string
    subject_kind: string
    predicate: string
    object_label: string
    object_kind: string
    source_title: string
    assertion_id: number
  } | null
  detail: string
  count_state?: string | null
  count_threshold?: number | null
}

interface AuditResponse {
  service_version: string | null
  view_version?: string | null
  confirmed_mentions_pct?: string | number | null
  confirmed_mentions?: number | null
  pending_proposal_objects?: number | null
  conflicting_pending_objects?: number | null
  linked_relationships?: number | null
  unresolved_mentions?: number | null
  unresolved_mentions_state?: string | null
  unresolved_mentions_threshold?: number | null
  uncertain_attribution?: number | null
  uncertain_attribution_state?: string | null
  uncertain_attribution_threshold?: number | null
  assertions?: number | null
  mentions?: number | null
  sections?: Record<string, AuditRow[]> | null
  measures?: Record<string, AuditRow> | null
  findings?: Record<string, AuditRow[]> | null
  rows: AuditRow[]
}

function findingHelp(
  subject: string,
  shows: string,
  read: string,
  rows: readonly AuditRow[] | undefined,
): HelpSpec {
  return {
    subject,
    shows,
    read,
    request: 'GET /api/knowledge-audit',
    sqlView: 'knowledge.knowledge_audit',
    fields: (rows ?? []).map(row => ({
      name: row.label,
      meaning: row.detail,
    })),
    filters: 'Active document revisions in readable collections; counts come from published extraction attempts and active integration decisions.',
  }
}

function sectionHelp(section: string, sectionRows: readonly AuditRow[]): HelpSpec {
  return {
    subject: section + ' measures',
    shows: 'The ' + section + ' measures the audit reports, with each measured count as served.',
    read: 'These measures support the answers above. They are operating evidence, not a measure of factual accuracy.',
    request: 'GET /api/knowledge-audit',
    sqlView: 'knowledge.knowledge_audit',
    fields: sectionRows.map(row => ({ name: row.label, meaning: row.detail })),
    filters: 'Active document revisions in readable collections; counts come from published extraction attempts and active integration decisions.',
  }
}

function AuditTable({ rows, section }: { rows: AuditRow[]; section: string }) {
  if (!rows.length) return <ContentState status="empty" detail="No records reported." />
  return <Table caption={section} bounded>
    <thead><tr>
      <th scope="col"><ColumnHeading>Measure</ColumnHeading></th>
      <th scope="col"><ColumnHeading>Count</ColumnHeading></th>
      <th scope="col"><ColumnHeading>State</ColumnHeading></th>
    </tr></thead>
    <tbody>{rows.map(row => {
      const state = servedValueState(row.count_state)
      return <tr key={JSON.stringify([row.section, row.label, row.detail])}>
        <th scope="row"><Pill tone="violet">{row.label}</Pill></th>
        <ReadoutCell tone="violet" valueState={state} valueThreshold={row.count_threshold?.toString()}>{row.count == null ? null : formatCount(row.count)}</ReadoutCell>
        <td><Status tone={state ?? 'missing'}>{row.count_state ?? 'missing'}</Status></td>
      </tr>
    })}</tbody>
  </Table>
}

function AuditReport({ audit, emptyDetail }: { audit: AuditResponse; emptyDetail: string }) {
  const [supportOpen, setSupportOpen] = useState(false)
  const [examplesOpen, setExamplesOpen] = useState(false)
  const [sourceOpen, setSourceOpen] = useState(false)

  const measures = audit.measures ?? {}
  const sections = audit.sections ?? {}
  const sectionEntries = Object.entries(sections)
  const examples = sections['Relationship examples'] ?? []

  const pendingRow = measures['Pending proposal objects']
  const conflictingRow = measures['Conflicting pending objects']
  const linkedObjectsRow = measures['Linked objects']
  const passageOnlyRow = measures['Passage-only attribution']
  const assertionsRow = measures['Assertions']
  const relationshipsRow = measures['Linked relationships']
  const invalidOffsetsRow = measures['Invalid assertion offsets']

  const identityState = servedValueState(audit.unresolved_mentions_state) ?? 'missing'
  const attributionState = servedValueState(audit.uncertain_attribution_state) ?? 'missing'
  const relationshipState = servedValueState(relationshipsRow?.count_state) ?? 'missing'

  const hasFindings = audit.rows.length > 0
  const emptySummary = hasFindings ? undefined : emptyDetail

  const identityHelp = findingHelp(
    'Matching names across documents',
    'How mentions have been linked to canonical identities, how many proposals await resolution, and how many conflict.',
    'Engram assigns provisional IDs to individual mentions. Confirmed links group mentions that refer to the same thing. Pending matches are model proposals awaiting resolution; conflicts have more than one proposed target.',
    audit.findings?.identity,
  )
  const attributionHelp = findingHelp(
    'Checking who did what',
    'How many stored assertions have uncertain attribution or passage-only attribution.',
    'Actor uncertainty and passage-only source attribution are tracked separately. A passage can support an observation even when it does not establish who acted.',
    audit.findings?.attribution,
  )
  const relationshipHelp = findingHelp(
    'Relationships extracted',
    'How many assertions link two extracted mentions.',
    'These are statements that link one extracted mention to another. Verify individual relationships in their source passages.',
    audit.findings?.relationships,
  )

  return <>
    <WorkspaceSection title="Findings" surface="atmospheric">
      {!hasFindings && <Status tone="info">{emptyDetail}</Status>}
      <WorkspaceBand columns={3}>
        <VerdictCard title="Matching names across documents" state={identityState}
          value={formatCount(audit.unresolved_mentions)} valueLabel="unresolved mentions awaiting identity resolution"
          summary={emptySummary ?? 'Pending matches await your resolution; conflicts have more than one proposed target.'}
          actions={<CardHelp spec={identityHelp} />}>
          <ControlRow>
            <RecessedWell valueState={servedValueState(pendingRow?.count_state) ?? 'missing'}
              valueThreshold={pendingRow?.count_threshold?.toString()}>
              Pending matches: {formatCount(audit.pending_proposal_objects)}
            </RecessedWell>
            <RecessedWell valueState={servedValueState(conflictingRow?.count_state) ?? 'missing'}
              valueThreshold={conflictingRow?.count_threshold?.toString()}>
              Conflicting matches: {formatCount(audit.conflicting_pending_objects)}
            </RecessedWell>
            <RecessedWell valueState={servedValueState(linkedObjectsRow?.count_state) ?? 'missing'}
              valueThreshold={linkedObjectsRow?.count_threshold?.toString()}>
              Linked objects: {formatCount(linkedObjectsRow?.count)}
            </RecessedWell>
            <RecessedWell>
              {`Resolved mentions: ${formatCount(audit.confirmed_mentions)} · confirmed identities ${audit.confirmed_mentions_pct == null ? 'not reported' : audit.confirmed_mentions_pct + '%'}`}
            </RecessedWell>
          </ControlRow>
        </VerdictCard>
        <VerdictCard title="Checking who did what" state={attributionState}
          value={formatCount(audit.uncertain_attribution)} valueLabel="assertions with uncertain attribution"
          summary={emptySummary ?? 'Actor uncertainty and passage-only source attribution are tracked separately.'}
          actions={<CardHelp spec={attributionHelp} />}>
          <ControlRow>
            <RecessedWell valueState={servedValueState(passageOnlyRow?.count_state) ?? 'missing'}
              valueThreshold={passageOnlyRow?.count_threshold?.toString()}>
              Passage-only attribution: {formatCount(passageOnlyRow?.count)}
            </RecessedWell>
            <RecessedWell valueState={servedValueState(assertionsRow?.count_state) ?? 'missing'}>Assertions: {formatCount(audit.assertions)}</RecessedWell>
          </ControlRow>
        </VerdictCard>
        <VerdictCard title="Relationships extracted" state={relationshipState}
          value={formatCount(audit.linked_relationships)} valueLabel="extracted mention links"
          summary={emptySummary ?? 'These statements link extracted mentions; verify individual relationships in their source passages.'}
          actions={<CardHelp spec={relationshipHelp} />}
          onValueAction={() => navigate('/engram/relationships')} valueActionLabel="Open relationships">
          <ControlRow>
            <RecessedWell valueState={relationshipState} valueThreshold={relationshipsRow?.count_threshold?.toString()}>
              Linked relationships: {formatCount(audit.linked_relationships)}
            </RecessedWell>
            <RecessedWell valueState={servedValueState(assertionsRow?.count_state) ?? 'missing'}>Assertions: {formatCount(audit.assertions)}</RecessedWell>
          </ControlRow>
        </VerdictCard>
      </WorkspaceBand>
    </WorkspaceSection>
    <SectionHeader title="Supporting measures" actions={<>
      <HelpButton subject="audit coverage" onClick={() => setSourceOpen(true)} />
      <Button variant="secondary" compact aria-expanded={supportOpen} aria-controls="audit-support"
        onClick={() => setSupportOpen(open => !open)}>
        <ChevronDown aria-hidden="true" /> {supportOpen ? 'Hide measures' : 'Show measures'}
      </Button>
    </>} />
    <div id="audit-support" hidden={!supportOpen}>
      {supportOpen && <WorkspaceBand columns={2}>
        {sectionEntries.map(([section, sectionRows]) => section === 'Relationship examples'
          ? null
          : <WorkspaceSection key={section} title={section} surface="contained"
              actions={<CardHelp spec={sectionHelp(section, sectionRows)} />}>
              <AuditTable rows={sectionRows} section={section} />
            </WorkspaceSection>)}
      </WorkspaceBand>}
    </div>
    {examples.length > 0 && <WorkspaceSection title="Examples from your documents" surface="atmospheric"
      caption="Relationships suggested by extraction"
      actions={<Button compact variant="secondary" aria-expanded={examplesOpen} onClick={() => setExamplesOpen(open => !open)}>
        <ChevronDown aria-hidden="true" /> {examplesOpen ? 'Hide examples' : 'Show examples'}
      </Button>}>
      {examplesOpen && <WorkspaceBand columns={2}>
        {examples.map(row => row.relationship
          ? <ConnectionCard key={row.relationship.assertion_id}
              from={{ label: row.relationship.subject_kind, text: row.relationship.subject_label }}
              to={{ label: row.relationship.object_kind, text: row.relationship.object_label }}
              relation={row.relationship.predicate}
              footer={<><Status tone="info">Extracted claim · Accuracy unverified</Status>
                <RecessedWell>Source: {row.relationship.source_title} · Assertion {row.relationship.assertion_id}</RecessedWell></>} />
          : <Card key={JSON.stringify([row.label, row.detail])} title="Extracted relationship">
              <RecessedWell>{row.label}</RecessedWell>
              <RecessedWell>{row.detail}</RecessedWell>
            </Card>)}
      </WorkspaceBand>}
    </WorkspaceSection>}
    <ControlRow>
      <Status tone={servedValueState(invalidOffsetsRow?.count_state) ?? 'missing'}>
        {`Invalid assertion offsets: ${formatCount(invalidOffsetsRow?.count)}`}
      </Status>
      <Button compact variant="quiet" onClick={() => navigate('/engram/search')}>Search source passages</Button>
    </ControlRow>
    <Dialog open={sourceOpen} title="Audit data source" onClose={() => setSourceOpen(false)} focusPanel>
      <DialogBody>
        <FormattedText text="Active document revisions in readable collections, using observations from published extraction attempts. A retry can contribute additional observations." />
        <FormattedText text="Counts represent stored observations. Consult the source passage to verify a claim." />
        <ControlRow>
          <Status>GET /api/knowledge-audit</Status>
          <Status>knowledge.knowledge_audit</Status>
          <Status tone={audit.view_version ? 'info' : 'missing'}>{`Definition ${audit.view_version ?? 'not reported'}`}</Status>
        </ControlRow>
      </DialogBody>
    </Dialog>
  </>
}

export default function AuditPage() {
  const audit = useQuery({
    queryKey: ['engram', 'knowledge-audit'],
    queryFn: ({ signal }) => request<AuditResponse>('/api/knowledge-audit', signal),
    refetchOnWindowFocus: false,
  })
  const index = useSharedLibraryIndexRun()
  const latestRun = index.latestRun
  const emptyDetail = latestRun?.is_running === true
    ? latestRun.documents_total == null
      ? `Re-extraction in progress: ${formatCount(latestRun.documents_seen)} documents done so far.`
      : `Re-extraction in progress: ${formatCount(latestRun.documents_seen)} of ${formatCount(latestRun.documents_total)} documents done.`
    : 'No published findings are stored yet.'
  return <LibraryWorkspace title="Knowledge Audit" description="What extraction found, what still needs a decision and where to check it against the source.">
    <PageToolbar>
      <Button variant="primary" onClick={() => navigate('/engram/search')}><Search aria-hidden="true" /> Search source passages</Button>
      <Button variant="secondary" pending={audit.isFetching} onClick={() => void audit.refetch()}>
        <RefreshCw aria-hidden="true" /> Refresh report
      </Button>
    </PageToolbar>
    <QueryState pending={audit.isPending} error={audit.error} retry={() => void audit.refetch()}>
      {audit.data && <AuditReport audit={audit.data} emptyDetail={emptyDetail} />}
    </QueryState>
  </LibraryWorkspace>
}
