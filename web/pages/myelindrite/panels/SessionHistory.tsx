import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { useLauncherInventory, useSessionHistory } from '../data/liveInventory'
import { ProviderName } from '@/core/components/ProviderName'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface SessionHistoryProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Session history: one row per seat, with Resume loading that seat into the launch settings. */
export function SessionHistory({ launcherState: l, onHelp }: SessionHistoryProps) {
  const history = useSessionHistory()
  const { nameProject } = useLauncherInventory()
  const recorded = history.isError || !history.data?.ok ? [] : history.data.rows
  const rows = [...l.sessions, ...recorded.filter(row => !l.sessions.some(item => item.provider_session_id === row.provider_session_id))]
  return (
    <section aria-label="Session history" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Session history</h2>
        <div className="cortex-launcher-section__tags"><CardHelpButton card="history" onOpen={onHelp} /></div>
      </div>
      <div className="cortex-table-scroll" role="region" aria-label="Session history" tabIndex={0}>
        <table className="cortex-table">
          <thead><tr><th>agent</th><th>provider</th><th>project</th><th>started</th><th>ended</th><th /></tr></thead>
          <tbody>
            {rows.map(row => (
              <tr data-preview-session={row === l.sessions[0] || undefined} key={`${row.provider}:${row.provider_session_id}`}>
                <td className="cortex-ink-primary"><ProviderName provider={row.provider}>{row.agent_id ?? 'Unattributed'}</ProviderName></td>
                <td><ProviderName provider={row.provider} /></td>
                <td>{nameProject(row.project_path) ?? 'not reported'}</td>
                <td className="cortex-nowrap">{row.started_at_local ?? 'not reported'}</td>
                <td><RecessedWell>{l.sessions.some(item => item.provider_session_id === row.provider_session_id) ? 'Demo active' : row.ended_at_local ?? (l.showcase ? 'still running' : 'not reported')}</RecessedWell></td>
                <td className="cortex-align-end"><Button variant="secondary" size="small" data-session={row.provider_session_id} disabled={!l.canResume(row)} onClick={() => l.resumeSession(row)}>Resume</Button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6}>{history.error?.message ?? (history.isPending ? 'Loading sessions…' : 'No sessions returned')}</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}
