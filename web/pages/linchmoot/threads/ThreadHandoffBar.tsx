import { useEffect, useMemo, useRef, useState } from 'react'
import { Copy, ListChecks } from 'lucide-react'
import { ActionMenu } from '@/core/components/ActionMenu'
import { MessageDialog } from '@/core/components/MessageDialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Button } from '@/core/components/Button'
import { Textarea } from '@/core/components/FormControls'
import { copyText } from '@/core/runtime/copyText'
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


/** The hand-off bar. Its bucket counts are the supplied copy projection's own, shown as supplied until a showcase action moves a bucket, and the bucket lists are the projection's ids. The rows in `messages` are the loaded page in the order it was served; they supply only the text of the ids a copy action names. */
export function ThreadHandoffBar({ messages, staged, sent, unsent, unread, counts, clearStaged, onCopied, onRead, onResetSent }: Props) {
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
  async function copy(batch: readonly ThreadMessage[]) {
    if (!batch.length) return
    const text = 'Source: LinchMoot shared thread\n\n' + batch.map(m => `#${m.message_id} [${m.created_at ?? ''}] ${m.sender_id ?? ''} ${m.kind ?? ''}${m.topic ? ` [${m.topic}]` : ''}\nProject: ${m.project_name ?? ''} (${m.project_path})\n${m.body ?? ''}`).join('\n\n')
    const signal = lifecycle.current?.signal
    if (!signal || signal.aborted) return
    const copied = await copyText(text)
    if (signal.aborted) return
    if (copied) {
      onCopied(batch.map(m => m.message_id))
      setNote(`Copied ${batch.length} ${batch.length === 1 ? 'message' : 'messages'}`)
    } else {
      setExportText(text)
      setNote('Clipboard unavailable. Copy the text manually.')
    }
  }
  return <>
    <div className="cortex-handoff__actions" role="group" aria-label="Thread actions">
      <ActionMenu label="Copy" icon={<Copy size={14} aria-hidden />} actions={[
        { id: 'unsent', label: 'Unsent', detail: counts.unsent?.toString(), disabled: !unsent.size, onSelect: () => void copy(rowsOf(unsent)) },
        { id: 'selected', label: 'Selected', detail: staged.size.toString(), disabled: !staged.size, onSelect: () => void copy(rowsOf(staged)) },
        { id: 'recent', label: 'Recent messages', disabled: !messages.length,
          actions: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50].map(count => ({
            id: String(count), label: `Last ${count}`,
            onSelect: () => void copy(messages.slice(0, count)),
          })) },
      ]} />
      <ActionMenu label="Manage" icon={<ListChecks size={14} aria-hidden />} actions={[
        { id: 'read', label: 'Mark shown read', detail: counts.unread ?? undefined, disabled: !unread.size,
          onSelect: () => { onRead([...unread]); setNote('Marked read in this view') } },
        { id: 'clear', label: 'Clear selection', detail: staged.size.toString(), disabled: !staged.size,
          onSelect: () => { clearStaged(); setNote('Selection cleared') } },
        { id: 'reset', label: 'Reset sent status', detail: counts.sent?.toString(), disabled: !sent.size,
          onSelect: () => setResetArmed(true) },
      ]} />
      {note && <RecessedWell tone="quiet" role="status">{note}</RecessedWell>}
    </div>
    {resetArmed && <MessageDialog open title="Reset sent status?" onClose={() => setResetArmed(false)}>
      <RecessedWell tone="warning">Makes the shown sent messages available to copy again.</RecessedWell>
      <div className="cortex-respond__actions">
        <Button variant="quiet" size="small" onClick={() => setResetArmed(false)}>Cancel</Button>
        <Button variant="consequential" size="small" onClick={() => {
          onResetSent([...sent]); setResetArmed(false); setNote('Sent status reset in this view')
        }}>Reset sent status</Button>
      </div>
    </MessageDialog>}
    {exportText && <MessageDialog open title="Copy messages" onClose={() => setExportText('')}>
      <Textarea readOnly value={exportText} aria-label="Copy text" rows={8} />
      <div className="cortex-respond__actions"><Button onClick={() => setExportText('')}>Done</Button></div>
    </MessageDialog>}
  </>
}
