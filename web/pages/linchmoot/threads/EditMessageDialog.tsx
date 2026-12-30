import { useRef, useState, type RefObject } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { logError } from '@modules/tslogger/browser'
import { MessageDialog } from '@/core/components/MessageDialog'
import { InlineEditor } from '@/core/components/MessageRow'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from '../boards/OperatorSession'
import type { ThreadMessage } from './ThreadMessages'

export function EditMessageDialog({ message, returnFocus, onClose }: {
  message: ThreadMessage
  returnFocus: RefObject<HTMLElement | null>
  onClose: () => void
}) {
  const [body, setBody] = useState(message.body ?? '')
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const saving = useRef(false)
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const client = useQueryClient()

  function close() {
    if (!saving.current) onClose()
  }

  async function save() {
    if (!authenticated || saving.current || !body.trim()) return
    saving.current = true
    setPending(true)
    setError('')
    try {
      const result = await sendJson<{ ok: boolean; message_id: number }>(
        `/api/linchmoot/thread/${message.message_id}`,
        { body, reason },
        { method: 'PATCH', headers: await operatorWriteHeaders() },
      )
      if (!result.ok || result.message_id !== message.message_id) throw new Error('LinchMoot did not confirm the edit.')
    } catch (failure) {
      const detail = failure instanceof Error ? failure.message : 'LinchMoot could not save the edit.'
      logError(new Error(detail), { source: 'LinchMoot edit thread message' })
      setError(detail)
      saving.current = false
      setPending(false)
      void client.invalidateQueries({ queryKey: ['api-response', OPERATOR_SESSION_PATH] })
      return
    }
    void client.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] === 'api-response'
      && typeof queryKey[1] === 'string' && queryKey[1].startsWith('/upstream/linchmoot/api/linchmoot/thread?') })
    onClose()
  }

  return <MessageDialog open title={`Edit message #${message.message_id}`} returnFocus={returnFocus} onClose={close}>
    {!authenticated && <OperatorSession />}
    {error && <p role="alert">{error}</p>}
    <InlineEditor value={body} onChange={setBody} reason={reason} onReason={setReason}
      onSave={() => void save()} onCancel={close} disabled={pending} saveDisabled={!authenticated}
      saveLabel={pending ? 'Saving…' : 'Save revision'} />
  </MessageDialog>
}
