import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { FORMAT } from '../format/format'
import { launcher } from '../data/launcherData'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId } from '../data/types'
import { CardHelpButton } from './CardHelpButton'

interface FleetNowProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Fleet now: one advisor card and one tile per agent online. */
export function FleetNow({ launcherState, onHelp }: FleetNowProps) {
  const advisor = launcher.fleet_advisor
  const { running, launchAdvisor } = launcherState
  return (
    <section aria-label="Fleet now" className="md-section">
      <div className="md-section__head">
        <h2 className="cortex-section-label">Fleet now</h2>
        <div className="md-section__tags">
          <span className="cortex-badge cortex-tone--ok">{FORMAT.count(launcher.agents_online_count, 'agent')} online</span>
          <CardHelpButton card="fleet" onOpen={onHelp} />
        </div>
      </div>
      <div className="md-fleet">
        <div className={'status-card status-card--' + (advisor ? 'ok' : 'warning') + ' md-fleet__advisor'} data-size="mini" data-attention={advisor ? undefined : ''}>
          <div className="md-fleet__advisor-row">
            <div className="md-fleet__advisor-id">
              <span className="cortex-agent-tile__light md-fleet__light" data-status={advisor ? advisor.seat_status : 'offline'} />
              <span className="status-card__value md-fleet__advisor-name">{advisor ? 'Fleet advisor online' : 'No fleet advisor'}</span>
              <span className="status-card__detail">{advisor ? advisor.provider_name + ' · since ' + advisor.session_started_at : ''}</span>
            </div>
            {!advisor && <Button variant="consequential" size="small" disabled={running} onClick={launchAdvisor}>Launch the advisor</Button>}
          </div>
        </div>
        {launcher.agents_online.map(seat => (
          <div key={seat.seat_id} className="cortex-agent-tile" data-status={seat.seat_status}
            style={{ '--seat': FORMAT.seat(seat.provider_name) } as React.CSSProperties}
            title={seat.agent_persona + ' · ' + seat.project_slug + ' · ' + seat.provider_name + ' · since ' + seat.session_started_at}>
            <span className="cortex-agent-tile__seat">{FORMAT.initial(seat.provider_name)}</span>
            <span className="cortex-agent-tile__name">{seat.agent_persona}</span>
            <span className="cortex-agent-tile__status"><span className="cortex-agent-tile__light" />{seat.seat_status}</span>
            <span className="cortex-agent-tile__meta">{seat.project_slug}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
