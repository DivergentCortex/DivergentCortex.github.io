import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FORMAT } from '../format/format'
import { ProviderName } from '@/core/components/ProviderName'
import { capturedAgents, launcher } from '../data/launcherData'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId } from '../data/types'
import { CardHelpButton } from './CardHelpButton'

interface FleetNowProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Fleet now: one advisor card and one tile per agent online. */
export function FleetNow({ launcherState, onHelp }: FleetNowProps) {
  const advisor = launcher.fleet_advisor
  const { running, launchAdvisor } = launcherState
  return (
    <section aria-label="Fleet now" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Fleet now</h2>
        <div className="cortex-launcher-section__tags">
          <RecessedWell tone="ok">{FORMAT.count(capturedAgents.returned, 'agent')} captured</RecessedWell>
          <CardHelpButton card="fleet" onOpen={onHelp} />
        </div>
      </div>
      <div className={'status-card status-card--' + (advisor ? 'ok' : 'warning')} data-size="mini" data-attention={advisor ? undefined : ''}>
        <div className="cortex-launcher-fleet__advisor-row">
          <div className="cortex-launcher-fleet__advisor-id">
            <RecessedWell tone="warning" title="Example advisor row from config/data/example/launcher.json, not live">advisor: example</RecessedWell>
            <span className="cortex-agent-tile__light cortex-launcher-fleet__light" data-status={advisor ? advisor.seat_status : 'offline'} />
            <span className="status-card__value cortex-launcher-fleet__advisor-name">{advisor ? 'Fleet advisor online' : 'No fleet advisor'}</span>
            <span className="status-card__detail">{advisor ? advisor.provider_name + ' · since ' + advisor.session_started_at : ''}</span>
          </div>
          {!advisor && <Button variant="consequential" size="small" disabled={running} onClick={launchAdvisor}>Launch the advisor</Button>}
        </div>
      </div>
      <BalancedCardGrid>
        {capturedAgents.agents.map(agent => (
          <BalancedCardGridItem key={agent.agent_id} size="compact">
          <div className="cortex-agent-tile" data-status={agent.activity} title={agent.agent_id}>
            <span className="cortex-agent-tile__name"><ProviderName provider={agent.model_provider}>{agent.persona}</ProviderName></span>
            <span className="cortex-agent-tile__status"><span className="cortex-agent-tile__light" />{agent.activity}</span>
            <div className="cortex-agent-tile__meta cortex-launcher-fleet__tile-meta">
              <span>{agent.model_provider}</span>
              <span>{agent.status} · {agent.first_tool_at ?? 'not reported'}</span>
            </div>
          </div>
          </BalancedCardGridItem>
        ))}
      </BalancedCardGrid>
    </section>
  )
}
