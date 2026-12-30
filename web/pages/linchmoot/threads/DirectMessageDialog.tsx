import { useRef, useState } from 'react'
import { Button } from '@/core/components/Button'
import { AttachmentField } from '@/core/components/AttachmentField'
import { MessageDialog } from '@/core/components/MessageDialog'
import { MessageEditor } from '@/core/components/MessageEditor'
import { RecessedWell } from '@/core/components/RecessedWell'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { useAttachments } from '@/core/runtime/useAttachments'
import { logError } from '@modules/tslogger/browser'
import { OPERATOR_SESSION_PATH, OperatorSession } from '../boards/OperatorSession'

interface DirectMessageDialogProps {
  title: string
  destination: string
  onSend: (body: string, files: readonly File[]) => Promise<{ posted: string; failures?: readonly string[] }>
  onClose: (completed: boolean) => void
}

export function DirectMessageDialog({ title, destination, onSend, onClose }: DirectMessageDialogProps) {
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const [body, setBody] = useState('')
  const attachments = useAttachments()
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<Awaited<ReturnType<typeof onSend>> | null>(null)
  const [error, setError] = useState('')
  const posting = useRef(false)
  const authenticated = !session.isError && session.data?.authenticated === true

  async function send() {
    if (!authenticated || !body.trim() || posting.current || result) return
    posting.current = true
    setPending(true)
    setError('')
    try {
      setResult(await onSend(body.trim(), attachments.files))
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'LinchMoot did not confirm the message.'
      setError(message)
      logError(new Error(message), { source: 'LinchMoot direct message' })
    } finally {
      posting.current = false
      setPending(false)
    }
  }

  const completed = Boolean(result && !result.failures?.length)
  function close() { if (!posting.current) onClose(completed) }

  return <MessageDialog open title={title} onClose={close}>
    <section className="cortex-respond__result">
      <dl className="cortex-respond__details">
        <div><dt className="cortex-field-label">Send to</dt><dd>{destination}</dd></div>
      </dl>
      {result ? <>
        <RecessedWell role="status" tone={result.failures?.length ? 'warning' : 'ok'}>{result.posted}</RecessedWell>
        {result.failures?.length ? <ul>{result.failures.map(failure => <li key={failure}>{failure}</li>)}</ul> : null}
        <div className="cortex-respond__actions"><Button data-tour-whisper-done={completed || undefined} onClick={close}>Done</Button></div>
      </> : <>
        <AttachmentField attachments={attachments}>
          <MessageEditor aria-label="Message" rows={4} autoFocus value={body} onValueChange={setBody} readOnly={pending} />
        </AttachmentField>
        {!authenticated && !session.isPending && <OperatorSession />}
        {error && <RecessedWell tone="critical" role="alert">{error}</RecessedWell>}
        <div className="cortex-respond__actions">
          <Button variant="quiet" size="small" onClick={close} disabled={pending}>Cancel</Button>
          <Button disabled={!authenticated || !body.trim() || pending} onClick={() => void send()}>{pending ? 'Sending…' : 'Send message'}</Button>
        </div>
      </>}
    </section>
  </MessageDialog>
}
