import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FORMAT } from '../format/format'
import { ProviderName } from '@/core/components/ProviderName'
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
  const advisors = online.filter(agent => agent.role === 'advisor')
  const advisor = advisors[0]
  const { running, launchAdvisor } = launcherState
  return (
    <section aria-label="Fleet now" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Fleet now</h2>
        <div className="cortex-launcher-section__tags">
          <RecessedWell tone="ok">{roster.data?.available == null ? (roster.pending ? 'Loading fleet…' : 'Fleet unavailable') : `${FORMAT.count(showcase ? agents.length + active.length : roster.data.available, 'agent')} online`}</RecessedWell>
          {showcase && <Button variant="secondary" size="small" onClick={() => launcherState.setDlg('project')}>Browse {catalog.length} agents</Button>}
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
      <BalancedCardGrid>
        {active.map(session => (
          <BalancedCardGridItem key={session.agent_id} size="compact">
            <div className="cortex-agent-tile" data-status="working" data-preview-seat={session.agent_id}>
              <span className="cortex-agent-tile__name"><ProviderName provider={session.provider}>{session.name}</ProviderName></span>
              <RecessedWell tone="ok">{session.resumed ? 'Resumed' : 'Started'} in demo</RecessedWell>
              <span className="cortex-agent-tile__meta">{session.selection.model} · {session.selection.mode}</span>
            </div>
          </BalancedCardGridItem>
        ))}
        {agents.map(agent => (
          <BalancedCardGridItem key={agent.agent_id} size="compact">
          <div className="cortex-agent-tile" data-status={agent.activity} title={agent.agent_id}>
            <span className="cortex-agent-tile__name"><ProviderName provider={agent.model_provider}>{agent.name_agent ?? agent.agent_id}</ProviderName></span>
            <span className="cortex-agent-tile__status"><span className="cortex-agent-tile__light" />{agent.activity}</span>
            <div className="cortex-agent-tile__meta cortex-launcher-fleet__tile-meta">
              <span>{agent.model_provider}</span>
              <span>{agent.status} · {agent.last_seen_display ?? 'not reported'}</span>
            </div>
          </div>
          </BalancedCardGridItem>
        ))}
      </BalancedCardGrid>
    </section>
  )
}
