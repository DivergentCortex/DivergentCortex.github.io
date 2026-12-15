import { useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import { RecessedWell } from './RecessedWell'
import { Thumbnails } from './Thumbnails'
import { AttachmentControlsContext } from './attachmentControls'
import { type Attachments } from '../runtime/useAttachments'
import './AttachmentField.css'

interface AttachmentFieldProps {
  attachments: Attachments
  disabled?: boolean
  /** The message editor; pasting into it and dropping on the field stage screenshots. */
  children: ReactNode
}

/** Wraps a message editor with a screenshot picker, paste and drop targets, removable previews and the refusal for a rejected file. */
export function AttachmentField({ attachments, disabled = false, children }: AttachmentFieldProps) {
  const picker = useRef<HTMLInputElement>(null)
  const noteId = useId()
  const { items, acceptedTypes, refusal, dragging, add, remove, onPaste, onDragOver, onDragLeave, onDrop } = attachments
  const controls = <>
    <Button variant="secondary" size="small" disabled={disabled} aria-describedby={noteId} onClick={() => picker.current?.click()}>Attach screenshot</Button>
    <input ref={picker} type="file" hidden multiple accept={acceptedTypes} aria-label="Screenshot files"
      onChange={event => { add([...(event.currentTarget.files ?? [])]); event.currentTarget.value = '' }} />
    <span id={noteId} className="cortex-attachments__note">or paste or drop an image</span>
  </>
  return <div className="cortex-attachments" data-dragging={dragging || undefined}
    onPaste={disabled ? undefined : onPaste} onDragOver={disabled ? undefined : onDragOver}
    onDragLeave={onDragLeave} onDrop={disabled ? undefined : onDrop}>
    <AttachmentControlsContext.Provider value={controls}>{children}</AttachmentControlsContext.Provider>
    <Thumbnails label="Screenshots to send" onRemove={disabled ? undefined : id => remove(Number(id))}
      items={items.map(item => ({ id: String(item.id), src: item.url, label: item.file.name || `Screenshot ${item.id}` }))} />
    {refusal && <RecessedWell tone="critical" role="alert">{refusal}</RecessedWell>}
  </div>
}
