import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { launcher } from '../data/launcherData'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface SessionHistoryProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Session history: one row per seat, with Resume loading that seat into the launch settings. */
export function SessionHistory({ launcherState: l, onHelp }: SessionHistoryProps) {
  return (
    <section aria-label="Session history" className="md-section">
      <div className="md-section__head">
        <h2 className="cortex-section-label">Session history</h2>
        <div className="md-section__tags"><span className="cortex-tag" data-tone="warning" title="Example inputs, not live">example</span><CardHelpButton card="history" onOpen={onHelp} /></div>
      </div>
      <div className="cortex-table-scroll" role="region" aria-label="Session history" tabIndex={0}>
        <table className="cortex-table">
          <thead><tr><th>agent</th><th>provider</th><th>project</th><th>started</th><th>state</th><th /></tr></thead>
          <tbody>
            {launcher.sessions.map(row => (
              <tr key={row.seat_id}>
                <td className="md-primary">{row.agent_persona}</td>
                <td>{row.provider_name}</td>
                <td>{row.project_slug}</td>
                <td className="md-nowrap">{row.session_started_at}</td>
                <td><span className={'cortex-badge cortex-tone--' + (row.session_state === 'running' ? 'ok' : 'quiet')}>{row.session_state}</span></td>
                <td className="md-end"><Button variant="secondary" size="small" disabled={l.running} onClick={() => l.resumeSession(row)}>Resume</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
