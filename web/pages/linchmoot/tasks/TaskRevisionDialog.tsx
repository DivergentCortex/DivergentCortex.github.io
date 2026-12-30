import { useState, type FormEvent } from 'react'
import { Button } from '@/core/components/Button'
import { MessageDialog } from '@/core/components/MessageDialog'
import { sendJson, useRefreshResponse } from '@/core/runtime/useApiRows'
import { linchmootRequest } from '../data/liveApi'
import type { TaskRow } from './types'

export function TaskRevisionDialog({ task, revision, initialAddition, onClose, onSaved }: {
  task: TaskRow
  revision: string
  initialAddition: string
  onClose: () => void
  onSaved?: () => void
}) {
  const [addition, setAddition] = useState(initialAddition)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const refresh = useRefreshResponse()

  async function save(event: FormEvent) {
    event.preventDefault()
    if (pending || !addition.trim()) return
    setPending(true)
    setError('')
    try {
      const { task_id, project_path } = task
      await sendJson('/api/linchmoot/tasks/demo-revision', { task_id, project_path, revision, addition })
      await Promise.all(['detail', 'ledger'].map(view => refresh(linchmootRequest('tasks', view, { task_id, project_path }))))
      onSaved?.()
      onClose()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The revision could not be saved.')
    } finally {
      setPending(false)
    }
  }

  return <MessageDialog open title={`Revise specification · #${task.task_id}`} onClose={() => { if (!pending) onClose() }}>
    <form className="cortex-respond__form" onSubmit={event => void save(event)}>
      <p>Add a requirement to {revision}. Saving creates a new specification revision and a ledger entry.</p>
      <label htmlFor="demo-task-revision">Revision addition</label>
      <textarea id="demo-task-revision" rows={6} value={addition} disabled={pending}
        onChange={event => setAddition(event.target.value)} />
      {error && <p role="alert">{error}</p>}
      <div className="cortex-respond__actions">
        <Button variant="quiet" disabled={pending} onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" disabled={pending || !addition.trim()}>{pending ? 'Saving…' : 'Save revision'}</Button>
      </div>
    </form>
  </MessageDialog>
}
