import { useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import type { ThreadMessage } from './ThreadMessages'

interface Props {
  messages: readonly ThreadMessage[]
  staged: ReadonlySet<number>
  sent: ReadonlySet<number>
  read: ReadonlySet<number>
  clearStaged: () => void
  onCopied: (ids: number[]) => void
  onRead: (ids: number[]) => void
  onResetSent: (ids: number[]) => void
}

export function ThreadHandoffBar({ messages, staged, sent, read, clearStaged, onCopied, onRead, onResetSent }: Props) {
  const [lastN, setLastN] = useState(10)
  const [resetArmed, setResetArmed] = useState(false)
  const [exportText, setExportText] = useState('')
  const [note, setNote] = useState('')
  const unsent = messages.filter(m => !sent.has(m.message_id))
  const selected = messages.filter(m => staged.has(m.message_id))
  const unread = messages.filter(m => m.sender_id !== 'operator' && m.operator_unread && !read.has(m.message_id))
  const sentMessages = messages.filter(m => sent.has(m.message_id))
  async function copy(batch: readonly ThreadMessage[], label: string) {
    if (!batch.length) return
    const paths = [...new Set(batch.map(m => m.project_path))]
    const text = paths.map(path => {
      const group = batch.filter(m => m.project_path === path).slice().sort((a, b) => a.message_id - b.message_id)
      return `Source: Synapse shared thread\nProject: ${group[0].project_name ?? path} (${path})\nMessages: ${group.length}, #${group[0].message_id} to #${group[group.length - 1].message_id}\n\n` + group.map(m => `#${m.message_id} [${m.created_at ?? ''}] ${m.sender_id ?? ''} ${m.kind ?? ''}${m.topic ? ` [${m.topic}]` : ''}\n${m.body ?? ''}`).join('\n\n')
    }).join('\n\n')
    setExportText(text)
    try {
      await navigator.clipboard.writeText(text)
      onCopied(batch.map(m => m.message_id))
      setNote(`${label}: ${batch.length} messages copied and marked sent. Read state unchanged.`)
    } catch {
      setNote('Clipboard unavailable. Select and copy the text below; sent state has not changed.')
    }
  }
  return <>
    <div className="synapse-handoff" aria-label="Hand-off to advisor">
      <div className="synapse-handoff__actions">
        <Button variant="quiet" size="small" disabled={!unsent.length} onClick={() => void copy(unsent, 'Copy unsent')}>Copy unsent · {unsent.length}</Button>
        <Button variant="quiet" size="small" disabled={!selected.length} onClick={() => void copy(selected, 'Copy selected')}>Copy selected · {selected.length}</Button>
        <span role="group" aria-label="Copy the latest messages" className="synapse-handoff__actions">
          <Button variant="quiet" size="small" disabled={lastN <= 5} aria-label="Five fewer" onClick={() => setLastN(n => n - 5)}>−</Button>
          <Button variant="secondary" size="small" disabled={!messages.length} onClick={() => void copy([...messages].sort((a, b) => b.message_id - a.message_id).slice(0, lastN), `Last ${lastN}`)}>Copy last {lastN}</Button>
          <Button variant="quiet" size="small" disabled={lastN >= 50} aria-label="Five more" onClick={() => setLastN(n => n + 5)}>+</Button>
        </span>
        <span className="synapse-handoff__spacer" />
        <Button variant="quiet" size="small" disabled={!unread.length} onClick={() => onRead(unread.map(m => m.message_id))}>mark read · {unread.length}</Button>
        <Button variant="quiet" size="small" disabled={!staged.size} onClick={clearStaged}>clear staged · {staged.size}</Button>
        <Button variant="quiet" size="small" disabled={!sentMessages.length} onClick={() => { if (resetArmed) { onResetSent(sentMessages.map(m => m.message_id)); setResetArmed(false) } else setResetArmed(true) }}>{resetArmed ? 'confirm reset?' : `reset sent · ${sentMessages.length}`}</Button>
      </div>
      <div className="synapse-handoff__legend"><span><span className="synapse-handoff__swatch" data-state="unsent" />unsent</span><span><span className="synapse-handoff__swatch" data-state="staged" />staged</span><span><span className="synapse-handoff__swatch" data-state="sent" />sent to advisor</span><span className="synapse-thread-new">● new to you</span><span className="synapse-handoff__spacer" /><span className="synapse-handoff__note" role="status">{note}</span></div>
    </div>
    {exportText && <div className="synapse-export"><div><span>{note}</span><Button variant="quiet" size="small" onClick={() => setExportText('')}>Close</Button></div><span className="cortex-composer" data-compact="true"><textarea className="cortex-textarea" readOnly value={exportText} aria-label="Copy text" /></span></div>}
  </>
}
