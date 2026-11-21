import { useState, type CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { projectColor, providerColor } from './threadAppearance'
import type { MessageView } from '../data/messageViews'
import '../../../../../foundation/frontend/src/core/components/Row.css'
import '../../../../../foundation/frontend/src/core/components/ChipFilterBar.css'

/** Fields used by the thread row, with the names returned by Synapse. */
export interface ThreadMessage {
  message_id: number
  project_name: string | null
  project_path: string
  sender_id: string | null
  sender_display_name: string | null
  sender_model_provider: string | null
  advisor_sent_at: string | null
  kind: string | null
  topic: string | null
  body: string | null
  created_at: string | null
  operator_unread: boolean | null
  response_requested: number | boolean | null
  edited_at: string | null
  unread_agent_count: number | null
  ref_task_id: number | null
  ref_message_id: number | null
}

export interface ThreadMessageResponse {
  items: readonly ThreadMessage[]
  returned: number
  available: number
  complete: boolean
}

/** Thread rows use the same Foundation row treatment as the existing design. */
export function ThreadMessages({ view, staged, sent = new Set(), read = new Set(), onStage, onReply }: { view: MessageView | undefined; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onReply?: (message: ThreadMessage) => void }) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set())
  const [edits, setEdits] = useState<Record<number, string>>({})
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(() => new Set())
  const [editing, setEditing] = useState<number | null>(null)
  const [renaming, setRenaming] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [reason, setReason] = useState('')
  const threadKey = (message: ThreadMessage) => JSON.stringify([message.project_path, message.topic])

  function toggle(message_id: number) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }

  const ordered = (view?.items ?? []).filter(message => !deleted.has(threadKey(message)))
  return (
    <section className="synapse-threads__messages" aria-label="Thread messages">
      {view === undefined && <p>No messages response is supplied for this selection.</p>}
      {view !== undefined && !view.complete && <p>{view.available === undefined ? `${view.returned} messages shown, the total is not verified` : `${view.returned} of ${view.available} messages shown`}</p>}
      {view !== undefined && ordered.length === 0 && <p>The messages response for this selection returned no messages{view.complete ? '' : ', and does not verify that there are none'}.</p>}
      <div className="cortex-row-list">
        {ordered.map(message => (
          <article className="cortex-row" data-selected={staged.has(message.message_id)} data-open={expanded.has(message.message_id)}
            style={{ '--row-hue': projectColor(message.project_name) } as CSSProperties} key={message.message_id}>
            <button type="button" className="cortex-select-box cortex-row__box" data-state={sent.has(message.message_id) ? 'done' : staged.has(message.message_id) ? 'staged' : 'empty'}
              aria-pressed={staged.has(message.message_id)} aria-label={'Stage message ' + message.message_id} onClick={() => onStage(message.message_id)} />
            <div className="cortex-row__main">
              <div className="cortex-row__hit" role="button" tabIndex={0}
                aria-expanded={expanded.has(message.message_id)}
                onClick={() => toggle(message.message_id)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    toggle(message.message_id)
                  }
                }}>
                <div className="cortex-row__head">
                  <div className="cortex-row__chips">
                    <span className="cortex-chip-bar__chip">#{message.message_id}</span>
                    {message.ref_task_id != null && <span className="cortex-chip-bar__chip">task #{message.ref_task_id}</span>}
                    {message.ref_message_id != null && <span className="cortex-chip-bar__chip">re #{message.ref_message_id}</span>}
                    {message.project_name != null && <span className="cortex-chip-bar__chip"><span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': projectColor(message.project_name) } as CSSProperties} /><span style={{ color: projectColor(message.project_name) }}>{message.project_name}</span></span>}
                    {message.sender_display_name != null && <span className="cortex-chip-bar__chip"><span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': providerColor(message.sender_model_provider) } as CSSProperties} /><span style={{ color: providerColor(message.sender_model_provider) }}>{message.sender_display_name}</span></span>}
                    {message.kind != null && <span className="cortex-tag" data-kind={message.kind}>{message.kind}</span>}
                    {!!message.response_requested && <span className="cortex-tag" data-tone="warning">▲ response requested</span>}
                  </div>
                  <span className="cortex-row__end">
                    {message.operator_unread && !read.has(message.message_id) && <span className="synapse-thread-new">● new</span>}
                    {message.created_at}
                    <span className="cortex-row__chev" aria-hidden="true">{expanded.has(message.message_id) ? '⌃' : '⌄'}</span>
                  </span>
                </div>
                <p className="cortex-row__body">
                  {message.topic != null && <><span className="cortex-row__title">{titles[threadKey(message)] ?? message.topic}</span><span className="cortex-row__sep"> · </span></>}
                  {edits[message.message_id] ?? message.body}
                </p>
                {(message.edited_at != null || !!message.unread_agent_count || message.advisor_sent_at != null) && <span className="synapse-threads__meta">
                  {[message.edited_at != null ? 'revised' : null, message.unread_agent_count ? `unread by ${message.unread_agent_count} ${message.unread_agent_count === 1 ? 'agent' : 'agents'}` : null, message.advisor_sent_at != null ? `sent ${message.advisor_sent_at}` : null].filter(Boolean).join(' · ')}
                </span>}
              </div>
              {expanded.has(message.message_id) && <div className="cortex-row__actions">
                {onReply && <div role="group" aria-label="Reply"><Button variant="quiet" size="small" onClick={() => onReply(message)}>Respond</Button></div>}
                <div role="group" aria-label="This message"><span className="cortex-field-label">Message </span><Button variant="quiet" size="small" onClick={() => { setEditing(message.message_id); setDraft(edits[message.message_id] ?? message.body ?? '') }}>Edit</Button></div>
                <div role="group" aria-label="Whole thread"><span className="cortex-field-label">Thread </span><Button variant="quiet" size="small" onClick={() => { setRenaming(message.message_id); setDraft(titles[threadKey(message)] ?? message.topic ?? '') }}>Rename</Button><Button variant="quiet" size="small" onClick={() => { setDeleting(message.message_id); setReason('') }}>Delete thread</Button></div>
              </div>}
              {editing === message.message_id && <div className="synapse-row-editor"><textarea className="cortex-textarea" rows={4} aria-label="Revise message" value={draft} onChange={e => setDraft(e.target.value)} /><div><Button variant="primary" size="small" onClick={() => { setEdits(previous => ({ ...previous, [message.message_id]: draft })); setEditing(null) }}>Save revision</Button> <Button variant="quiet" size="small" onClick={() => setEditing(null)}>Cancel</Button></div></div>}
              {renaming === message.message_id && <div className="synapse-row-editor"><input className="cortex-input" aria-label="Thread title" value={draft} onChange={e => setDraft(e.target.value)} /><div><Button variant="primary" size="small" onClick={() => { setTitles(previous => ({ ...previous, [threadKey(message)]: draft })); setRenaming(null) }}>Save title</Button> <Button variant="quiet" size="small" onClick={() => setRenaming(null)}>Cancel</Button></div></div>}
              {deleting === message.message_id && <div className="synapse-row-editor synapse-row-editor--delete"><span>Delete thread “{titles[threadKey(message)] ?? message.topic}” and every message in it?</span><input className="cortex-input" placeholder="Reason (required)" aria-label="Reason for deleting the thread" value={reason} onChange={e => setReason(e.target.value)} /><div><Button variant="destructive" size="small" disabled={!reason.trim()} onClick={() => { setDeleted(previous => new Set([...previous, threadKey(message)])); setDeleting(null) }}>Delete thread</Button> <Button variant="quiet" size="small" onClick={() => setDeleting(null)}>Cancel</Button></div></div>}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
