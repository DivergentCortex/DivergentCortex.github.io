import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { ActionToolbar, Input, Select, Textarea } from '@/core/components/FormControls'
import { RecessedWell } from '@/core/components/RecessedWell'
import { StateValue } from '@/core/components/StateValue'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { log, logError } from '@modules/tslogger/browser'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from '../boards/OperatorSession'
import { useTaskFilterOptions } from './readers/taskFilterOptionsReader'
import { statusText } from './taskPresentation'
import type { TaskRow } from './types'

/** LinchMoot's answer to a status change. A deferral answers with its own request and the choices it needs. */
interface StatusChangeAnswer {
  status: string
  confirmation_required?: boolean
  warning?: string
  choices?: readonly string[]
  deferral_request?: { request_id: string; status: string }
  error?: string
}

/** The task header's status control: the operator's audited change, made through LinchMoot's own route. */
export function TaskStatusChange({ task }: { task: TaskRow }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="secondary" size="small" onClick={() => setOpen(true)}>Change status</Button>
    {/* The dialog's keys stay in the dialog: the task view behind it reads the arrows as previous and next. */}
    {open && <div onKeyDown={event => event.stopPropagation()}><TaskStatusDialog task={task} onClose={() => setOpen(false)} /></div>}
  </>
}

function TaskStatusDialog({ task, onClose }: { task: TaskRow; onClose: () => void }) {
  const [status, setStatus] = useState('')
  const [reason, setReason] = useState('')
  const [trigger, setTrigger] = useState('')
  const [answer, setAnswer] = useState<StatusChangeAnswer | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const client = useQueryClient()
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const statuses = useTaskFilterOptions(task.project_path)?.statuses ?? []
  const options = statuses.filter(value => value !== task.status).map(value => ({ value, label: statusText(value) }))
  const deferring = status === 'deferred'
  const ready = authenticated && !pending && status !== '' && reason.trim() !== '' && (!deferring || trigger.trim() !== '')
  const confirmation = answer?.confirmation_required ? answer : null

  async function send(choice?: string) {
    if (pending) return
    setError('')
    setPending(true)
    try {
      const result = await sendJson<StatusChangeAnswer>(
        `/api/linchmoot/tasks/${task.task_id}/status/override`,
        {
          status,
          reason: reason.trim(),
          ...(deferring ? { revisit_trigger: trigger.trim() } : {}),
          ...(choice ? { choice, request_id: confirmation?.deferral_request?.request_id } : {}),
        },
        { headers: await operatorWriteHeaders() },
      )
      log(`LinchMoot answered the status change of task ${task.task_id}: status=${result.status}`, 'info')
      await client.invalidateQueries({ predicate: query => {
        const request = query.queryKey[1]
        return query.queryKey[0] === 'api-response' && typeof request === 'string' && request.startsWith('/upstream/linchmoot/')
      } })
      // A deferral stays open: LinchMoot has recorded a request, not changed the status.
      if (result.deferral_request) setAnswer(result)
      else onClose()
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'LinchMoot status change failed.'
      logError(new Error(message), { source: 'LinchMoot task status change' })
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return <Dialog open title={`Change status of #${task.task_id}`} onClose={() => { if (!pending) onClose() }}>
    <DialogBody>
      {!authenticated && <OperatorSession />}
      <RecessedWell>Current status: {statusText(task.status)}</RecessedWell>
      <Select label="New status" placeholder="Choose a status" options={options} value={status}
        onValueChange={value => { setStatus(value); setAnswer(null); setError('') }} disabled={pending || confirmation !== null} />
      <Textarea aria-label="Reason" placeholder="Reason" value={reason} onChange={event => setReason(event.target.value)} disabled={pending || confirmation !== null} />
      {deferring && <Input aria-label="Revisit trigger" placeholder="Revisit trigger" value={trigger}
        onChange={event => setTrigger(event.target.value)} disabled={pending || confirmation !== null} />}
      {confirmation && <p role="status"><StateValue state="warning">{confirmation.warning}</StateValue></p>}
      {answer && !confirmation && <p role="status">
        <StateValue state="info">Deferral request {answer.deferral_request?.status}. Task status: {statusText(answer.status)}.</StateValue>
      </p>}
      {(error || answer?.error) && <p role="alert"><StateValue state="critical">{error || answer?.error}</StateValue></p>}
      <ActionToolbar label="Status change actions">
        <Button variant="quiet" size="small" onClick={onClose} disabled={pending}>{answer && !confirmation ? 'Close' : 'Cancel'}</Button>
        {confirmation?.choices?.map(choice =>
          <Button key={choice} variant="secondary" size="small" onClick={() => void send(choice)} disabled={!authenticated || pending}>{choice}</Button>)}
        {answer === null && <Button variant="consequential" size="small" onClick={() => void send()} disabled={!ready}>{pending ? 'Changing...' : 'Change status'}</Button>}
      </ActionToolbar>
    </DialogBody>
  </Dialog>
}
