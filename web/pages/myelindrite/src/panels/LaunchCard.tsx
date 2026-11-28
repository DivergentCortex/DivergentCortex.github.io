import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { agentPersona, agentPlugin, launcher } from '../data/launcherData'
import { FORMAT } from '../format/format'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId, Selection } from '../data/types'
import { CardHelpButton } from './CardHelpButton'
import { FactStrip } from '@/core/layout/FactStrip'

interface LaunchCardProps { launcherState: Launcher; onHelp: (card: CardId) => void }

type ToggleKey = 'cont' | 'monitor' | 'runtime' | 'kitty' | 'collab' | 'debug'
const TOGGLES: { key: ToggleKey | 'wsl'; label: string; title: string; claudeOnly?: boolean }[] = [
  { key: 'cont', label: 'Continue', title: 'Resume the previous session (-Continue). Resume from history wins.' },
  { key: 'monitor', label: 'Agent Teams mode', title: 'Monitored launch (-Monitor, menu [M])' },
  { key: 'runtime', label: 'Custom Runtime', title: 'Launch-Runtime path, claude only (-Runtime)', claudeOnly: true },
  { key: 'kitty', label: 'Kitty remote control', title: 'Per-launch remote control socket (-KittyRemoteControl)' },
  { key: 'collab', label: 'Synapse collab mode', title: 'Menu [S]; passed to Start-AgentSession as -Collab' },
  { key: 'debug', label: 'Claude debug', title: 'Menu [B]; --debug on the next claude launch', claudeOnly: true },
  { key: 'wsl', label: 'WSL mode', title: 'Menu [W]; Windows hosts only' },
]

function stepState(chosen: string | null, open: boolean): string {
  if (chosen) return 'done'
  return open ? 'active' : 'pending'
}

/** The launch settings: advisor provider tiles or the three numbered steps, then the parameter selects and option switches. */
export function LaunchCard({ launcherState, onHelp }: LaunchCardProps) {
  const { sel, update, dlg, setDlg, running, advisor, provider, plan, launchCount, setMode, pickProvider } = launcherState
  const claude = sel.provider === 'claude'
  const project = launcher.projects.find(p => p.project_slug === sel.project) ?? null
  const agentValue = !sel.agent ? 'Choose an agent' : sel.agent === 'roster' ? 'All project agents' : agentPersona(sel.agent)
  const agentMeta = !sel.agent
    ? (sel.project && plan && 'agent_choices_count' in plan ? FORMAT.count(plan.agent_choices_count, 'choice') : 'choose a project first')
    : sel.agent === 'roster' ? (launchCount != null ? FORMAT.count(launchCount, 'agent') : 'not reported') : agentPlugin(sel.agent)
  const steps = [
    { n: '1', label: 'Project', value: sel.project || 'Choose a project', state: stepState(sel.project, dlg === 'project'), disabled: running,
      meta: project ? (project.roster_count ? FORMAT.count(project.roster_count, 'agent') + ' in its roster' : 'any agent') : FORMAT.count(launcher.projects_count, 'project'), open: () => setDlg('project') },
    { n: '2', label: 'Agent', value: agentValue, state: stepState(sel.agent, dlg === 'agent'), disabled: !sel.project || running, meta: agentMeta, open: () => setDlg('agent') },
    { n: '3', label: 'Provider', value: sel.provider || 'Choose a provider', state: stepState(sel.provider, dlg === 'provider'), disabled: running,
      meta: provider ? provider.provider_vendor : FORMAT.count(launcher.providers_count, 'provider'), open: () => setDlg('provider') },
  ]
  const effortLocked = (provider && !provider.effort_supported) || (claude && sel.runtime)
  const selects: { key: 'model' | 'effort' | 'mode'; label: string; options: string[]; disabled: boolean }[] = [
    { key: 'model', label: 'model', options: provider ? provider.models : [], disabled: running },
    { key: 'effort', label: !provider || provider.effort_supported ? 'effort' : 'effort · not used by ' + sel.provider, options: launcher.effort_levels, disabled: running || !!effortLocked },
    { key: 'mode', label: 'execution mode', options: launcher.execution_modes, disabled: running },
  ]
  const providerOptions = launcher.providers

  return (
    <section className="cortex-card" aria-label="Launch">
      <div className="cortex-card__head">
        <h2 className="cortex-card__title">{advisor ? 'Launch the fleet advisor' : 'Launch a specialist'}</h2>
        <div className="cortex-card__actions">
          {(advisor || !launcher.fleet_advisor) && (
            <Button variant="quiet" size="small" disabled={running} onClick={() => setMode(advisor ? 'direct' : 'advisor')}>{advisor ? 'Launch a specialist' : 'Launch the fleet advisor'}</Button>
          )}
          <CardHelpButton card="launch" onOpen={onHelp} />
        </div>
      </div>
      <div className="cortex-card__body md-launch">
        {advisor && (
          <div className="md-field">
            <span className="cortex-field-label">provider</span>
            <div className="cortex-choice-tiles" role="group" aria-label="Advisor provider" style={{ '--tile-min': '8rem' } as React.CSSProperties}>
              {providerOptions.map(p => (
                <button key={p.provider_name} type="button" className="cortex-choice-tile" aria-pressed={sel.provider === p.provider_name} disabled={running}
                  onClick={() => pickProvider(p.provider_name)}>
                  <span className="cortex-choice-tile__swatch" style={{ '--tile-swatch': FORMAT.seat(p.provider_name) } as React.CSSProperties} />
                  <span className="cortex-choice-tile__name">{p.provider_name}</span>
                  <span className="cortex-choice-tile__meta">{p.provider_vendor}</span>
                  <span className="cortex-tag" data-tone="warning" title="Example inputs, not live">example</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {!advisor && (
          <ol className="cortex-steps" aria-label="Choose what to launch">
            {steps.map(step => (
              <li key={step.n}>
                <button type="button" className="cortex-step" data-state={step.state} disabled={step.disabled} aria-haspopup="dialog" onClick={step.open}>
                  <span className="cortex-step__n">{step.n}</span>
                  <span className="cortex-step__label">{step.label}</span>
                  <span className="cortex-step__value">{step.value}</span>
                  <span className="cortex-step__meta">{step.meta}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        <FactStrip size="compact">
          {selects.map(select => (
            <label key={select.key} className="md-field">
              <span className="cortex-field-label">{select.label}</span>
              <select className="cortex-select md-select" data-compact="true" name={select.key} value={sel[select.key]} disabled={select.disabled} aria-label={select.label}
                onChange={event => update({ [select.key]: event.target.value } as Partial<Selection>)}>
                {select.options.length === 0 && <option value="">choose a provider first</option>}
                {select.options.map(option => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </FactStrip>
        <div className="md-field">
          <span className="cortex-field-label">options</span>
          <FactStrip size="roomy">
            {TOGGLES.map(toggle => {
              const on = toggle.key !== 'wsl' && sel[toggle.key]
              const disabled = running || toggle.key === 'wsl' || (!!toggle.claudeOnly && !claude)
              return (
                <label key={toggle.key} className="cortex-toggle-label md-nowrap" title={toggle.title}>
                  <button type="button" role="switch" className="cortex-toggle" data-state={on ? 'checked' : 'unchecked'} aria-checked={on} aria-label={toggle.label} disabled={disabled}
                    onClick={() => toggle.key !== 'wsl' && update({ [toggle.key]: !sel[toggle.key] } as Partial<Selection>)}>
                    <span className="cortex-toggle__thumb" />
                  </button>
                  <span>{toggle.label}</span>
                </label>
              )
            })}
          </FactStrip>
        </div>
      </div>
    </section>
  )
}
