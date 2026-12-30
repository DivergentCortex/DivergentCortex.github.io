import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FORMAT } from '../format/format'
import { AgentCard } from '@/core/components/AgentCard'
import { statusIconKey } from '../../linchmoot/format/stateTone'
import { useSeatSignals, withServedSignals } from '../../linchmoot/data/seatSignals'
import { fleetHref, rememberPreviewSeats } from '../data/fleetPreview'
import { useLauncherInventory } from '../data/liveInventory'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId } from '../data/types'
import { CardHelpButton } from './CardHelpButton'

interface FleetNowProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Fleet now: one advisor card and one tile per agent online. */
export function FleetNow({ launcherState, onHelp }: FleetNowProps) {
  const { roster, agents: online } = useLauncherInventory()
  const { sessions, catalog, showcase } = launcherState
  const active = sessions.filter((session, index) => sessions.findIndex(item => item.agent_id === session.agent_id) === index)
  const agents = online.filter(agent => !active.some(item => item.agent_id === agent.agent_id))
  const signals = useSeatSignals(null, online, Boolean(showcase))
  const advisors = online.filter(agent => agent.role === 'advisor')
  const advisor = advisors[0]
  const { running, launchAdvisor } = launcherState
  return (
    <section aria-label="Fleet now" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Fleet now</h2>
        <div className="cortex-launcher-section__tags">
          {showcase ? <Button href={fleetHref} size="small" accent="verdant" title="Open Fleet in LinchMoot"
            onClick={() => rememberPreviewSeats(active)}>
            {FORMAT.count(agents.length + active.length, 'agent')} online
          </Button> : <RecessedWell tone="ok">{roster.data?.available == null ? (roster.pending ? 'Loading fleet...' : 'Fleet unavailable') : `${FORMAT.count(roster.data.available, 'agent')} online`}</RecessedWell>}
          {showcase && <Button variant="secondary" size="small" onClick={() => launcherState.setDlg('agent')}>Browse {catalog.length} agents</Button>}
          <CardHelpButton card="fleet" onOpen={onHelp} />
        </div>
      </div>
      <div className={'status-card status-card--' + (advisor ? 'ok' : 'warning')} data-size="mini" data-attention={advisor ? undefined : ''}>
        <div className="cortex-launcher-fleet__advisor-row">
          <div className="cortex-launcher-fleet__advisor-id">
            <RecessedWell tone="warning" title={roster.error ?? undefined}>Advisor</RecessedWell>
            <span className="cortex-agent-tile__light cortex-launcher-fleet__light" data-status={advisor?.status ?? undefined} />
            <span className="status-card__value cortex-launcher-fleet__advisor-name">{advisor ? 'Advisor online' : roster.data ? (roster.data.complete ? 'No online advisor' : 'Advisor status unavailable') : 'Advisor status unavailable'}</span>
            <span className="status-card__detail">{advisor ? advisor.display_name ?? advisor.agent_id : ''}</span>
          </div>
          {!advisor && <Button variant="consequential" size="small" disabled={running} onClick={launchAdvisor}>Launch the advisor</Button>}
        </div>
      </div>
      <div className="launcher-fleet-cards">
        <BalancedCardGrid>
          {active.map(session => (
            <BalancedCardGridItem key={session.agent_id} data-preview-seat={session.agent_id}>
              <AgentCard name={{ agent_id: session.agent_id, name_agent: session.name_agent, name_instance: 'i1',
                name_provider: session.provider, name_project: session.project_path?.split('/').at(-1) ?? null }}
                role={catalog.find(item => item.name_agent === session.name_agent)?.role ?? null}
                activity="working" provider={session.provider} status={statusIconKey('working')} statusTip="Resume this demo session"
                quiet={{ display: session.resumed ? 'Resumed in demo' : 'Started in demo' }}
                model={{ label: [session.selection.model, session.selection.mode].join(' · '), help: 'Launch settings' }}
                context={null} contextHelp="Preview sessions have no measured usage." tokensRate={null} tokensTotal={null}
                task={null} terminal={null} tools={null} selected={launcherState.sel.resume === session.provider_session_id}
                onOpen={() => launcherState.resumeSession(session)} />
            </BalancedCardGridItem>
          ))}
          {agents.map(row => {
            const agent = withServedSignals(row, signals)
            const context = signals.context.get(agent.agent_id)
            const pane = signals.paneRows.get(agent.agent_id)
            const model = signals.models.get(agent.agent_id)
            const task = agent.activity_reason?.task_id
            return <BalancedCardGridItem key={agent.agent_id}>
              <AgentCard name={agent} provider={agent.model_provider} role={agent.role} activity={agent.activity}
                status={statusIconKey(agent.activity) ?? statusIconKey(agent.status)} statusTip={agent.activity_reason?.summary ?? agent.status ?? ''}
                quiet={{ display: agent.activity ?? 'Unavailable' }}
                task={task == null ? null : { id: task, status: agent.task_status ?? null, reviews: agent.task_review_attempts ?? null }}
                model={model && { label: [model.model, model.effort].filter(Boolean).join(' · '), help: 'Recorded model' }}
                context={context ? { percent: context.percent, remaining: context.remaining,
                  display: `${Math.round(context.percent)}% ${context.remaining ? 'left' : 'used'}` } : null}
                contextHelp={context?.source ?? 'No context reading'} weekly_left_pct={pane?.weekly_left_pct} usage_5h_pct={pane?.usage_5h_pct}
                tokensRate={agent.tokens_per_minute_display ?? null} tokensTotal={agent.tokens_total_display ?? null}
                terminal={null} tools={null} selected={false}
                onOpen={() => { rememberPreviewSeats(active); window.location.assign(fleetHref) }} />
            </BalancedCardGridItem>
          })}
        </BalancedCardGrid>
      </div>
    </section>
  )
}
