import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { agentPersona, agentPlugin, launcher } from '../data/launcherData'
import { FORMAT } from '../format/format'
import { providerByName, type Launcher } from '../launcher/useLauncher'
import type { DialogStep } from '../data/types'
import { useModalLayer } from './useModalLayer'

interface Tile { key: string; label: string; meta: string; on: boolean; icon?: string; swatch?: string; plain?: boolean }

interface ChoiceDialogProps { step: Exclude<DialogStep, null>; launcherState: Launcher; onClose: () => void }

function titleFor(step: Exclude<DialogStep, null>, advisor: boolean): string {
  if (step === 'project') return 'Choose a project'
  if (step === 'agent') return 'Choose an agent'
  if (step === 'model') return 'Choose the advisor model'
  return advisor ? 'Choose the advisor provider' : 'Choose a provider'
}

function tilesFor(step: Exclude<DialogStep, null>, l: Launcher): Tile[] {
  const { sel, plan } = l
  if (step === 'project') {
    return launcher.projects.map(p => ({ key: p.project_slug, label: p.project_slug, meta: p.roster_count ? FORMAT.count(p.roster_count, 'agent') : 'any agent',
      on: sel.project === p.project_slug, icon: p.project_icon_present && p.icon ? FORMAT.iconUrl(p.icon) : undefined, plain: !p.project_icon_present }))
  }
  if (step === 'agent') {
    const choices = plan && 'agent_choices' in plan ? plan.agent_choices : []
    return choices.map(c => ({ key: c.agent_choice, label: c.agent_choice_kind === 'roster' ? 'All project agents' : agentPersona(c.agent_choice),
      meta: c.agent_choice_kind === 'roster' ? (c.agent_choice_meta_count != null ? FORMAT.count(c.agent_choice_meta_count, 'agent') : 'not reported') : agentPlugin(c.agent_choice), on: sel.agent === c.agent_choice, plain: true }))
  }
  if (step === 'model') {
    const p = providerByName(sel.provider)
    return (p ? p.models : []).map(m => ({ key: m, label: m, meta: m === p?.advisor_default_model ? 'advisor default · top model' : m === p?.agent_default_model ? 'agent default' : p?.provider_name ?? '', on: sel.model === m, plain: true }))
  }
  return launcher.providers.map(p => ({ key: p.provider_name, label: p.provider_name, meta: p.provider_vendor, on: sel.provider === p.provider_name, swatch: FORMAT.seat(p.provider_name) }))
}

/** One launch step as a dialog of choice tiles; picking a tile closes it and opens the next unchosen step. */
export function ChoiceDialog({ step, launcherState: l, onClose }: ChoiceDialogProps) {
  const panel = useModalLayer(onClose)
  const title = titleFor(step, l.advisor)
  const tiles = tilesFor(step, l)
  const stepNo = l.advisor ? (step === 'model' ? '2' : '1') : step === 'project' ? '1' : step === 'agent' ? '2' : '3'
  const stepOf = l.advisor ? (l.fromCard ? '2' : '1') : '3'
  return <>
    <div className="cortex-dialog-overlay" onClick={onClose} />
    <div ref={panel} className="cortex-dialog md-dialog md-dialog--choice" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <div className="cortex-dialog-heading">
        <div className="md-dialog__title md-dialog__title--stack">
          <span className="cortex-field-label">step {stepNo} of {stepOf}</span>
          <h2 className="md-display">{title}</h2>
        </div>
        <Button variant="quiet" size="small" onClick={() => { l.setFromCard(false); onClose() }}>Close</Button>
      </div>
      <div className="cortex-choice-tiles md-tiles" role="group" aria-label={title} style={{ '--tile-min': step === 'provider' ? '9rem' : '11rem' } as React.CSSProperties}>
        {tiles.map(tile => (
          <button key={tile.key} type="button" className="cortex-choice-tile" data-plain={tile.plain ? '' : undefined} aria-pressed={tile.on} onClick={() => l.pick(step, tile.key)}>
            {tile.icon && <span className="cortex-choice-tile__icon" style={{ background: 'center / cover no-repeat ' + tile.icon }} />}
            {tile.swatch && <span className="cortex-choice-tile__swatch" style={{ '--tile-swatch': tile.swatch } as React.CSSProperties} />}
            <span className="cortex-choice-tile__name">{tile.label}</span>
            <span className="cortex-choice-tile__meta">{tile.meta}</span>
            <span className="cortex-tag" data-tone="warning" title="Example inputs, not live">example</span>
          </button>
        ))}
      </div>
    </div>
  </>
}
