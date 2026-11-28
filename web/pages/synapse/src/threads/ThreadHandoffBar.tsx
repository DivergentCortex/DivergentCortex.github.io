import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { Pill } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import { Well } from '../../../../../foundation/frontend/src/core/components/Surface'
import { copyText } from '../../../../../foundation/frontend/src/core/runtime/copyText'
import type { ThreadMessage } from './ThreadMessages'
import type { HandoffCounts } from './useThreadSelection'

interface Props {
  messages: readonly ThreadMessage[]
  staged: ReadonlySet<number>
  sent: ReadonlySet<number>
  unsent: ReadonlySet<number>
  unread: ReadonlySet<number>
  counts: HandoffCounts
  clearStaged: () => void
  onCopied: (ids: number[]) => void
  onRead: (ids: number[]) => void
  onResetSent: (ids: number[]) => void
}

const NOT_REPORTED = String.fromCodePoint(0x2014)

const SHOWCASE_NOTE = 'Showcase action: nothing is sent to the server, so the supplied counts are not recounted.'

/** The hand-off bar. Its bucket counts are the supplied copy projection's own, shown as supplied until a showcase action moves a bucket, and the bucket lists are the projection's ids. The rows in `messages` are the loaded page in the order it was served; they supply only the text of the ids a copy action names. */
export function ThreadHandoffBar({ messages, staged, sent, unsent, unread, counts, clearStaged, onCopied, onRead, onResetSent }: Props) {
  const [lastN, setLastN] = useState(10)
  const [resetArmed, setResetArmed] = useState(false)
  const [exportText, setExportText] = useState('')
  const [note, setNote] = useState('')
  const lifecycle = useRef<AbortController | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    lifecycle.current = controller
    return () => { controller.abort(); lifecycle.current = null }
  }, [])
  const rowById = useMemo(() => new Map(messages.map(m => [m.message_id, m] as const)), [messages])
  const rowsOf = (ids: ReadonlySet<number>) => [...ids].flatMap(id => rowById.get(id) ?? [])
  async function copy(batch: readonly ThreadMessage[], label: string) {
    if (!batch.length) return
    const text = 'Source: Synapse shared thread\n\n' + batch.map(m => `#${m.message_id} [${m.created_at ?? ''}] ${m.sender_id ?? ''} ${m.kind ?? ''}${m.topic ? ` [${m.topic}]` : ''}\nProject: ${m.project_name ?? ''} (${m.project_path})\n${m.body ?? ''}`).join('\n\n')
    const signal = lifecycle.current?.signal
    if (!signal || signal.aborted) return
    setExportText(text)
    const copied = await copyText(text)
    if (signal.aborted) return
    if (copied) {
      onCopied(batch.map(m => m.message_id))
      setNote(`${label}: copied and marked sent. Read state unchanged. ${SHOWCASE_NOTE}`)
    } else {
      setNote('Clipboard unavailable. Select and copy the text below; sent state has not changed.')
    }
  }
  return <>
    <Well className="synapse-handoff" style={{ padding: 'var(--cortex-space-sm)' }} aria-label="Hand-off to advisor">
      <div className="synapse-handoff__actions">
        <Button variant="quiet" size="small" disabled={!unsent.size} onClick={() => void copy(rowsOf(unsent), 'Copy unsent')}>Copy unsent · {counts.unsent ?? NOT_REPORTED}</Button>
        <Button variant="quiet" size="small" disabled={!staged.size} onClick={() => void copy(rowsOf(staged), 'Copy selected')}>Copy selected · {staged.size}</Button>
        <span role="group" aria-label="Copy the last messages in served order" className="synapse-handoff__actions">
          <Button variant="quiet" size="small" disabled={lastN <= 5} aria-label="Five fewer" onClick={() => setLastN(n => n - 5)}>−</Button>
          <Button variant="secondary" size="small" disabled={!messages.length} onClick={() => void copy(messages.slice(0, lastN), `Copy last ${lastN}`)}>Copy last {lastN}</Button>
          <Button variant="quiet" size="small" disabled={lastN >= 50} aria-label="Five more" onClick={() => setLastN(n => n + 5)}>+</Button>
        </span>
        <span className="synapse-handoff__spacer" />
        <Button variant="quiet" size="small" disabled={!unread.size} onClick={() => { onRead([...unread]); setNote(`Marked read. ${SHOWCASE_NOTE}`) }}>mark read · {counts.unread ?? NOT_REPORTED}</Button>
        <Button variant="quiet" size="small" disabled={!staged.size} onClick={clearStaged}>clear staged · {staged.size}</Button>
        <Button variant="quiet" size="small" disabled={!sent.size} onClick={() => { if (resetArmed) { onResetSent([...sent]); setResetArmed(false); setNote(`Sent state reset. ${SHOWCASE_NOTE}`) } else setResetArmed(true) }}>{resetArmed ? 'confirm reset?' : `reset sent · ${counts.sent ?? NOT_REPORTED}`}</Button>
      </div>
      <div className="synapse-handoff__legend"><span><span className="synapse-handoff__swatch" data-state="unsent" />unsent</span><span><span className="synapse-handoff__swatch" data-state="staged" />staged</span><span><span className="synapse-handoff__swatch" data-state="sent" />sent to advisor</span><Pill tone="sodium">● new to you</Pill><span className="synapse-handoff__spacer" /><span className="synapse-handoff__note" role="status">{note}</span></div>
    </Well>
    {exportText && <div className="synapse-export"><div><span>{note}</span><Button variant="quiet" size="small" onClick={() => setExportText('')}>Close</Button></div><Textarea inline compact readOnly value={exportText} aria-label="Copy text" /></div>}
  </>
}
