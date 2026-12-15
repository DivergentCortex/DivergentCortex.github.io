import { useContext, useLayoutEffect, useRef, type ComponentProps, type RefObject } from 'react'
import { Button } from './Button'
import { Textarea } from './FormControls'
import { AttachmentControlsContext } from './attachmentControls'
import './MessageEditor.css'

const transforms = [
  { label: 'UPPERCASE', apply: (text: string) => text.toLocaleUpperCase() },
  { label: 'lowercase', apply: (text: string) => text.toLocaleLowerCase() },
  { label: 'Sentence case', apply: (text: string) =>
    text.toLocaleLowerCase().replace(/(^|[.!?]\s+|\n[ \t]*)(\p{L})/gu,
      (_, boundary: string, letter: string) => boundary + letter.toLocaleUpperCase()) },
  { label: 'Clean spacing', apply: (text: string) =>
    text.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '') },
] as const

interface MessageEditorProps extends Omit<ComponentProps<'textarea'>, 'ref' | 'value' | 'onChange'> {
  value: string
  onValueChange: (value: string) => void
  inputRef?: RefObject<HTMLTextAreaElement | null>
}

export function MessageEditor({ value, onValueChange, inputRef, ...props }: MessageEditorProps) {
  const fallbackRef = useRef<HTMLTextAreaElement>(null)
  const fieldRef = inputRef ?? fallbackRef
  const selection = useRef<[number, number] | null>(null)

  useLayoutEffect(() => {
    if (!selection.current || !fieldRef.current) return
    fieldRef.current.setSelectionRange(...selection.current)
    selection.current = null
  }, [fieldRef, value])

  function apply(transform: (text: string) => string) {
    const field = fieldRef.current
    if (!field) return
    const start = field.selectionStart
    const end = field.selectionEnd
    const selected = start !== end
    const updated = transform(selected ? value.slice(start, end) : value)
    const next = selected ? value.slice(0, start) + updated + value.slice(end) : updated
    field.focus({ preventScroll: true })
    if (next === value) return
    selection.current = selected ? [start, start + updated.length] : [Math.min(start, next.length), Math.min(start, next.length)]
    onValueChange(next)
  }

  const attachControls = useContext(AttachmentControlsContext)

  return <div className="cortex-message-editor">
    <Textarea {...props} ref={fieldRef} className="cortex-message-editor__field" value={value} onChange={event => onValueChange(event.target.value)} />
    <div className="cortex-message-editor__bar">
      <div className="cortex-action-toolbar" role="group" aria-label="Message text controls">
        {transforms.map(({ label, apply: transform }) => <Button key={label} variant="quiet" size="small" type="button"
          disabled={props.readOnly || props.disabled || !value} onMouseDown={event => event.preventDefault()}
          onClick={() => apply(transform)}>{label}</Button>)}
      </div>
      {attachControls}
    </div>
  </div>
}
