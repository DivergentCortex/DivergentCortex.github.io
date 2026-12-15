import { useState } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { FormattedText } from '@/core/components/FormattedText'
import { RadioGroup } from '@/core/components/FormControls'
import type { LedgerEntry, TaskReview } from './types'
import { ledgerTypes } from './taskPresentation'
import { allLedgerEntries } from './readers/taskLedgerReader'
import { Pressable } from '@/core/components/Pressable'
import { SectionHeader } from '@/core/components/SectionHeader'

const typeNames = new Map(ledgerTypes)

function entryTitle(entry: LedgerEntry): string {
  return entry.title ?? [typeNames.get(entry.type) ?? entry.type, entry.verdict, entry.against_revision].filter(Boolean).join(' · ')
}

function LedgerRecord({ entry, expanded, onToggle }: { entry: LedgerEntry; expanded: boolean; onToggle: () => void }) {
  const [clamped, setClamped] = useState(false)
  return <div className="cortex-task-view__ledger-entry" data-type={entry.type}>
    <div className="cortex-task-view__ledger-gutter"><span className="cortex-task-view__ledger-code">{entry.label}</span><span className="cortex-task-view__ledger-rail" /></div>
    <div className="cortex-task-view__ledger-body">
      <Pressable className="cortex-task-view__ledger-head" data-clamped={clamped ? '' : undefined} aria-expanded={clamped ? expanded : undefined}
        title={clamped ? (expanded ? 'Click to collapse' : 'Click to read all') : undefined} onClick={onToggle}>
        <span className="cortex-task-view__ledger-title">{entryTitle(entry)}</span>
        {clamped && <RecessedWell tone="violet">{expanded ? 'Collapse' : 'Read full text'}</RecessedWell>}
        <RecessedWell title="Recorded at"><time dateTime={entry.created_at}>{entry.created_at}</time></RecessedWell>
      </Pressable>
      <div className="cortex-task-view__ledger-chips">
        <RecessedWell tone="quiet" title="Author">by {entry.author_id ?? entry.reviewer_id ?? 'not reported'}</RecessedWell>
        {entry.change_kind && <RecessedWell tone="violet" title="Change kind">{entry.change_kind}</RecessedWell>}
        {entry.candidate_sha && <RecessedWell tone="frost" title="Candidate commit">candidate {entry.candidate_sha}</RecessedWell>}
        {entry.artifact_path && <RecessedWell tone="frost" title="Artifact">{entry.artifact_path}</RecessedWell>}
      </div>
      {entry.summary && <FormattedText text={entry.summary} collapsed={!expanded} onClamped={setClamped} />}
      {entry.test_evidence && <div className="cortex-task-view__ledger-evidence">
        <RecessedWell tone="ok">Evidence</RecessedWell>
        <FormattedText text={entry.test_evidence} collapsed={!expanded} onClamped={setClamped} />
      </div>}
    </div>
  </div>
}

function ReviewRecord({ review }: { review: TaskReview }) {
  return <details className="cortex-task-board__fact">
    <summary className="cortex-task-view__review-head">
      <RecessedWell tone="frost">{review.verdict ?? 'no verdict'}</RecessedWell>
      <RecessedWell tone="quiet">{review.reviewer_id ?? 'not reported'}</RecessedWell>
      <RecessedWell><time dateTime={review.created_at}>{review.created_at}</time></RecessedWell>
      {review.in_current_cycle && <RecessedWell>current cycle</RecessedWell>}
    </summary>
    {review.review_text ? <FormattedText text={review.review_text} /> : <RecessedWell tone="quiet">Not reported</RecessedWell>}
  </details>
}

function LedgerFilter({ type, servedTypes, onType }: { type: string; servedTypes: readonly string[]; onType: (type: string) => void }) {
  return <RadioGroup segmented label="Ledger filter" value={type} onValueChange={onType}
    options={[[allLedgerEntries, 'All'], ...servedTypes.map(id => [id, typeNames.get(id) ?? id])].map(([id, name]) => ({ value: id, label: name }))} />
}

interface TaskLedgerProps {
  ledgerFor: (selection: string) => readonly LedgerEntry[] | null
  servedTypes: readonly string[]
  reviews: readonly TaskReview[] | null
}

/** The append-only ledger and the reviews the review response records; each filter selection shows the ledger response supplied for it. */
export function TaskLedger({ ledgerFor, servedTypes, reviews }: TaskLedgerProps) {
  const [type, setType] = useState(allLedgerEntries)
  const ledger = ledgerFor(allLedgerEntries)
  const selection = servedTypes.includes(type) ? type : allLedgerEntries
  const selected = ledgerFor(selection)
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set())
  const toggle = (id: string) => setExpanded(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next })
  return <section aria-label="Ledger" className="cortex-task-board__panel cortex-task-board__ledger cortex-task-view__ledger">
    <SectionHeader title="Ledger" />
    {ledger === null ? <RecessedWell tone="quiet">No ledger response available.</RecessedWell> : <>
      {servedTypes.length > 0 && <LedgerFilter type={selection} servedTypes={servedTypes} onType={next => { setType(next); setExpanded(new Set()) }} />}
      <div className="cortex-task-view__ledger-list">
        {selected === null && <RecessedWell tone="quiet">No ledger response is supplied for this selection.</RecessedWell>}
        {selected !== null && selected.length === 0 && <RecessedWell tone="quiet">The ledger response for this selection returned no entries.</RecessedWell>}
        {selected?.map(entry => {
          const id = `${entry.type}-${entry.label}`
          return <LedgerRecord key={id} entry={entry} expanded={expanded.has(id)} onToggle={() => toggle(id)} />
        })}
      </div>
    </>}
    {reviews && <details><summary className="cortex-task-history__heading">Reviews</summary>
      <div className="cortex-task-view__reviews">{reviews.map(review => <ReviewRecord key={review.review_id} review={review} />)}</div></details>}
  </section>
}
