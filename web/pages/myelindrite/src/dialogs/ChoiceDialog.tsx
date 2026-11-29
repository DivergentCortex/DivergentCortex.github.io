import { agentPersona, agentPlugin, launcher } from '../data/launcherData'
import { FORMAT } from '../format/format'
import { providerByName, type Launcher } from '../launcher/useLauncher'
import type { DialogStep } from '../data/types'
import { Dialog, DialogHeading } from '@/core/components/Dialog'
import { ChoiceTile, ChoiceTileMonogram, ChoiceTiles } from '@/core/components/ChoiceTile'
import { RecessedWell, type WellTone } from '@/core/components/RecessedWell'
import { ProviderIcon } from '@/core/components/icons/VisageIcons'

interface Tile { key: string; label: string; meta: string; metaTone?: WellTone; on: boolean; icon?: string; provider?: string; monogram?: boolean }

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
      metaTone: p.roster_count ? 'violet' : 'quiet', on: sel.project === p.project_slug, icon: p.project_icon_present && p.icon ? FORMAT.iconUrl(p.icon) : undefined, monogram: true }))
  }
  if (step === 'agent') {
    const choices = plan && 'agent_choices' in plan ? plan.agent_choices : []
    return choices.map(c => ({ key: c.agent_choice, label: c.agent_choice_kind === 'roster' ? 'All project agents' : agentPersona(c.agent_choice),
      meta: c.agent_choice_kind === 'roster' ? (c.agent_choice_meta_count != null ? FORMAT.count(c.agent_choice_meta_count, 'agent') : 'not reported') : agentPlugin(c.agent_choice), metaTone: c.agent_choice_kind === 'roster' && c.agent_choice_meta_count != null ? 'violet' : 'quiet', on: sel.agent === c.agent_choice }))
  }
  if (step === 'model') {
    const p = providerByName(sel.provider)
    return (p ? p.models : []).map(m => ({ key: m, label: m, meta: m === p?.advisor_default_model ? 'advisor default · top model' : m === p?.agent_default_model ? 'agent default' : p?.provider_name ?? '', on: sel.model === m }))
  }
  return launcher.providers.map(p => ({ key: p.provider_name, label: p.provider_name, meta: p.provider_vendor, on: sel.provider === p.provider_name, provider: p.provider_name }))
}

/** One launch step as a dialog of choice tiles; picking a tile closes it and opens the next unchosen step. */
export function ChoiceDialog({ step, launcherState: l, onClose }: ChoiceDialogProps) {
  const title = titleFor(step, l.advisor)
  const tiles = tilesFor(step, l)
  const stepNo = l.advisor ? (step === 'model' ? '2' : '1') : step === 'project' ? '1' : step === 'agent' ? '2' : '3'
  const stepOf = l.advisor ? (l.fromCard ? '2' : '1') : '3'
  const close = () => { l.setFromCard(false); onClose() }
  return <Dialog open layout="custom" title={title} className="md-dialog md-dialog--choice" onClose={onClose}>
      <DialogHeading eyebrow={`step ${stepNo} of ${stepOf}`} title={title} onClose={close}
        notice={<RecessedWell tone="warning" statusIcon="attention">example inputs, not live</RecessedWell>} />
      <ChoiceTiles label={title} style={{ '--tile-min': step === 'provider' ? '11rem' : '13rem' } as React.CSSProperties}>
        {tiles.map(tile => (
          <ChoiceTile key={tile.key} label={tile.label} meta={tile.meta} metaTone={tile.metaTone} selected={tile.on}
            artwork={tile.icon}
            mark={tile.provider !== undefined ? <ProviderIcon provider={tile.provider} size={28} /> : tile.monogram && tile.icon === undefined ? <ChoiceTileMonogram label={tile.label} /> : undefined}
            accent={tile.provider !== undefined ? FORMAT.seat(tile.provider) : undefined}
            onClick={() => l.pick(step, tile.key)} />
        ))}
      </ChoiceTiles>
  </Dialog>
}
