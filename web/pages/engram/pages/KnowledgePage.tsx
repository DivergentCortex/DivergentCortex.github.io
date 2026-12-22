import { useState, type ReactNode } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { ProseCell, ReadoutCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { RecordBlock } from '@/core/components/RecordBlock'
import { servedValueState } from '@/core/components/StateValue'
import { FactStrip } from '@/core/layout/FactStrip'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { Input, RadioGroup, Select } from '@/core/components/FormControls'
import { ControlRow, Field, WorkspaceSection } from '@/core/layout/Workspace'
import { PageToolbar, ToolbarField } from '@/core/layout/PageToolbar'
import { CollectionPicker, LibraryWorkspace, QueryState, Status, TablePager, useCollections } from '../features/library/WorkspaceParts'
import { DocumentDialog } from '../features/library/DocumentDialog'
import { EntityExplorer } from '../features/knowledge/EntityExplorer'
import { EvidenceFigures, auditHelp, useKnowledgeAudit } from '../features/knowledge/EvidenceFigures'
import { CardHelp, ServedQueryState } from '../features/knowledge/parts'
import { AskPanel } from '../features/knowledge/AskPanel'
import { request, type Assertion, type KnowledgeResult } from '../features/library/api'

const explorerOptions = [
  { value: 'entities', label: 'Entities' },
  { value: 'ask', label: 'Ask knowledge' },
  { value: 'assertions', label: 'Source assertions' },
]

const viewOptions = [
  { value: 'relevant', label: 'Relevant' },
  { value: 'current', label: 'Current' },
  { value: 'as_of', label: 'As of a date' },
  { value: 'contested', label: 'Contested' },
  { value: 'all', label: 'Raw assertions' },
]

function SourceAssertions({ explorerSwitch }: { explorerSwitch: ReactNode }) {
  const collection = useCollections({ global: true, remember: false })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [scope, setScope] = useState('')
  const [view, setView] = useState('relevant')
  const [date, setDate] = useState('')
  const [lookup, setLookup] = useState('hybrid')
  const [submitted, setSubmitted] = useState<{ collection: string; params: string } | null>(null)
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<Assertion | null>(null)
  const [documentId, setDocumentId] = useState<number | null>(null)
  const result = useQuery({
    queryKey: ['engram', 'knowledge', submitted, offset], enabled: submitted !== null,
    queryFn: ({ signal }) => request<KnowledgeResult>(
      (submitted!.collection === 'all' ? '/api/knowledge' : '/api/collections/' + submitted!.collection + '/knowledge') +
      '?' + submitted!.params + '&offset=' + offset, signal),
  })
  const valid = question.trim() && (view !== 'as_of' || date)

  return <>
    <form onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      const params = new URLSearchParams({ query: question.trim(), view: view === 'as_of' ? 'current' : view, discovery: lookup })
      if (scope.trim()) params.set('scope', scope.trim())
      if (view === 'as_of') params.set('effective_on', date)
      setOffset(0)
      setSubmitted({ collection: collection.selected, params: params.toString() })
    }}>
      <PageToolbar aria-label="Source assertion search">
        <ToolbarField label="Explore" stacked>{explorerSwitch}</ToolbarField>
        <ToolbarField label="Question or subject" htmlFor="knowledge-query" grow stacked>
          <Input id="knowledge-query" required placeholder="Search source assertions"
            value={question} onChange={event => setQuestion(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="Assertion view" stacked>
          <RadioGroup label="Assertion view" segmented value={view} options={viewOptions} onValueChange={setView} />
        </ToolbarField>
        {view === 'as_of' && <ToolbarField label="Effective date" htmlFor="knowledge-date" stacked>
          <Input type="date" id="knowledge-date" required value={date} onChange={event => setDate(event.target.value)} />
        </ToolbarField>}
        <Button type="button" variant="secondary" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
          <SlidersHorizontal aria-hidden="true" /> Search filters
        </Button>
        <Button type="submit" accent="frost" disabled={!valid} pending={result.isFetching}>
          <Search aria-hidden="true" /> Find assertions
        </Button>
      </PageToolbar>
      {filtersOpen && <ControlRow>
          <CollectionPicker state={collection} all />
            <Select label="Discovery method" value={lookup} onValueChange={setLookup}
              options={[{ value: 'hybrid', label: 'Natural language' }, { value: 'subject', label: 'Subject or identifier' }]} />
          <Field label="Scope (optional)" htmlFor="knowledge-scope">
            <Input id="knowledge-scope" value={scope} onChange={event => setScope(event.target.value)} />
          </Field>
      </ControlRow>}
    </form>
    {!submitted && <WorkspaceSection title="Source assertions">
      <ContentState status="empty" detail="Enter a question or subject and choose how to read it: relevant, current, as of a date, contested or raw. Each assertion that matches appears here with its predicate, scope and lifecycle." />
    </WorkspaceSection>}
    {submitted && <WorkspaceSection title="Source assertions">
      <QueryState pending={result.isPending} error={result.error}
        empty={result.data?.returned === 0 ? 'No assertions matched the requested view and discovery window.' : undefined}
        retry={() => void result.refetch()}>
        {result.data && <>
          <Table caption="Source assertions"><thead><tr><th><ColumnHeading>Subject</ColumnHeading></th><th><ColumnHeading>Predicate</ColumnHeading></th><th><ColumnHeading>Assertion</ColumnHeading></th><th><ColumnHeading>Scope</ColumnHeading></th><th><ColumnHeading>Lifecycle</ColumnHeading></th></tr></thead>
            <tbody>{result.data.rows.map(row => <tr key={row.assertion_id + ':' + (row.lifecycle_scope ?? '')}>
              <td><Button variant="quiet" onClick={() => setSelected(row)}>{row.subject_label ?? 'Unresolved subject'}</Button></td>
              <TagCell tone="frost">{row.predicate}</TagCell><ProseCell text={row.literal_value ?? row.object_label ?? row.predicate} />
              <ReadoutCell>{row.lifecycle_scope}</ReadoutCell>
              <td><Status tone={servedValueState(row.lifecycle_status_state)}>{row.lifecycle_status_label ?? row.lifecycle_status}</Status></td>
            </tr>)}</tbody>
          </Table>
          <TablePager offset={offset} next={result.data.next_offset} onChange={setOffset}
            summary={`${result.data.returned} of ${result.data.available} assertions` + (offset > 0 ? `, after the first ${offset}` : ', from the top')} />
        </>}
      </QueryState>
      {result.data?.retrieval_mode === 'lexical' && <ContentState status="stale" detail="Gemini embedding unavailable. Discovery used lexical search." />}
      {result.data?.discovery_complete === false && <div role="status"><Status tone="warning">Discovery reached its candidate limit.</Status></div>}
    </WorkspaceSection>}
    <Dialog open={selected !== null} title={selected?.subject_label ?? 'Discovery details'} onClose={() => setSelected(null)} focusPanel>
      {selected && <DialogBody>
        <Status>Model discovery</Status>
        <RecordBlock label={selected.predicate} tone="frost" body="prose">
          {selected.literal_value ?? selected.object_label ?? selected.predicate}
        </RecordBlock>
        {selected.quote_verified && <RecordBlock label="Verified quotation" body="prose">
          <blockquote>{selected.evidence}</blockquote>
        </RecordBlock>}
        <RecordBlock label="Source" body="mono">{selected.path}</RecordBlock>
        <FactStrip size="wide">
          <RecordBlock label="Identity" body="mono">{selected.subject_identifier ?? 'Unresolved'}</RecordBlock>
          <RecordBlock label="Observed" body="mono">{selected.observed_at ?? 'Unknown'}</RecordBlock>
          <RecordBlock label="Revision" body="mono">{selected.revision_status}</RecordBlock>
          <RecordBlock label="Lifecycle" body="mono">
            <Status tone={servedValueState(selected.lifecycle_status_state)}>{selected.lifecycle_status_label ?? selected.lifecycle_status}</Status>
          </RecordBlock>
          <RecordBlock label="Scope" body="mono"><Status>{selected.lifecycle_scope ?? 'not reported'}</Status></RecordBlock>
          {selected.lifecycle_evidence_ids && <RecordBlock label="Directive IDs" body="mono">{selected.lifecycle_evidence_ids.join(', ')}</RecordBlock>}
        </FactStrip>
        <ControlRow><Button variant="quiet" onClick={() => { setDocumentId(selected.document_id); setSelected(null) }}>Open source document</Button></ControlRow>
      </DialogBody>}
    </Dialog>
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
  </>
}

export default function KnowledgePage() {
  const [explorer, setExplorer] = useState('entities')
  const audit = useKnowledgeAudit()
  const explorerSwitch = <RadioGroup label="Knowledge explorer" segmented value={explorer} options={explorerOptions} onValueChange={setExplorer} />
  return <LibraryWorkspace
    title="Knowledge"
    description="What Engram knows, which entities it concerns, and how that knowledge changed."
  >
    <WorkspaceSection title="Knowledge at a glance" surface="atmospheric" actions={<CardHelp spec={auditHelp} />}>
      <ServedQueryState pending={audit.isPending} error={audit.error} retry={() => void audit.refetch()}>
        {audit.data && <EvidenceFigures audit={audit.data} />}
      </ServedQueryState>
    </WorkspaceSection>
    {explorer === 'entities' && <EntityExplorer explorerSwitch={explorerSwitch} />}
    {explorer === 'ask' && <AskPanel explorerSwitch={explorerSwitch} />}
    {explorer === 'assertions' && <SourceAssertions explorerSwitch={explorerSwitch} />}
  </LibraryWorkspace>
}
