import { Check, RefreshCw } from 'lucide-react'
import './FleetCommandDialog.css'
import { useEffect, useRef, useState } from 'react'
import { logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { ChoiceTile, ChoiceTiles } from '@/core/components/ChoiceTile'
import { HelpButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { MessageDialog } from '@/core/components/MessageDialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { ProviderName } from '@/core/components/ProviderName'
import { sendJson, useLiveResponse, useRefreshResponse } from '@/core/runtime/useApiRows'
import { SKILL_USAGE_PATH, useCommandOptions, type CommandOption } from '../data/commandOptions'
import { seatModelLabel, type SeatModel } from '../data/seatModels'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from './OperatorSession'
import type { AgentRow } from './FleetBoard'

export type FleetCommandId = 'skill' | 'mcp' | 'whisper' | 'relieve' | 'model'
const optionKey = (option: CommandOption) => JSON.stringify([option.option_name, option.option_detail])

export function FleetCommandDialog({ action, agents, models, onClose }: {
  action: 'skill' | 'mcp'
  agents: readonly AgentRow[]
  models: ReadonlyMap<string, SeatModel>
  onClose: (completed: boolean) => void
}) {
  const [choice, setChoice] = useState<string | null>(null)
  const [help, setHelp] = useState<CommandOption | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ delivered: number; failures: readonly string[] } | null>(null)
  const sending = useRef(false)
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const catalog = useCommandOptions(action, authenticated)
  const refreshResponse = useRefreshResponse()
  const picked = catalog.data?.items.find(option => optionKey(option) === choice)
  const title = action === 'skill' ? 'Invoke skill' : 'Reconnect MCP server'
  useEffect(() => {
    if (catalog.usageError) logError(new Error(catalog.usageError), { source: SKILL_USAGE_PATH })
  }, [catalog.usageError])

  async function send() {
    if (!picked || !agents.length || !authenticated || result || sending.current) return
    sending.current = true
    setPending(true)
    setError('')
    try {
      const headers = await operatorWriteHeaders()
      const outcomes = await Promise.allSettled(agents.map(async agent => {
        const response = action === 'skill'
          ? await sendJson<{ ok: boolean }>('/api/linchmoot/skills/invoke',
            { agent_id: agent.agent_id, skill_id: picked.option_name }, { headers })
          : await sendJson<{ ok: boolean }>('/api/linchmoot/mcp-servers/reconnect',
            { target_agent_id: agent.agent_id, server_name: picked.option_name, plugin_name: picked.option_detail }, { headers })
        if (!response.ok) throw new Error('LinchMoot did not confirm delivery.')
      }))
      const failures = outcomes.flatMap((outcome, index) => outcome.status === 'rejected'
        ? [`${agents[index].display_name ?? agents[index].agent_id}: ${outcome.reason instanceof Error ? outcome.reason.message : 'Delivery failed.'}`] : [])
      setResult({ delivered: outcomes.length - failures.length, failures })
      if (action === 'skill') void refreshResponse(SKILL_USAGE_PATH)
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'LinchMoot command request failed.'
      logError(new Error(message), { source: title })
      setError(message)
    } finally {
      setPending(false)
      sending.current = false
    }
  }

  const completed = Boolean(result && result.delivered === agents.length && result.failures.length === 0)
  function close() { if (!sending.current) onClose(completed) }

  return <MessageDialog open title={title} onClose={close}>
    <SectionHeader title="Recipients" meta={<RecessedWell>{agents.length} selected</RecessedWell>} />
    <div className="cortex-respond__details" aria-label="Selected agents">
      {agents.map(agent => <ProviderName key={agent.agent_id} provider={agent.model_provider} live={false}>
        {agent.display_name ?? agent.agent_id} · {seatModelLabel(models.get(agent.agent_id))}
      </ProviderName>)}
    </div>
    {action === 'mcp' && pending && <div className="linchmoot-reconnect-status" role="status">
      <RefreshCw aria-hidden="true" className="linchmoot-reconnect-spinner" /> Reconnecting {picked?.option_name}…
    </div>}
    {result ? <>
      {action === 'mcp' ? <div className="linchmoot-reconnect-status" role="status" data-failed={result.failures.length > 0 || undefined}>
        {result.failures.length === 0 && <Check aria-hidden="true" />}
        {result.delivered} of {agents.length} {import.meta.env.VITE_SHOWCASE ? 'demo reconnects confirmed' : 'reconnect requests delivered'}
      </div> : <RecessedWell tone={result.failures.length ? 'warning' : 'ok'} role="status">{result.delivered} of {agents.length} delivered</RecessedWell>}
      {result.failures.length > 0 && <ul>{result.failures.map(failure => <li key={failure}>{failure}</li>)}</ul>}
    </> : <>
      {!authenticated && <OperatorSession />}
      {authenticated && (catalog.pending ? <ContentState status="loading" detail="Loading options…" />
        : catalog.error ? <ContentState status="unavailable" detail={catalog.error} />
        : !catalog.data?.items.length ? <ContentState status="empty" detail="The provider returned no options." />
        : <ChoiceTiles label={title} className="cortex-fleet-command__options">
          {catalog.data.items.map(option => <ChoiceTile key={optionKey(option)} label={option.option_name} detail={option.option_detail ?? undefined}
            accessory={action === 'skill' ? <HelpButton subject={option.option_name} onClick={() => setHelp(option)} /> : undefined}
            selected={choice === optionKey(option)} disabled={pending} onClick={() => { if (!sending.current) setChoice(optionKey(option)) }} />)}
        </ChoiceTiles>)}
      {authenticated && !catalog.pending && catalog.usageError && <RecessedWell role="status">Usage unavailable · sorted by name</RecessedWell>}
      {catalog.data?.complete === false && <RecessedWell>Partial list from provider</RecessedWell>}
      {error && <p role="alert">{error}</p>}
    </>}
    <div className="cortex-respond__actions">
      <Button data-tour-skill-done={action === 'skill' && completed ? true : undefined} variant="quiet" size="small" disabled={pending} onClick={close}>{result ? 'Done' : 'Cancel'}</Button>
      {!result && <Button variant="primary" disabled={!authenticated || !picked || !agents.length || pending} onClick={() => void send()}>
        {pending ? 'Sending…' : title}
      </Button>}
    </div>
    {help && <MessageDialog open focusPanel title={help.option_name}
      description={help.option_description?.trim() || 'LinchMoot did not provide a description.'} onClose={() => setHelp(null)}>
      <Button variant="quiet" size="small" onClick={() => setHelp(null)}>Done</Button>
    </MessageDialog>}
  </MessageDialog>
}
