import { useState } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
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
  const references = [entry.change_kind && `change kind: ${entry.change_kind}`, entry.artifact_path, entry.test_evidence, entry.candidate_sha && `candidate ${entry.candidate_sha}`].filter(Boolean)
  return <div className="cortex-task-view__ledger-entry" data-type={entry.type}>
    <div className="cortex-task-view__ledger-gutter"><span className="cortex-task-view__ledger-code">{entry.label}</span><span className="cortex-task-view__ledger-rail" /></div>
    <Pressable className="cortex-task-view__ledger-body" aria-expanded={expanded} title={expanded ? 'Click to collapse' : 'Click to read all'} onClick={onToggle}>
      <span className="cortex-task-view__ledger-head"><span className="cortex-task-view__ledger-title">{entryTitle(entry)}</span><span className="cortex-task-view__ledger-time">{entry.created_at}</span></span>
      <span className="cortex-task-view__ledger-by">by <b>{entry.author_id ?? entry.reviewer_id ?? 'not reported'}</b></span>
      {entry.summary && <span className="cortex-task-view__ledger-text">{entry.summary}</span>}
      {references.map(reference => <span className="cortex-task-view__ledger-ref" key={String(reference)}>{reference}</span>)}
    </Pressable>
  </div>
}

function ReviewRecord({ review }: { review: TaskReview }) {
  return <details className="cortex-task-board__fact">
    <summary className="cortex-task-view__review-head">
      <RecessedWell tone="frost">{review.verdict ?? 'no verdict'}</RecessedWell>
      <span>{review.reviewer_id ?? 'not reported'}</span>
      <time>{review.created_at}</time>
      {review.in_current_cycle && <RecessedWell>current cycle</RecessedWell>}
    </summary>
    <p className="cortex-task-view__prose">{review.review_text ?? 'Not reported'}</p>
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
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set())
  const toggle = (index: number) => setExpanded(previous => { const next = new Set(previous); if (next.has(index)) next.delete(index); else next.add(index); return next })
  return <section aria-label="Ledger" className="cortex-task-board__panel cortex-task-board__ledger cortex-task-view__ledger">
    <SectionHeader title="Ledger" />
    {ledger === null ? <p className="cortex-task-view__section-note">No ledger response available.</p> : <>
      {servedTypes.length > 0 && <LedgerFilter type={selection} servedTypes={servedTypes} onType={next => { setType(next); setExpanded(new Set()) }} />}
      <div className="cortex-task-view__ledger-list">
        {selected === null && <p className="cortex-task-view__section-note">No ledger response is supplied for this selection.</p>}
        {selected !== null && selected.length === 0 && <p className="cortex-task-view__section-note">The ledger response for this selection returned no entries.</p>}
        {selected?.map((entry, index) => <LedgerRecord key={`${entry.type}-${entry.label}-${index}`} entry={entry} expanded={expanded.has(index)} onToggle={() => toggle(index)} />)}
      </div>
    </>}
    {reviews && <details><summary className="cortex-task-history__heading">Reviews</summary>
      <div className="cortex-task-view__reviews">{reviews.map(review => <ReviewRecord key={review.review_id} review={review} />)}</div></details>}
  </section>
}
