import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { Dialog } from '@/core/components/Dialog'
import { Select, Textarea } from '@/core/components/FormControls'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { log, logError } from '@modules/tslogger/browser'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from './OperatorSession'
import type { AgentRow } from './FleetBoard'

const reasons = [
  { value: 'Assignment complete', label: 'Assignment complete' },
  { value: 'Seat idle', label: 'Seat idle' },
  { value: 'Operator reassignment', label: 'Operator reassignment' },
  { value: 'Custom', label: 'Custom reason' },
]

export function SeatRelief({ agent, onRelieved }: { agent: AgentRow; onRelieved: () => void }) {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="consequential" size="small" onClick={() => setOpen(true)} disabled={!agent.relief?.eligible}
      title={agent.relief?.refused_reason ?? undefined}>Relieve</Button>
    {open && <SeatReliefDialog agent={agent} onClose={() => setOpen(false)} onRelieved={onRelieved} />}
  </>
}

export function SeatReliefDialog({ agent, onClose, onRelieved }: { agent: AgentRow; onClose: () => void; onRelieved: () => void }) {
  const [reason, setReason] = useState('')
  const [custom, setCustom] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const client = useQueryClient()
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const selectedReason = reason === 'Custom' ? custom.trim() : reason
  const ready = authenticated && agent.relief?.eligible && selectedReason !== '' && !pending

  async function relieve() {
    if (!ready) return
    setError('')
    setPending(true)
    try {
      const result = await sendJson<{ ok: boolean; relieved: boolean }>(
        `/api/synapse/agents/${encodeURIComponent(agent.agent_id)}/relieve`,
        { confirm: true, reason: selectedReason },
        { headers: await operatorWriteHeaders() },
      )
      if (!result.ok || !result.relieved) throw new Error('Synapse did not report the seat relieved.')
      log(`Synapse confirmed relief for ${agent.agent_id}`, 'info')
      await client.invalidateQueries({ predicate: query => {
        const request = query.queryKey[1]
        return query.queryKey[0] === 'api-response' && typeof request === 'string' && request.startsWith('/upstream/synapse/')
      } })
      onRelieved()
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'Synapse relief request failed.'
      logError(new Error(message), { source: 'Synapse seat relief' })
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return <Dialog open title={`Relieve ${agent.display_name ?? agent.agent_id}`} onClose={() => { if (!pending) onClose() }}>
    {!authenticated && <OperatorSession />}
    {agent.relief?.holds_work && <p role="status">This seat holds work{agent.relief.task_ids.length ? ` (${agent.relief.task_ids.map(id => `#${id}`).join(', ')})` : ''}.</p>}
    <Select label="Reason" placeholder="Choose a reason" options={reasons} value={reason} onValueChange={setReason} disabled={pending} />
    {reason === 'Custom' && <Textarea aria-label="Custom reason" value={custom} onChange={event => setCustom(event.target.value)} disabled={pending} />}
    <p>Synapse uses its standard relief message and audit reason.</p>
    {error && <p role="alert">{error}</p>}
    <Button variant="quiet" size="small" onClick={onClose} disabled={pending}>Cancel</Button>
    <Button variant="consequential" size="small" onClick={() => void relieve()} disabled={!ready}>{pending ? 'Relieving…' : 'Confirm relief'}</Button>
  </Dialog>
}
