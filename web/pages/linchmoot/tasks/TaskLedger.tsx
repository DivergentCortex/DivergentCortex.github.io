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

function LedgerRecord({ entry, expanded, onToggle }: { entry: LedgerEntry; expanded: boolean; onToggle: () => void }) {
  const kind = entry.type === 'R' ? 'Revision' : entry.type === 'V' ? 'Review' : typeNames.get(entry.type) ?? entry.type
  const code = /^\d+$/.test(entry.label) ? entry.type + entry.label : entry.label
  const author = entry.reviewer_id ?? entry.author_id ?? 'Author unavailable'
  const preview = entry.title || (entry.type !== 'V' && (entry.summary || entry.test_evidence))
  const hasDetails = Boolean(entry.title || entry.summary || entry.test_evidence || entry.artifact_path || entry.candidate_sha || entry.change_kind)
  const heading = <>
    <span className="cortex-task-view__ledger-line">
      <span className="cortex-task-view__ledger-code">{code}</span>
      <span className="cortex-task-view__ledger-title">{kind}</span>
      {entry.verdict && <strong className="cortex-task-view__ledger-outcome">{entry.verdict}</strong>}
      {entry.against_revision && <span className="cortex-task-view__ledger-ref">{entry.against_revision}</span>}
      {hasDetails && <span aria-hidden="true" className="cortex-task-view__ledger-arrow">{expanded ? '−' : '+'}</span>}
    </span>
    <span className="cortex-task-view__ledger-line">
      <span className="cortex-task-view__ledger-by" title={author}>{author}</span>
      <time className="cortex-task-view__ledger-time" dateTime={entry.created_at}>{entry.created_at}</time>
    </span>
    {!expanded && preview && <span className="cortex-task-view__ledger-text">{preview}</span>}
  </>
  return <div className="cortex-task-view__ledger-entry" data-type={entry.type} data-verdict={entry.verdict?.toUpperCase()}>
    {hasDetails
      ? <Pressable className="cortex-task-view__ledger-head" aria-expanded={expanded}
          aria-label={[code, kind, entry.verdict, entry.against_revision, author, entry.created_at].filter(Boolean).join(' ')}
          onClick={onToggle}>{heading}</Pressable>
      : <div className="cortex-task-view__ledger-head">{heading}</div>}
    {expanded && hasDetails && <div className="cortex-task-view__ledger-body">
      {entry.title && <strong>{entry.title}</strong>}
      {(entry.change_kind || entry.candidate_sha || entry.artifact_path) && <div className="cortex-task-view__ledger-chips">
        {entry.change_kind && <RecessedWell tone="violet" title="Change kind">{entry.change_kind}</RecessedWell>}
        {entry.candidate_sha && <RecessedWell tone="frost" title="Candidate commit">candidate {entry.candidate_sha}</RecessedWell>}
        {entry.artifact_path && <RecessedWell tone="frost" title="Artifact">{entry.artifact_path}</RecessedWell>}
      </div>}
      {entry.summary && <FormattedText text={entry.summary} />}
      {entry.test_evidence && <div className="cortex-task-view__ledger-evidence">
        <RecessedWell tone="ok">Evidence</RecessedWell>
        <FormattedText text={entry.test_evidence} />
      </div>}
    </div>}
  </div>
}

function ReviewRecord({ review }: { review: TaskReview }) {
  const verdict = review.verdict?.toUpperCase()
  return <details className="cortex-task-board__fact">
    <summary className="cortex-task-view__review-head">
      <RecessedWell tone={verdict === 'PASS' ? 'ok' : verdict === 'REWORK' ? 'critical' : 'frost'}>{review.verdict ?? 'no verdict'}</RecessedWell>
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
