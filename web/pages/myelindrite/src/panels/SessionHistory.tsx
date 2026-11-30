import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { launcher } from '../data/launcherData'
import { ProviderName } from '@/core/components/ProviderName'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface SessionHistoryProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Session history: one row per seat, with Resume loading that seat into the launch settings. */
export function SessionHistory({ launcherState: l, onHelp }: SessionHistoryProps) {
  return (
    <section aria-label="Session history" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Session history</h2>
        <div className="cortex-launcher-section__tags"><CardHelpButton card="history" onOpen={onHelp} /></div>
      </div>
      <div className="cortex-table-scroll" role="region" aria-label="Session history" tabIndex={0}>
        <table className="cortex-table">
          <thead><tr><th>agent</th><th>provider</th><th>project</th><th>started</th><th>state</th><th /></tr></thead>
          <tbody>
            {launcher.sessions.map(row => (
              <tr key={row.seat_id}>
                <td className="cortex-ink-primary"><ProviderName provider={row.provider_name}>{row.agent_persona}</ProviderName></td>
                <td><ProviderName provider={row.provider_name} /></td>
                <td>{row.project_slug}</td>
                <td className="cortex-nowrap">{row.session_started_at}</td>
                <td><RecessedWell tone={(row.session_state === 'running' ? 'ok' : 'quiet')}>{row.session_state}</RecessedWell></td>
                <td className="cortex-align-end"><Button variant="secondary" size="small" disabled={l.running} onClick={() => l.resumeSession(row)}>Resume</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
