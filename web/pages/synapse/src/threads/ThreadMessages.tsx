import { useState, type CSSProperties } from 'react'
import { projectColor, providerColor } from './threadAppearance'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'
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
}

export interface ThreadMessageResponse {
  items: readonly ThreadMessage[]
  returned: number
  available: number
  complete: boolean
}

/** Thread rows use the same Foundation row treatment as the existing design. */
export function ThreadMessages({ response, project_path = null, filter = 'all', order = 'newest', staged, onStage }: { response: ThreadMessageResponse; project_path?: string | null; filter?: ThreadFilter; order?: ThreadOrder; staged: ReadonlySet<number>; onStage: (message_id: number) => void }) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set())

  function toggle(message_id: number) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }

  const visible = response.items.filter(message => (project_path === null || message.project_path === project_path) &&
    (filter === 'all' || (filter === 'mine' && message.sender_id === 'operator') ||
      (filter === 'response' && !!message.response_requested) ||
      (filter === 'decisions' && ['decision', 'proposal', 'steering'].includes(message.kind ?? ''))))
  const ordered = order === 'newest' ? visible : [...visible].reverse()
  return (
    <section aria-label="Thread messages">
      {!response.complete && <p>{response.returned} of {response.available} messages shown</p>}
      {ordered.length === 0 && <p>No messages in the captured page match this selection.</p>}
      <div className="cortex-row-list">
        {ordered.map(message => (
          <article className="cortex-row" data-selected={staged.has(message.message_id)} data-open={expanded.has(message.message_id)}
            style={{ '--row-hue': projectColor(message.project_name) } as CSSProperties} key={message.message_id}>
            <button type="button" className="cortex-select-box cortex-row__box" data-state={message.advisor_sent_at ? 'done' : staged.has(message.message_id) ? 'staged' : 'empty'}
              aria-pressed={staged.has(message.message_id)} disabled={message.advisor_sent_at != null} aria-label={'Stage message ' + message.message_id} onClick={() => onStage(message.message_id)} />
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
                    {message.project_name != null && <span className="cortex-chip-bar__chip" style={{ color: projectColor(message.project_name) }}>{message.project_name}</span>}
                    {message.sender_display_name != null && <span className="cortex-chip-bar__chip" style={{ color: providerColor(message.sender_model_provider) }}>{message.sender_display_name}</span>}
                    {message.kind != null && <span className="cortex-tag">{message.kind}</span>}
                    {!!message.response_requested && <span className="cortex-tag" data-tone="warning">Response requested</span>}
                  </div>
                  <span className="cortex-row__end">
                    {message.operator_unread && <span className="synapse-thread-new">● new</span>}
                    {message.created_at}
                    <span className="cortex-row__chev" aria-hidden="true">{expanded.has(message.message_id) ? '⌃' : '⌄'}</span>
                  </span>
                </div>
                <p className="cortex-row__body">
                  {message.topic != null && <><span className="cortex-row__title">{message.topic}</span><span className="cortex-row__sep"> · </span></>}
                  {message.body}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
