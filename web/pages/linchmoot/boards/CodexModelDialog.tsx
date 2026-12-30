import { useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { Input, Select } from '@/core/components/FormControls'
import { MessageDialog } from '@/core/components/MessageDialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { fetchResponse, sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { codexModelCommand, idleCodexPane, modelCommandEvidence } from '../data/codexModelCommand'
import { linchmootRequest } from '../data/liveApi'
import { seatModel, seatModelLabel } from '../data/seatModels'
import { type PaneRow, useTerminalPanes } from '../data/seatSignals'
import type { AgentRow } from './FleetBoard'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from './OperatorSession'

interface CodexModel {
  slug: string
  display_name: string
  efforts: readonly string[]
  default_effort: string | null
}

interface Delivery {
  ok: boolean
  result: string
  target_session: string | null
  created_at: string | null
}

interface Outcome {
  agent: AgentRow
  error?: string
  generation?: string
  sentAt?: string
}

export function CodexModelDialog({ agents, onClose }: { agents: readonly AgentRow[]; onClose: () => void }) {
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const signedIn = !session.isError && session.data?.authenticated === true
  const catalog = useLiveResponse<{ models: readonly CodexModel[] }>('/api/linchmoot/operator/codex-models', 60000, signedIn)
  const panes = useTerminalPanes(null, signedIn)
  const [search, setSearch] = useState('')
  const [modelId, setModelId] = useState('')
  const [effort, setEffort] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [outcomes, setOutcomes] = useState<readonly Outcome[] | null>(null)
  const sending = useRef(false)
  const client = useQueryClient()
  const models = catalog.isError ? [] : catalog.data?.models ?? []
  const model = models.find(item => item.slug === modelId)
  const query = search.trim().toLowerCase()
  const options = models.filter(item => item.slug === modelId || `${item.display_name} ${item.slug}`.toLowerCase().includes(query))
    .map(item => ({ value: item.slug, label: item.display_name }))
  const valid = Boolean(model?.efforts.includes(effort))
  const matchedPane = (agent: AgentRow, rows: readonly PaneRow[]) =>
    rows.find(row => row.agent_id === agent.agent_id && row.session === agent.tmux_session)
  const canApplyPane = (pane: PaneRow) => import.meta.env.VITE_SHOWCASE
    ? pane.harness === 'codex' && Boolean(pane.generation_hash)
    : idleCodexPane(pane)

  async function send() {
    if (!signedIn || !valid || sending.current || outcomes || agents.length === 0) return
    sending.current = true
    setPending(true)
    setError('')
    try {
      const text = codexModelCommand(modelId, effort)
      const headers = await operatorWriteHeaders()
      const previous = panes.data?.rows ?? []
      const { rows } = await fetchResponse<{ rows: readonly PaneRow[] }>(
        linchmootRequest('fleet', 'terminal-panes'), AbortSignal.timeout(8000),
      )
      const results: Outcome[] = []
      for (const agent of agents) {
        const pane = matchedPane(agent, rows)
        if (!pane?.generation_hash || !canApplyPane(pane) || matchedPane(agent, previous)?.generation_hash !== pane.generation_hash) {
          results.push({ agent, error: 'Waiting for the same Codex session to report idle.' })
          continue
        }
        try {
          const receipt = await sendJson<Delivery>('/api/linchmoot/session-input/send', {
            target_agent_id: agent.agent_id, text, submit: true,
          }, { headers })
          if (!receipt.ok || receipt.result !== 'delivered' || receipt.target_session !== pane.session || !receipt.created_at) {
            throw new Error(`Delivery unconfirmed: ${receipt.result?.replaceAll('_', ' ') || 'no matching receipt'}.`)
          }
          results.push({ agent, generation: pane.generation_hash, sentAt: receipt.created_at })
        } catch (failure) {
          const message = failure instanceof Error ? failure.message : 'Delivery unconfirmed.'
          logError(new Error(message), { source: 'Codex session model command' })
          results.push({ agent, error: message })
        }
      }
      if (results.some(entry => !entry.error)) {
        await client.invalidateQueries({
          predicate: ({ queryKey }) => queryKey[0] === 'api-response'
            && typeof queryKey[1] === 'string'
            && queryKey[1].startsWith('/upstream/linchmoot/api/linchmoot/fleet?view=terminal-panes'),
        })
      }
      setOutcomes(results)
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'Could not send the Codex model command.'
      logError(new Error(message), { source: 'Codex session model preflight' })
      setError(message)
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  function close() { if (!sending.current) onClose() }

  return <MessageDialog open title="Select Codex model" onClose={close}>
    <div className="cortex-respond__details">{agents.map(agent => {
      const pane = matchedPane(agent, panes.data?.rows ?? [])
      const reading = pane ? seatModel(agent, pane) : undefined
      return <div key={agent.agent_id}>
        <span className="cortex-field-label">{agent.display_name ?? agent.agent_id}</span>
        <div>{seatModelLabel(reading)}{pane && idleCodexPane(pane) ? ' · idle' : ''}</div>
      </div>
    })}</div>
    {outcomes ? <ul aria-label="Model command results">{outcomes.map(({ agent, error: refusal, generation, sentAt }) => {
      const pane = matchedPane(agent, panes.data?.rows ?? [])
      const evidence = generation && sentAt ? modelCommandEvidence(pane, { model: modelId, effort, generation, sentAt }) : null
      return <li key={agent.agent_id}>{agent.display_name ?? agent.agent_id} · {refusal ? refusal
        : evidence === 'confirmed' ? 'Model and effort confirmed'
        : evidence === 'model seen' ? 'Model confirmed · effort unconfirmed' : 'Command sent · awaiting terminal confirmation'}</li>
    })}</ul> : <>
      {!signedIn && !session.isPending && <OperatorSession />}
      {signedIn && <>
        <Input type="search" aria-label="Search Codex model catalog" placeholder="Search Codex models"
          value={search} disabled={pending} onChange={event => setSearch(event.target.value)} />
        <Select label="Codex model" placeholder={options.length ? 'Choose model' : 'No matching models'} options={options}
          value={modelId} pending={catalog.isPending} disabled={!options.length || pending}
          onValueChange={id => { setModelId(id); setEffort(models.find(item => item.slug === id)?.default_effort ?? '') }} />
        <Select label="Reasoning effort" placeholder="Choose reasoning effort" value={effort} disabled={!model || pending}
          options={(model?.efforts ?? []).map(value => ({ value, label: value }))} onValueChange={setEffort} />
        {catalog.isError && <RecessedWell tone="warning" role="status">{catalog.error.message}</RecessedWell>}
        {error && <RecessedWell tone="warning" role="alert">{error}</RecessedWell>}
      </>}
    </>}
    <div className="cortex-respond__actions">
      <Button variant="quiet" disabled={pending} onClick={close}>{outcomes ? 'Done' : 'Cancel'}</Button>
      {!outcomes && <Button disabled={!signedIn || !valid || pending || !agents.length
        || !agents.some(agent => { const pane = matchedPane(agent, panes.data?.rows ?? []); return pane && canApplyPane(pane) })}
        pending={pending} onClick={() => void send()}>{import.meta.env.VITE_SHOWCASE ? 'Apply model' : 'Apply to idle sessions'}</Button>}
    </div>
  </MessageDialog>
}
