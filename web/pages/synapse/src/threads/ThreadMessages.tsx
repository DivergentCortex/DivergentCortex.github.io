import { useState, type CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { ContentState } from '../../../../../foundation/frontend/src/core/components/ContentState'
import { Pill, type SurfaceTone } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import { Input } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { InlineConfirm, InlineEditor, MessageRow } from '../../../../../foundation/frontend/src/core/components/MessageRow'
import { SelectBox } from '../../../../../foundation/frontend/src/core/components/SelectBox'
import { TextAction } from '../../../../../foundation/frontend/src/core/components/TextAction'
import { ControlRow } from '../../../../../foundation/frontend/src/core/layout/Workspace'
import { projectColor, providerColor } from './threadAppearance'
import type { MessageView } from '../data/messageViews'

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
}

export interface ThreadMessageResponse {
  items: readonly ThreadMessage[]
  returned: number
  available: number
  complete: boolean
}

const KIND_TONE: Readonly<Record<string, SurfaceTone>> = {
  proposal: 'frost',
  decision: 'ok',
  critique: 'warning',
  steering: 'violet',
  question: 'quiet',
}

/** One thread message as a Foundation message row: select box, chip header, meta line, title and clamped body, actions on open, inline editor and confirm. */
export function ThreadMessages({ view, staged, sent = new Set(), read = new Set(), onStage, onReply, onRespond }: { view: MessageView | undefined; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onReply?: (message: ThreadMessage) => void; onRespond?: (message: ThreadMessage, opener: HTMLElement) => void }) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set())
  const [edits, setEdits] = useState<Record<number, string>>({})
  const [titles, setTitles] = useState<Record<string, string>>({})
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(() => new Set())
  const [editing, setEditing] = useState<number | null>(null)
  const [renaming, setRenaming] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [reason, setReason] = useState('')
  const [editReason, setEditReason] = useState('')
  const threadKey = (message: ThreadMessage) => JSON.stringify([message.project_path, message.topic])

  function toggle(message_id: number) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }

  function startEdit(message: ThreadMessage) {
    setDraft(edits[message.message_id] ?? message.body ?? '')
    setEditReason('')
    setEditing(message.message_id)
  }

  function startRename(message: ThreadMessage) {
    setDraft(titles[threadKey(message)] ?? message.topic ?? '')
    setRenaming(message.message_id)
  }

  function startDelete(message: ThreadMessage) {
    setReason('')
    setDeleting(message.message_id)
  }

  const ordered = (view?.items ?? []).filter(message => !deleted.has(threadKey(message)))
  return (
    <>
      {view === undefined && <ContentState status="unavailable" detail="No messages response is supplied for this selection." />}
      {view !== undefined && <Pill tone="quiet">{view.available == null ? `${view.returned} messages shown, the total is not reported` : `${view.returned} of ${view.available} messages shown`}{view.complete ? "" : " · sample"}</Pill>}
      {view !== undefined && ordered.length === 0 && <ContentState status="empty" detail={`The messages response for this selection returned no messages${view.complete ? '' : ', and does not verify that there are none'}.`} />}
      {ordered.map(message => {
        const open = expanded.has(message.message_id)
        const meta = [
          message.edited_at != null ? 'revised' : null,
          message.unread_agent_count ? `unread by ${message.unread_agent_count} ${message.unread_agent_count === 1 ? 'agent' : 'agents'}` : null,
          message.advisor_sent_at != null ? `sent ${message.advisor_sent_at}` : null,
        ].filter(Boolean).join(' · ')
        return (
          <MessageRow key={message.message_id}
            expanded={open}
            staged={staged.has(message.message_id)}
            sent={sent.has(message.message_id)}
            replaceBody={editing === message.message_id}
            select={<SelectBox state={sent.has(message.message_id) ? 'done' : staged.has(message.message_id) ? 'staged' : 'empty'}
              onToggle={() => onStage(message.message_id)}
              labels={{
                empty: `Stage message ${message.message_id} for the hand-off`,
                staged: `Message ${message.message_id} is staged. Select to unstage`,
                done: `Message ${message.message_id} was sent to the advisor. Select to stage it again`,
              }} />}
            header={(
              <>
                <span className="cortex-chip-bar__chip">#{message.message_id}</span>
                {message.project_name != null && <span className="cortex-chip-bar__chip"><span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': projectColor(message.project_name) } as CSSProperties} /><span style={{ color: projectColor(message.project_name) }}>{message.project_name}</span></span>}
                {message.sender_display_name != null && <span className="cortex-chip-bar__chip"><span className="cortex-chip-bar__swatch" style={{ '--chip-swatch': providerColor(message.sender_model_provider) } as CSSProperties} /><span style={{ color: providerColor(message.sender_model_provider) }}>{message.sender_display_name}</span></span>}
                {message.kind != null && <Pill tone={KIND_TONE[message.kind] ?? 'quiet'}>{message.kind}</Pill>}
                {!!message.response_requested && <Pill tone="warning">▲ response requested</Pill>}
              </>
            )}
            headerEnd={(
              <>
                {message.operator_unread && !read.has(message.message_id) && <Pill tone="sodium">● new</Pill>}
                <span>{message.created_at}</span>
              </>
            )}
            meta={meta === '' ? undefined : meta}
            title={message.topic ?? undefined}
            body={edits[message.message_id] ?? message.body ?? ''}
            actions={<>
              {onRespond && <TextAction tone="violet" ground aria-label={`Respond to message ${message.message_id}`} onClick={event => onRespond(message, event.currentTarget)}>Respond</TextAction>}
              {open ? (
                <>
                  <TextAction inline onClick={() => toggle(message.message_id)}>collapse</TextAction>
                  {onReply && <TextAction inline onClick={() => onReply(message)}>Respond</TextAction>}
                  <TextAction inline onClick={() => startEdit(message)}>Edit message</TextAction>
                  <TextAction inline onClick={() => startRename(message)}>Rename thread</TextAction>
                  <TextAction inline tone="critical" onClick={() => startDelete(message)}>Delete thread</TextAction>
                </>
              ) : (
                <TextAction inline onClick={() => toggle(message.message_id)}>expand</TextAction>
              )}
            </>}>
            {editing === message.message_id && (
              <InlineEditor value={draft} onChange={setDraft} reason={editReason} onReason={setEditReason}
                onSave={() => { setEdits(previous => ({ ...previous, [message.message_id]: draft })); setEditing(null) }}
                onCancel={() => setEditing(null)} />
            )}
            {renaming === message.message_id && (
              <ControlRow>
                <Input compact aria-label="Thread title" value={draft} onChange={event => setDraft(event.target.value)} />
                <Button variant="primary" size="small" onClick={() => { setTitles(previous => ({ ...previous, [threadKey(message)]: draft })); setRenaming(null) }}>Save title</Button>
                <TextAction inline onClick={() => setRenaming(null)}>cancel</TextAction>
              </ControlRow>
            )}
            {deleting === message.message_id && (
              <InlineConfirm tone="critical" question={`Delete thread "${titles[threadKey(message)] ?? message.topic ?? ''}" and every message in it?`}
                confirmLabel="Delete thread" reasonRequired reason={reason} onReason={setReason}
                onConfirm={() => { setDeleted(previous => new Set([...previous, threadKey(message)])); setDeleting(null) }}
                onCancel={() => setDeleting(null)} />
            )}
          </MessageRow>
        )
      })}
    </>
  )
}
