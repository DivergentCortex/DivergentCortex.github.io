import { Button } from '@/core/components/Button'
import { useLauncherInventory } from '../data/liveInventory'
import { FORMAT } from '../format/format'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId, Selection } from '../data/types'
import { CardHelpButton } from './CardHelpButton'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Select, Toggle } from '@/core/components/FormControls'
import { Pressable } from '@/core/components/Pressable'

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
  const { sel, update, dlg, setDlg, running, advisor, provider, plan, launchCount, setMode, refusal } = launcherState
  const claude = sel.provider === 'claude'
  const { projects, roster, agents } = useLauncherInventory()
  const project = projects.find(row => row.project_path === sel.project)
  const agentValue = !sel.agent ? 'Choose an agent' : sel.agent === 'roster' ? 'All project agents' : launcherState.agentName ?? sel.agent
  const agentMeta = !sel.agent
    ? (sel.project && plan && 'agent_choices_count' in plan ? FORMAT.count(plan.agent_choices_count, 'choice') : 'choose a project first')
    : sel.agent === 'roster' ? (launchCount != null ? FORMAT.count(launchCount, 'agent') : 'not reported') : ''
  const steps = [
    { n: '1', label: 'Project', value: project?.display_name ?? sel.project ?? 'Choose a project', state: stepState(sel.project, dlg === 'project'), disabled: running,
      meta: project ? 'Synapse project' : 'Synapse project registry', open: () => setDlg('project') },
    { n: '2', label: 'Agent', value: agentValue, state: stepState(sel.agent, dlg === 'agent'), disabled: !sel.project || running, meta: agentMeta, open: () => setDlg('agent') },
    { n: '3', label: 'Provider', value: sel.provider || 'Choose a provider', state: stepState(sel.provider, dlg === 'provider'), disabled: running,
      meta: provider ? provider.provider_vendor : launcherState.showcase ? 'Demo provider catalog' : 'Launcher unavailable', open: () => setDlg('provider') },
  ]
  const effortLocked = (provider && !provider.effort_supported) || (claude && sel.runtime)
  const selects: { key: 'model' | 'effort' | 'mode'; label: string; options: string[]; disabled: boolean }[] = [
    { key: 'model', label: 'model', options: provider ? provider.models : [], disabled: running },
    { key: 'effort', label: !provider || provider.effort_supported ? 'effort' : 'effort · not used by ' + sel.provider, options: provider?.effort_supported ? launcherState.efforts : [], disabled: running || !!effortLocked },
    { key: 'mode', label: 'execution mode', options: launcherState.modes, disabled: running },
  ]

  return (
    <section className="cortex-card" aria-label="Launch">
      <div className="cortex-card__head">
        <h2 className="cortex-card__title">{advisor ? 'Launch the fleet advisor' : 'Launch a specialist'}</h2>
        <div className="cortex-card__actions">
          {(advisor || !roster.data || !agents.some(agent => agent.role === 'advisor')) && (
            <Button variant="quiet" size="small" disabled={running} onClick={() => setMode(advisor ? 'direct' : 'advisor')}>{advisor ? 'Launch a specialist' : 'Launch the fleet advisor'}</Button>
          )}
          <CardHelpButton card="launch" onOpen={onHelp} />
        </div>
      </div>
      <div className="cortex-card__body cortex-launcher-form">
        {advisor && (
          <div className="cortex-launcher-field">
            <span className="cortex-field-label">provider</span>
            <span>{launcherState.showcase
              ? <Button variant="secondary" size="small" disabled={running} onClick={() => setDlg('provider')}>{provider?.provider_name ?? 'Choose a provider'}</Button>
              : <RecessedWell tone="warning" statusIcon="attention">{refusal}</RecessedWell>}</span>
          </div>
        )}
        {!advisor && (
          <ol className="cortex-steps" aria-label="Choose what to launch">
            {steps.map(step => (
              <li key={step.n}>
                <Pressable className="cortex-step" data-state={step.state} disabled={step.disabled} aria-haspopup="dialog" onClick={step.open}>
                  <span className="cortex-step__n">{step.n}</span>
                  <span className="cortex-step__label">{step.label}</span>
                  <span className="cortex-step__value">{step.value}</span>
                  <span className="cortex-step__meta">{step.meta}</span>
                </Pressable>
              </li>
            ))}
          </ol>
        )}
        <FactStrip size="compact">
          {selects.map(select => (
            <label key={select.key} className="cortex-launcher-field">
              <span className="cortex-field-label">{select.label}</span>
              <Select compact label={select.label} name={select.key} value={sel[select.key]} disabled={select.disabled || select.options.length === 0} placeholder="choose a provider first"
                onValueChange={value => update({ [select.key]: value } as Partial<Selection>)} options={select.options.map(option => ({ value: option, label: option }))} />
            </label>
          ))}
        </FactStrip>
        <div className="cortex-launcher-field">
          <span className="cortex-field-label">options</span>
          <FactStrip size="roomy">
            {TOGGLES.map(toggle => {
              const on = toggle.key !== 'wsl' && sel[toggle.key]
              const disabled = running || toggle.key === 'wsl' || (!!toggle.claudeOnly && !claude)
              return (
                <span key={toggle.key} className="cortex-nowrap" title={toggle.title}>
                  <Toggle label={toggle.label} checked={on} disabled={disabled}
                    onCheckedChange={checked => toggle.key !== 'wsl' && update({ [toggle.key]: checked } as Partial<Selection>)} />
                </span>
              )
            })}
          </FactStrip>
        </div>
      </div>
    </section>
  )
}
