import type { CSSProperties, ReactNode } from 'react'
import { Button } from './Button'
import { Input, Textarea } from './FormControls'
import './MessageRow.css'

interface MessageRowProps {
  /** Normally a SelectBox. */
  select?: ReactNode
  /** Left items of the first line. The line wraps; its items are never cut short. */
  header: ReactNode
  /** Buttons on the first line, after the header items (Respond, expand). */
  headerActions?: ReactNode
  /** Right-aligned group of the first line (new marker, time). Drops to its own line when the row is narrow. */
  headerEnd?: ReactNode
  /** Second line. Only children marked `data-truncate` may ellipsize. */
  meta?: ReactNode
  /** A title between the header and message body. */
  title?: ReactNode
  /** Left out when the title already says it all. */
  body?: string
  clampLines?: number
  expanded: boolean
  /**
   * What a closed row shows. `clamp` (default): title and the body cut to `clampLines`. `title`: one line, the title cut
   * to a single line, or the body's first line when there is no title, so a list holds many rows; opening shows all.
   */
  collapsed?: 'clamp' | 'title'
  /** attention: sodium ground and stripe. warning: amber stripe. */
  tone?: 'plain' | 'attention' | 'warning'
  /** Read and handled: the row steps back. It steps back further when also `sent`. */
  receded?: boolean
  sent?: boolean
  /** Ticked for the next batch action. */
  staged?: boolean
  /** A row of Foundation Buttons under the body. The row wraps between buttons, never inside one. */
  actions?: ReactNode
  /** Slot for an InlineEditor or InlineConfirm. */
  children?: ReactNode
  /** The slot stands in for the body, as an editor does. */
  replaceBody?: boolean
}

export function MessageRow({ select, header, headerActions, headerEnd, meta, title, body, clampLines = 2, expanded, collapsed = 'clamp', tone = 'plain',
  receded = false, sent = false, staged = false, actions, children, replaceBody = false }: MessageRowProps) {
  const folded = !expanded && collapsed === 'title'
  const hasTitle = title !== undefined && title !== null && title !== ''
  const showBody = !replaceBody && body !== undefined && body !== '' && !(folded && hasTitle)
  return (
    <article className="cortex-message" data-tone={tone} data-staged={staged || undefined}
      data-receded={receded ? (sent ? 'sent' : 'read') : undefined} data-folded={folded || undefined}>
      <div className="cortex-message__select">{select}</div>
      <div className="cortex-message__main">
        <div className="cortex-message__header">
          {header}
          {headerActions && <span className="cortex-message__header-actions">{headerActions}</span>}
          {headerEnd && <span className="cortex-message__header-end">{headerEnd}</span>}
        </div>
        {meta && !folded && <div className="cortex-message__meta">{meta}</div>}
        {hasTitle && <div className="cortex-message__title" data-clamped={folded || undefined}>{title}</div>}
        {showBody && (
          <p className="cortex-message__body" data-clamped={!expanded || undefined}
            style={{ '--message-clamp': folded ? 1 : clampLines } as CSSProperties}>{body}</p>
        )}
        {children}
        {actions && <div className="cortex-message__actions">{actions}</div>}
      </div>
    </article>
  )
}

interface InlineEditorProps {
  value: string
  onChange: (value: string) => void
  reason: string
  onReason: (value: string) => void
  onSave: () => void
  onCancel: () => void
  saveLabel?: string
  /** Accessible name of the text box. */
  label?: string
}

export function InlineEditor({ value, onChange, reason, onReason, onSave, onCancel, saveLabel = 'Save revision', label = 'Revise message' }: InlineEditorProps) {
  return (
    <div className="cortex-inline-form">
      <Textarea compact rows={4} aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />
      <div className="cortex-inline-form__row">
        <Input compact aria-label="Reason for revision" placeholder="Reason (optional)" value={reason} onChange={(event) => onReason(event.target.value)} />
        <Button size="small" disabled={value.trim() === ''} onClick={onSave}>{saveLabel}</Button>
        <Button variant="quiet" size="small" onClick={onCancel}>cancel</Button>
      </div>
    </div>
  )
}

interface InlineConfirmProps {
  question: string
  reason: string
  onReason: (value: string) => void
  /** Confirm stays disabled until a reason is typed. */
  reasonRequired: boolean
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  tone: 'critical' | 'warning'
}

export function InlineConfirm({ question, reason, onReason, reasonRequired, confirmLabel, onConfirm, onCancel, tone }: InlineConfirmProps) {
  return (
    <div className="cortex-inline-form__row" role="group" aria-label={question} data-tone={tone}>
      <span className="cortex-inline-form__question">{question}</span>
      <Input compact aria-label="Reason" aria-required={reasonRequired} placeholder={reasonRequired ? 'Reason (required)' : 'Reason (optional)'}
        value={reason} onChange={(event) => onReason(event.target.value)} />
      <Button size="small" variant={tone === 'critical' ? 'destructive' : 'consequential'}
        disabled={reasonRequired && reason.trim() === ''} onClick={onConfirm}>{confirmLabel}</Button>
      <Button variant="quiet" size="small" onClick={onCancel}>cancel</Button>
    </div>
  )
}
