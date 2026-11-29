import { launcher } from '../data/launcherData'
import { FORMAT } from '../format/format'
import { providerByName, type Launcher } from '../launcher/useLauncher'
import type { DialogStep } from '../data/types'
import { Dialog, DialogHeading } from '@/core/components/Dialog'
import { ChoiceTile, ChoiceTileGroup, ChoiceTileSections } from '@/core/components/ChoiceTile'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ProviderIcon } from '@/core/components/icons/VisageIcons'

type Step = Exclude<DialogStep, null>

interface ChoiceDialogProps { step: Step; launcherState: Launcher; onClose: () => void }

function titleFor(step: Step, advisor: boolean): string {
  if (step === 'project') return 'Choose a project'
  if (step === 'agent') return 'Choose an agent'
  if (step === 'model') return 'Choose the advisor model'
  return advisor ? 'Choose the advisor provider' : 'Choose a provider'
}

/** The served groups for this step, each tile drawn from served fields only: label, detail line, description, and identity (provider seat or project hue). */
function Groups({ step, l }: { step: Step; l: Launcher }) {
  const { sel, plan } = l
  const pick = (key: string) => l.pick(step, key)
  if (step === 'project') {
    return launcher.project_groups.map(g => (
      <ChoiceTileGroup key={g.group_label} label={g.group_label} count={g.group_count}>
        {g.group_projects.map(slug => launcher.projects.find(p => p.project_slug === slug)).filter(p => p !== undefined).map(p => (
          <ChoiceTile key={p.project_slug} label={p.project_label} detail={p.project_detail} description={p.project_description} tooltip={p.project_description || undefined}
            accent={`var(--cortex-project-${p.project_identity})`}
            selected={sel.project === p.project_slug} artwork={p.project_icon_present && p.icon ? FORMAT.iconUrl(p.icon) : undefined} onClick={() => pick(p.project_slug)} />
        ))}
      </ChoiceTileGroup>
    ))
  }
  if (step === 'agent') {
    if (!plan || !('agent_choice_groups' in plan)) return null
    return plan.agent_choice_groups.map(g => (
      <ChoiceTileGroup key={g.group_label} label={g.group_label} count={g.group_count}>
        {g.group_choices.map(key => plan.agent_choices.find(c => c.agent_choice === key)).filter(c => c !== undefined).map(c => {
          const entry = launcher.agent_catalog[c.agent_choice]
          const about = entry?.agent_description ?? ''
          const provider = entry?.agent_provider ?? undefined
          return <ChoiceTile key={c.agent_choice} label={c.agent_choice_label} detail={c.agent_choice_detail} description={about} tooltip={about || undefined}
            mark={provider ? <ProviderIcon provider={provider} size={28} /> : undefined} accent={provider ? FORMAT.seat(provider) : undefined}
            selected={sel.agent === c.agent_choice} onClick={() => pick(c.agent_choice)} />
        })}
      </ChoiceTileGroup>
    ))
  }
  if (step === 'model') {
    const p = providerByName(sel.provider)
    if (!p) return null
    return <ChoiceTileGroup label={p.provider_name} count={p.model_choices.length}>
      {p.model_choices.map(m => (
        <ChoiceTile key={m.model_name} label={m.model_name} detail={m.model_role} selected={sel.model === m.model_name}
          mark={<ProviderIcon provider={p.provider_name} size={28} />} accent={FORMAT.seat(p.provider_name)} onClick={() => pick(m.model_name)} />
      ))}
    </ChoiceTileGroup>
  }
  return <ChoiceTileGroup label="Providers" count={launcher.providers_count}>
    {launcher.providers.map(p => (
      <ChoiceTile key={p.provider_name} label={p.provider_name} detail={p.provider_detail} selected={sel.provider === p.provider_name}
        mark={<ProviderIcon provider={p.provider_name} size={28} />} accent={FORMAT.seat(p.provider_name)} onClick={() => pick(p.provider_name)} />
    ))}
  </ChoiceTileGroup>
}

/** One launch step as a dialog of grouped choice tiles; picking a tile closes it and opens the next unchosen step. */
export function ChoiceDialog({ step, launcherState: l, onClose }: ChoiceDialogProps) {
  const title = titleFor(step, l.advisor)
  const stepNo = l.advisor ? (step === 'model' ? '2' : '1') : step === 'project' ? '1' : step === 'agent' ? '2' : '3'
  const stepOf = l.advisor ? (l.fromCard ? '2' : '1') : '3'
  const close = () => { l.setFromCard(false); onClose() }
  return <Dialog open layout="custom" title={title} className="md-dialog md-dialog--choice" onClose={onClose}>
      <DialogHeading eyebrow={`step ${stepNo} of ${stepOf}`} title={title} onClose={close}
        notice={<RecessedWell tone="warning" statusIcon="attention">example inputs, not live</RecessedWell>} />
      <ChoiceTileSections label={title}><Groups step={step} l={l} /></ChoiceTileSections>
  </Dialog>
}
