import type { CSSProperties, ReactNode } from 'react'
import { Button } from './Button'
import { ColumnHeading } from './ColumnHeading'
import { Input } from './FormControls'
import { MessageEditor } from './MessageEditor'
import { Well } from './Surface'
import { TextAction } from './TextAction'
import './MessageRow.css'

interface MessageRowProps {
  /** Opt-in conversation alignment for the remote or local participant. */
  conversationRole?: 'remote' | 'local'
  /** Normally a SelectBox. */
  select?: ReactNode
  /** Left items of the first line. The line wraps; its items are never cut short. */
  header: ReactNode
  /** A one-line topic or excerpt shown in the header while folded. */
  headerPreview?: string
  /** Use fixed metadata tracks across a thread feed. */
  metadataColumns?: boolean
  /** Actions beside the time and status (Respond, Expand). */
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
   * to a single line, or the body's first line when there is no title. `header` moves the preview into the header.
   * Opening shows the full message.
   */
  collapsed?: 'clamp' | 'title' | 'header'
  /** attention: sodium ground and stripe. warning: amber stripe. */
  tone?: 'plain' | 'attention' | 'warning'
  /** Read and handled: the row steps back. It steps back further when also `sent`. */
  receded?: boolean
  sent?: boolean
  /** Ticked for the next batch action. */
  staged?: boolean
  /** A row of text buttons. The row wraps between buttons, never inside one. */
  actions?: ReactNode
  /** Slot for an InlineEditor or InlineConfirm. */
  children?: ReactNode
  /** The slot stands in for the body, as an editor does. */
  replaceBody?: boolean
}

export function MessageRow({ conversationRole, select, header, headerPreview, metadataColumns, headerActions, headerEnd, meta, title, body, clampLines = 2, expanded, collapsed = 'clamp', tone = 'plain',
  receded = false, sent = false, staged = false, actions, children, replaceBody = false }: MessageRowProps) {
  const folded = !expanded && collapsed === 'title'
  const previewColumn = collapsed === 'header'
  const previewOnly = previewColumn && !expanded
  const hasTitle = title !== undefined && title !== null && title !== ''
  const showBody = !replaceBody && body !== undefined && body !== '' && !(folded && hasTitle)
  const content = <>
    {hasTitle && <div className="cortex-message__title" data-clamped={folded || undefined}>{title}</div>}
    {showBody && (
      <p className="cortex-message__body" data-clamped={!expanded || undefined}
        style={{ '--message-clamp': folded ? 1 : clampLines } as CSSProperties}>{body}</p>
    )}
  </>
  return (
    <article className="cortex-message" data-conversation-role={conversationRole} data-columns={metadataColumns || undefined} data-tone={tone} data-staged={staged || undefined}
      data-receded={receded ? (sent ? 'sent' : 'read') : undefined} data-folded={folded || undefined} data-expanded={expanded || undefined}>
      <div className="cortex-message__select">{select}</div>
      <div className="cortex-message__main">
        <div className="cortex-message__header" data-columns={metadataColumns || undefined} data-preview={previewColumn || undefined}>
          <div className="cortex-message__identity">
            {header}
            {previewColumn && <span className="cortex-message__preview" title={previewOnly ? headerPreview : undefined}>{previewOnly && headerPreview}</span>}
          </div>
          {(headerEnd || headerActions) && <div className="cortex-message__header-end">
            {headerEnd}
            {headerActions && <div className="cortex-message__header-actions">{headerActions}</div>}
          </div>}
        </div>
        {meta && !folded && !previewOnly && <div className="cortex-message__meta">{meta}</div>}
        {!previewOnly && (metadataColumns && (hasTitle || showBody) ? <Well className="cortex-message__content">{content}</Well> : content)}
        {children}
        {actions && <div className="cortex-message__actions">{actions}</div>}
      </div>
    </article>
  )
}

export function MessageColumnHeader({ identity, preview, time, actions }: { identity: readonly string[]; preview?: string; time: string; actions: string }) {
  return <div className="cortex-message cortex-message--column-header" data-columns aria-hidden="true">
    <div className="cortex-message__main">
      <div className="cortex-message__header" data-columns data-preview={Boolean(preview) || undefined}>
        <div className="cortex-message__identity">
          {identity.map(label => <span className="cortex-message__field" key={label}><ColumnHeading>{label}</ColumnHeading></span>)}
          {preview && <span className="cortex-message__field" data-preview><ColumnHeading>{preview}</ColumnHeading></span>}
        </div>
        <div className="cortex-message__header-end">
          <span className="cortex-message__flag" />
          <span className="cortex-message__time"><ColumnHeading>{time}</ColumnHeading></span>
          <span className="cortex-message__header-actions"><ColumnHeading>{actions}</ColumnHeading></span>
        </div>
      </div>
    </div>
  </div>
}

interface InlineEditorProps {
  value: string
  onChange: (value: string) => void
  reason: string
  onReason: (value: string) => void
  onSave: () => void
  onCancel: () => void
  saveLabel?: string
  disabled?: boolean
  saveDisabled?: boolean
  /** Accessible name of the text box. */
  label?: string
}

export function InlineEditor({ value, onChange, reason, onReason, onSave, onCancel, disabled, saveDisabled, saveLabel = 'Save revision', label = 'Revise message' }: InlineEditorProps) {
  return (
    <div className="cortex-inline-form">
      <MessageEditor rows={4} aria-label={label} value={value} onValueChange={onChange} disabled={disabled} />
      <div className="cortex-inline-form__row">
        <Input compact aria-label="Reason for revision" placeholder="Reason (optional)" value={reason} onChange={(event) => onReason(event.target.value)} disabled={disabled} />
        <Button size="small" disabled={disabled || saveDisabled || value.trim() === ''} onClick={onSave}>{saveLabel}</Button>
        <Button variant="quiet" size="small" onClick={onCancel} disabled={disabled}>Cancel</Button>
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
      <TextAction inline onClick={onCancel}>cancel</TextAction>
    </div>
  )
}
