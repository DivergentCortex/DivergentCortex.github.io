import { useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, CircleCheck, Clock, FileText, History, Search } from 'lucide-react'
import { ChoiceTile, ChoiceTileGroup } from '@/core/components/ChoiceTile'
import { Button } from '@/core/components/Button'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Input, RadioGroup } from '@/core/components/FormControls'
import { Pill, ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { RecordBlock } from '@/core/components/RecordBlock'
import { ContentState } from '@/core/components/ContentState'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { PageToolbar, ToolbarField } from '@/core/layout/PageToolbar'
import { CollectionPicker, Status, TablePager, useCollections } from '../library/WorkspaceParts'
import { DocumentDialog } from '../library/DocumentDialog'
import { request, type ItemEntity, type ItemRecord, type KnowledgeAskResult } from '../library/api'
import { CardHelp, EmptyList, ServedQueryState, formatCount } from './parts'
import { ItemDetailDialog } from './ItemDetail'

const modeOptions = [
  { value: 'current', label: 'Current', mark: <CircleCheck aria-hidden="true" />, accent: 'var(--cortex-status-ok)', description: 'What Engram holds now, and what is contested.' },
  { value: 'effective_date', label: 'As of a date', mark: <CalendarDays aria-hidden="true" />, accent: 'var(--cortex-data-frost)', description: 'What was in force on a date you choose.' },
  { value: 'learned_date', label: 'As learned', mark: <Clock aria-hidden="true" />, accent: 'var(--cortex-threshold-bloom)', description: 'What Engram believed at a stated time.' },
  { value: 'history', label: 'Full history', mark: <History aria-hidden="true" />, accent: 'var(--cortex-far-sodium)', description: 'Every standing an item has held, in order.' },
]

const askHelp = {
  subject: 'Ask knowledge',
  shows: 'Knowledge items that answer the question in the selected temporal view, with the entities each concerns, its standing, its dates and its supporting origins.',
  read: 'Current returns what Engram holds now and what is contested. As of a date returns what was in force then. As learned returns what Engram believed at a stated time. Full history keeps every standing so a change can be read in order.',
  request: 'GET /api/ask, or GET /api/collections/{collection_id}/ask when a collection is chosen',
  sqlView: 'knowledge.ask_knowledge',
  fields: [
    { name: 'statement', meaning: 'The item in Engram\'s own words.' },
    { name: 'epistemic_kind', meaning: 'fact, observation, opinion, hypothesis, decision or instruction.' },
    { name: 'standing', meaning: 'current, historical, superseded, corrected or contested.' },
    { name: 'effective_on', meaning: 'When the item became effective, when the source states it.' },
    { name: 'learned_at', meaning: 'When Engram recorded it.' },
    { name: 'support_count', meaning: 'Discoveries that support the item.' },
    { name: 'origin_count', meaning: 'Distinct origins behind that support.' },
    { name: 'entities', meaning: 'The entities the item concerns, each in its served role.' },
    { name: 'provenance', meaning: 'Active discoveries with their citation fields.' },
    { name: 'decision_history', meaning: 'Every integration action and guard result for the item.' },
  ],
  filters: 'Collection scope, temporal mode and its date, and the question text. Ordering and completeness are served by the view.',
  checklist: [
    'A contested item is shown as contested; it is not presented as current knowledge.',
    'The read requires migrations 0023 and 0024 and the integration worker.',
    'When no item answers, source passages are shown and labeled as passages.',
  ],
}

function EntityPills({ entities }: { entities: ItemEntity[] | null | undefined }) {
  if (entities == null) return <RecessedWell valueState="missing">{null}</RecessedWell>
  if (entities.length === 0) return <RecessedWell valueState="missing">{null}</RecessedWell>
  return <>{entities.map(entity => <ControlRow key={`${entity.object_id}:${entity.role}`}>
    <Pill tone="violet">{entity.canonical_label}</Pill>
    <Pill>{entity.role}</Pill>
  </ControlRow>)}</>
}

export function AskPanel({ explorerSwitch }: { explorerSwitch: ReactNode }) {
  const collection = useCollections({ global: true })
  const [question, setQuestion] = useState('')
  const [mode, setMode] = useState('current')
  const [effective, setEffective] = useState('')
  const [knownAt, setKnownAt] = useState('')
  const [offset, setOffset] = useState(0)
  const [selected, setSelected] = useState<ItemRecord | null>(null)
  const [documentId, setDocumentId] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState<{ query: string; mode: string; effective_on: string; known_at: string; collection: string } | null>(null)
  const valid = question.trim().length > 0 && (mode !== 'effective_date' || effective) && (mode !== 'learned_date' || knownAt.trim())
  const result = useQuery({
    queryKey: ['engram', 'ask', submitted, offset],
    enabled: submitted !== null,
    queryFn: ({ signal }) => {
      const params = new URLSearchParams({ query: submitted!.query, mode: submitted!.mode, limit: '20', offset: String(offset) })
      if (submitted!.effective_on) params.set('effective_on', submitted!.effective_on)
      if (submitted!.known_at) params.set('known_at', submitted!.known_at)
      const scoped = submitted!.collection && submitted!.collection !== 'all'
      return request<KnowledgeAskResult>((scoped ? '/api/collections/' + submitted!.collection + '/ask' : '/api/ask') + '?' + params, signal)
    },
    retry: false,
  })
  const data = result.data
  return <>
    <form onSubmit={event => {
      event.preventDefault()
      if (!valid) return
      setOffset(0)
      setSubmitted({
        query: question.trim(),
        mode,
        effective_on: mode === 'effective_date' ? effective : '',
        known_at: mode === 'learned_date' ? knownAt.trim() : '',
        collection: collection.selected,
      })
    }}>
      <PageToolbar aria-label="Knowledge question">
        <ToolbarField label="Explore" stacked>{explorerSwitch}</ToolbarField>
        <ToolbarField label="Question or subject" htmlFor="ask-query" grow stacked>
          <Input id="ask-query" required placeholder="What does Engram know about this subject?" value={question} onChange={event => setQuestion(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="View" stacked>
          <RadioGroup label="Temporal view" segmented value={mode} options={modeOptions} onValueChange={setMode} />
        </ToolbarField>
        {mode === 'effective_date' && <ToolbarField label="Effective date" htmlFor="ask-effective" stacked>
          <Input type="date" id="ask-effective" required value={effective} onChange={event => setEffective(event.target.value)} />
        </ToolbarField>}
        {mode === 'learned_date' && <ToolbarField label="Learned at (ISO-8601 with offset)" htmlFor="ask-known" stacked>
          <Input id="ask-known" required placeholder="2026-12-13T08:00:00-08:00" value={knownAt} onChange={event => setKnownAt(event.target.value)} />
          <Status>The time Engram is asked to have believed the knowledge.</Status>
        </ToolbarField>}
        <ToolbarField label="Search scope" stacked>
          <CollectionPicker state={collection} all />
        </ToolbarField>
        <Button type="submit" accent="frost" disabled={!valid} pending={result.isFetching}>
          <Search aria-hidden="true" /> Ask knowledge
        </Button>
      </PageToolbar>
    </form>
    {!submitted && <WorkspaceSection title="Choose how to read the knowledge">
      <ChoiceTileGroup label="Temporal view">
        {modeOptions.map(option => <ChoiceTile key={option.value} label={option.label} selected={mode === option.value}
          mark={option.mark} accent={option.accent} description={option.description} tooltip={option.description}
          onClick={() => setMode(option.value)} />)}
      </ChoiceTileGroup>
    </WorkspaceSection>}
    {submitted && <WorkspaceSection title="Answering knowledge"
      caption={data ? `${formatCount(data.returned)} of ${formatCount(data.available)} items · mode ${data.mode}` : undefined}
      actions={<CardHelp spec={askHelp} />}>
      <ServedQueryState pending={result.isPending} error={result.error}
        empty={data && data.returned === 0 && data.fallback_passages?.length === 0
          ? 'No knowledge item answers this question in the selected view.' : undefined}
        retry={() => void result.refetch()}>
        {data && <>
          {data.effective_on && <Status>{`Effective date ${data.effective_on}${data.known_at ? ` · learned at ${data.known_at}` : ''}`}</Status>}
          {data.returned === 0
            ? <>
              {data.fallback_passages == null ? <EmptyList label="Source passages were not reported." /> : <>
                <ContentState status="empty" detail="No integrated knowledge item answers this question. These source passages are the evidence Engram holds; they are passages, not integrated knowledge." />
                {data.fallback_passages.map(passage => <RecordBlock key={passage.passage_id}
                  label={`Passage ${passage.passage_id}`} tone="frost" body="prose"
                  end={<Button compact variant="secondary" onClick={() => setDocumentId(passage.document_id)}>
                    <FileText aria-hidden="true" /> {passage.title}
                  </Button>}>
                  <Status>{`${passage.heading_path ?? 'not reported'}${passage.page != null ? ` · page ${passage.page}` : ''}`}</Status>
                  <p>{passage.content}</p>
                </RecordBlock>)}
              </>}
            </>
            : <Table caption="Knowledge items that answer the question">
              <thead><tr><th scope="col"><ColumnHeading>Statement</ColumnHeading></th><th scope="col"><ColumnHeading>Entities and roles</ColumnHeading></th><th scope="col"><ColumnHeading>Kind</ColumnHeading></th><th scope="col"><ColumnHeading>Standing</ColumnHeading></th><th scope="col"><ColumnHeading>Effective</ColumnHeading></th><th scope="col"><ColumnHeading>Learned</ColumnHeading></th><th scope="col"><ColumnHeading>Support</ColumnHeading></th><th scope="col"><ColumnHeading>Origins</ColumnHeading></th></tr></thead>
              <tbody>{data.rows.map(row => <tr key={row.item_id}>
                <td><Button compact variant="secondary" onClick={() => setSelected(row)}>{row.statement}</Button></td>
                <td><EntityPills entities={row.entities} /></td>
                <TagCell tone="frost">{row.epistemic_kind}</TagCell>
                <td><RecessedWell valueState={servedValueState(row.standing_state) ?? 'info'}>{row.standing}</RecessedWell></td>
                <StampCell value={row.effective_on} />
                <StampCell value={row.learned_at} />
                <ReadoutCell tone="violet">{row.support_count == null ? null : formatCount(row.support_count)}</ReadoutCell>
                <ReadoutCell tone="frost">{row.origin_count == null ? null : formatCount(row.origin_count)}</ReadoutCell>
              </tr>)}</tbody>
            </Table>}
          <TablePager offset={offset} next={data.next_offset} onChange={setOffset}
            summary={`${formatCount(data.returned)} of ${formatCount(data.available)} items`
              + (offset > 0 ? `, after the first ${formatCount(offset)}` : ', from the top')} />
          {!data.complete && <div role="status"><Status tone="warning">{`Showing ${formatCount(data.returned)} of ${formatCount(data.available)} matched items.`}</Status></div>}
        </>}
      </ServedQueryState>
    </WorkspaceSection>}
    <ItemDetailDialog item={selected} onClose={() => setSelected(null)} />
    <DocumentDialog document_id={documentId} onClose={() => setDocumentId(null)} />
  </>
}
