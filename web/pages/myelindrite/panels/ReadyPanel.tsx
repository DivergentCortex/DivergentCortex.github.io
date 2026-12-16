import { useEffect, useRef } from 'react'
import { Button } from '@/core/components/Button'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface ReadyPanelProps { launcherState: Launcher; onHelp: (card: CardId) => void }

function launchLabel(l: Launcher): string {
  if (l.running) return 'Launching...'
  if (!l.ready) return l.showcase ? 'Complete setup' : 'Launch'
  if (l.showcase) return l.sel.resume ? 'Preview resume' : 'Preview launch'
  if (l.advisor) return 'Launch the fleet advisor'
  if (l.sel.resume) return 'Resume session'
  if (l.launchCount == null || l.launchCount < 1) return 'Launch'
  return l.launchCount > 1 ? `Launch ${l.launchCount} agents` : 'Launch agent'
}

/** Ready to launch: the four readiness steps and the one launch control. */
export function ReadyPanel({ launcherState: l, onHelp }: ReadyPanelProps) {
  const { sel, provider, plan, refusal, ready, running, run } = l
  const actions = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (sel.resume) actions.current?.scrollIntoView({ block: 'center' })
  }, [sel.resume])
  const checks = [
    { label: 'Project', value: l.projectName || 'not chosen', state: sel.project ? 'done' : 'pending' },
    { label: 'Agent', value: !sel.agent ? 'not chosen' : sel.agent === 'roster' ? `all project agents · ${l.launchCount != null ? l.launchCount : 'not reported'}` : sel.agent, state: sel.agent ? 'done' : 'pending' },
    { label: 'Provider', value: !sel.provider ? 'not chosen' : sel.provider + ' · ' + sel.model + (provider && provider.effort_supported ? ' · ' + sel.effort : ''), state: !sel.provider ? 'pending' : refusal ? 'blocked' : 'done' },
    { label: 'Instructions', value: !ready || !plan ? refusal || 'after the choices above' : plan.prompt_total_size + (plan.prompt_over_warning ? ' · over ' + plan.prompt_warning_label : ''), state: !ready || !plan ? 'pending' : plan.prompt_over_warning ? 'warning' : 'done' },
  ]
  return (
    <section aria-label="Ready to launch" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Ready to launch</h2>
        <div className="cortex-launcher-section__tags"><CardHelpButton card="ready" onOpen={onHelp} /></div>
      </div>
      <ol className="cortex-readiness">
        {checks.map(check => (
          <li key={check.label} className="cortex-readiness__step" data-state={check.state}>
            <span className="cortex-readiness__mark" />
            <span className="cortex-readiness__name">{check.label}</span>
            <span className="cortex-readiness__value">{check.value}</span>
          </li>
        ))}
      </ol>
      <div ref={actions} className="cortex-launcher-actions">
        <Button variant="primary" size="large" data-launch-preview data-ready={ready} pulse={ready && !refusal && !running && !run} disabled={running || (!l.showcase && (!ready || !!refusal))} onClick={l.launch}>{launchLabel(l)}</Button>
        {sel.resume && <Button variant="quiet" size="small" onClick={() => l.update({ resume: '' })}>Start new instead</Button>}
      </div>
    </section>
  )
}
