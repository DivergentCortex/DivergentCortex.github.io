import { useState } from 'react'
import { StatusIcon, type StatusKey } from '../../../../../foundation/frontend/src/core/components/animated-icons/visage-icon-set-attempt-4/VisageIcons'
import type { TaskRow } from './TaskBoard'

interface LedgerEntry { type: string; label: string | null; author_id?: string | null; reviewer_id?: string | null; created_at: string | null; title?: string | null; summary?: string | null; artifact_path?: string | null; test_evidence?: string | null; verdict?: string | null; against_revision?: string | null }
interface Detail {
  accountability?: { original_builder_id?: string | null; current_owner_id?: string | null; review_executor_ids?: string[]; documentation_executor_ids?: string[]; sync_executor_ids?: string[]; ownership_transfers?: { transfer_id: number; previous_owner_id: string | null; new_owner_id: string | null; transferred_at: string | null; note: string | null }[] } | null
  status_history?: { status_history?: { history_id: number; previous_status: string | null; new_status: string; changed_at: string | null }[] } | null
  ledger_bundle?: { current_revision?: string | null; effective_specification?: { description?: string | null } | null; ledger?: LedgerEntry[] } | null
  reviews?: { reviews?: { review_id: number; verdict: string | null; reviewer_id: string | null; created_at: string | null; review_text: string | null; artifact_path: string | null }[] } | null
}
const statusIcons: Record<string, StatusKey> = { open: 'queued', claimed: 'starting', in_progress: 'working', review: 'reviewing', reviewing: 'reviewing', resolved: 'completed', rework: 'rework', deferred: 'paused', invalid: 'blocked' }
const ledgerTones: Record<string, string> = { R: 'frost', W: 'ok', V: 'violet', X: 'warning', H: 'frost', B: 'sodium' }

export function TaskDetail({ task, detail, onBack }: { task: TaskRow; detail?: Detail; onBack: () => void }) {
  const [ledgerFilter, setLedgerFilter] = useState('all')
  const accountability = detail?.accountability
  const ledger = detail?.ledger_bundle?.ledger
  return <>
    <div className="synapse-detail-header"><button className="cortex-overview__back" type="button" onClick={onBack}>← All tasks</button>
      <div className="synapse-detail-heading"><h2>#{task.task_id} {task.title}</h2><span className="cortex-tag" data-tone="violet">{statusIcons[task.status] && <StatusIcon status={statusIcons[task.status]} />} {task.status}</span>{task.lane && <span className="cortex-tag" data-tone="frost">{task.lane}</span>}{task.milestone && <span className="cortex-tag">{task.milestone}</span>}</div>
    </div>
    <div className="synapse-detail-columns">
      <div className="synapse-detail-column">
        <section className="cortex-task-board__panel" aria-label="Accountability"><h3>Accountability</h3>
          {accountability ? <><div className="synapse-detail-facts">
            {[['Builder', accountability.original_builder_id], ['Owner', accountability.current_owner_id], ['Review', accountability.review_executor_ids?.join(', ')], ['Documentation', accountability.documentation_executor_ids?.join(', ')], ['Sync', accountability.sync_executor_ids?.join(', ')]].map(([label, value]) => <div className="cortex-task-board__fact" key={label}><span className="cortex-fact__label">{label}</span><span>{value || 'Not reported'}</span></div>)}
          </div>{!!accountability.ownership_transfers?.length && <details><summary>Ownership transfers · {accountability.ownership_transfers.length}</summary>{accountability.ownership_transfers.map(transfer => <p className="synapse-detail-description" key={transfer.transfer_id}>{transfer.transferred_at} · {transfer.previous_owner_id ?? '—'} → {transfer.new_owner_id ?? '—'}{transfer.note && `\n${transfer.note}`}</p>)}</details>}</> : <p className="cortex-overview__empty">Accountability details are not in this capture.</p>}
        </section>
        {detail?.status_history?.status_history && <details className="cortex-task-board__panel cortex-task-history"><summary className="cortex-task-history__heading">Status history</summary><div className="cortex-task-history__list">{detail.status_history.status_history.map(row => <div className="cortex-task-history__row" key={row.history_id}><span className="cortex-task-board__cell">{row.previous_status ?? '—'}</span><span className="cortex-task-history__arrow">→</span><span className="cortex-task-board__cell">{row.new_status}</span><time className="cortex-task-history__time">{row.changed_at ?? '—'}</time></div>)}</div></details>}
        <section className="cortex-task-board__panel" aria-label="Specification"><h3>Specification · {detail?.ledger_bundle?.current_revision ?? (task.revision_seq == null ? 'Not reported' : `Revision ${task.revision_seq}`)}</h3><p className="synapse-detail-description">{detail?.ledger_bundle?.effective_specification?.description ?? task.description ?? 'Not reported'}</p></section>
        <section className="cortex-task-board__panel" aria-label="Task details"><h3>Details</h3><div className="synapse-detail-facts">
          {[['Owner', task.owner_id], ['Project', task.project_path], ['Lane', task.lane], ['Milestone', task.milestone], ['Priority', task.priority], ['Target phase', task.target_phase], ['Artifact path', task.artifact_path], ['Needs operator', task.needs_operator == null ? null : task.needs_operator ? 'Yes' : 'No'], ['Last activity age', task.last_activity_age], ['Stage executor', task.stage_executor_id]].map(([label, value]) => <div className="cortex-task-board__fact" key={String(label)}><span className="cortex-fact__label">{label}</span><span>{value ?? 'Not reported'}</span></div>)}
        </div></section>
      </div>
      <section className="cortex-task-board__panel cortex-task-board__ledger" aria-label="Task ledger"><h3>Ledger {ledger && <span className="cortex-tag">{ledger.length} records</span>}</h3>
        {ledger ? <><div className="cortex-radio-group" data-segmented="true" role="radiogroup" aria-label="Ledger filter">{['all', ...new Set(ledger.map(entry => entry.type))].map(type => <label className="cortex-choice" key={type}><button type="button" role="radio" className="cortex-radio" aria-checked={ledgerFilter === type} data-state={ledgerFilter === type ? 'checked' : 'unchecked'} onClick={() => setLedgerFilter(type)} /><span>{type}</span></label>)}</div>
          <div className="synapse-ledger">{ledger.filter(entry => ledgerFilter === 'all' || entry.type === ledgerFilter).map((entry, index) => <article className="synapse-ledger__entry" key={index}><span className="cortex-tag" data-tone={ledgerTones[entry.type] ?? 'quiet'}>{entry.label ?? entry.type}</span><div><div className="synapse-ledger__head"><strong>{entry.title ?? entry.verdict ?? entry.against_revision ?? entry.type}</strong><time>{entry.created_at ?? '—'}</time></div><span className="cortex-field-label">{entry.author_id ?? entry.reviewer_id ?? 'Not reported'}</span>{entry.summary && <p className="synapse-detail-description">{entry.summary}</p>}{entry.artifact_path && <p className="synapse-ledger__artifact">{entry.artifact_path}</p>}{entry.test_evidence && <p className="synapse-ledger__artifact">{entry.test_evidence}</p>}</div></article>)}</div></> : <p className="cortex-overview__empty">The detailed ledger was not included for this task.</p>}
        {detail?.reviews?.reviews && <details><summary>Reviews · {detail.reviews.reviews.length}</summary>{detail.reviews.reviews.map(review => <article className="cortex-row" data-plain="" key={review.review_id}><div className="cortex-row__main"><div className="cortex-row__chips"><span className="cortex-tag" data-tone="frost">{review.verdict ?? 'Not reported'}</span><span>{review.reviewer_id ?? 'Not reported'}</span><span>{review.created_at}</span></div><p className="synapse-detail-description">{review.review_text ?? 'Not reported'}</p></div></article>)}</details>}
      </section>
    </div>
  </>
}
