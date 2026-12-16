import { Button } from '@/core/components/Button'
import { useLauncherInventory } from '../data/liveInventory'
import { launchOptions } from '../data/showcaseLauncher'
import { FORMAT } from '../format/format'
import type { Launcher } from '../launcher/useLauncher'
import type { CardId, Selection } from '../data/types'
import { CardHelpButton } from './CardHelpButton'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Select, Toggle } from '@/core/components/FormControls'
import { Pressable } from '@/core/components/Pressable'

interface LaunchCardProps { launcherState: Launcher; onHelp: (card: CardId) => void }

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
  const currentStep = !sel.project ? '1' : !sel.agent ? '2' : !sel.provider ? '3' : null
  const steps = [
    { n: '1', label: 'Project', value: project?.display_name ?? sel.project ?? 'Choose a project', state: stepState(sel.project, dlg === 'project'), disabled: running,
      meta: project ? 'Synapse project' : 'Synapse project registry', open: () => setDlg('project') },
    { n: '2', label: 'Agent', value: agentValue, state: stepState(sel.agent, dlg === 'agent'), disabled: running || (!launcherState.showcase && !sel.project), meta: agentMeta, open: () => setDlg(sel.project ? 'agent' : 'project') },
    { n: '3', label: 'Provider', value: sel.provider || 'Choose a provider', state: stepState(sel.provider, dlg === 'provider'), disabled: running,
      meta: provider ? provider.provider_vendor : launcherState.showcase ? FORMAT.count(launcherState.providers.length, 'provider') : 'Launcher unavailable', open: () => setDlg('provider') },
  ]
  const effortLocked = (provider && !provider.effort_supported) || (claude && sel.runtime)
  const selects: { key: 'model' | 'effort' | 'mode'; label: string; options: string[]; disabled: boolean }[] = [
    { key: 'model', label: 'model', options: provider ? provider.models : [], disabled: running },
    { key: 'effort', label: !provider || provider.effort_supported ? 'effort' : 'effort · not used by ' + sel.provider, options: !provider || effortLocked ? [] : launcherState.efforts, disabled: running || !!effortLocked },
    { key: 'mode', label: 'execution mode', options: provider ? launcherState.modes : [], disabled: running },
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
            <span><RecessedWell tone="warning" statusIcon="attention">{refusal}</RecessedWell></span>
          </div>
        )}
        {!advisor && (
          <ol className="cortex-steps" aria-label="Choose what to launch">
            {steps.map(step => (
              <li key={step.n}>
                <Pressable className="cortex-step" aria-current={step.n === currentStep ? 'step' : undefined} data-state={step.state} disabled={step.disabled} aria-haspopup="dialog" onClick={step.open}>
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
          {launcherState.showcase && !provider
            ? <Button variant="secondary" size="small" onClick={() => setDlg('provider')}>Choose provider for model settings</Button>
            : selects.map(select => (
            <label key={select.key} className="cortex-launcher-field">
              <span className="cortex-field-label">{select.label}</span>
              <Select compact label={select.label} name={select.key} value={sel[select.key]} disabled={select.disabled || select.options.length === 0} placeholder={effortLocked ? 'Not applicable' : 'choose a provider first'}
                onValueChange={value => update({ [select.key]: value } as Partial<Selection>)} options={select.options.map(option => ({ value: option, label: option }))} />
            </label>
          ))}
        </FactStrip>
        <div className="cortex-launcher-field">
          <span className="cortex-field-label">options</span>
          <FactStrip size="roomy">
            {launchOptions.filter(option => !launcherState.showcase || !option.claudeOnly || claude).map(toggle => {
              const on = sel[toggle.key]
              const disabled = running || (!launcherState.showcase && toggle.key === 'wsl') || (!!toggle.claudeOnly && !claude)
              return (
                <span key={toggle.key} className="cortex-nowrap" title={toggle.title}>
                  <Toggle label={toggle.label} checked={on} disabled={disabled}
                    onCheckedChange={checked => update({ [toggle.key]: checked } as Partial<Selection>)} />
                </span>
              )
            })}
          </FactStrip>
        </div>
      </div>
    </section>
  )
}
