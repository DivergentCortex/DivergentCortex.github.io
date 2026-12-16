import { useLauncherInventory } from '../data/liveInventory'
import type { Launcher } from '../launcher/useLauncher'
import type { DialogStep } from '../data/types'
import { Dialog, DialogHeading } from '@/core/components/Dialog'
import { ChoiceTile, ChoiceTileGroup, ChoiceTileSections } from '@/core/components/ChoiceTile'

type Step = Exclude<DialogStep, null>

interface ChoiceDialogProps { step: Step; launcherState: Launcher; onClose: () => void }

function titleFor(step: Step, advisor: boolean): string {
  if (step === 'project') return 'Choose a project'
  if (step === 'agent') return 'Choose an agent'
  if (step === 'model') return 'Choose the advisor model'
  return advisor ? 'Choose the advisor provider' : 'Choose a provider'
}

function Groups({ step, l }: { step: Step; l: Launcher }) {
  const { projects, registry } = useLauncherInventory()
  if (l.showcase && step === 'agent') {
    if (!l.projectAgents.length) return <p role="status">No demo specialists for this project. Close and choose another project.</p>
    return <ChoiceTileGroup label={l.projectName ?? "Project agents"} count={l.projectAgents.length}>
      {l.projectAgents.map(agent => <ChoiceTile key={agent.agent_id} data-agent={agent.agent_id}
        project={l.projectName ?? undefined} label={agent.name_agent} meta={agent.role} metaTone="frost" detail={agent.brief} tooltip={agent.agent_id}
        selected={l.sel.agent === agent.agent_id} onClick={() => l.pickAgent(agent.agent_id)} />)}
    </ChoiceTileGroup>
  }
  if (l.showcase && step === 'provider') return <ChoiceTileGroup label="Providers" count={l.providers.length}>
    {l.providers.map(provider => <ChoiceTile key={provider.provider_name} data-provider-choice={provider.provider_name}
      provider={provider.provider_name} label={provider.provider_name} detail={provider.provider_vendor}
      selected={l.sel.provider === provider.provider_name} onClick={() => l.pickProvider(provider.provider_name)} />)}
  </ChoiceTileGroup>
  if (step !== 'project') return <p role="status">{l.refusal}</p>
  if (registry.error) return <p role="status">{registry.error}</p>
  return <ChoiceTileGroup label="Synapse projects" count={projects.length}>
    {projects.map(project => (
      <ChoiceTile meta={l.showcase ? l.catalog.filter(agent => agent.project_path === project.project_path).length + " agents" : undefined} key={project.project_path} project={project.display_name ?? undefined} data-project-choice={project.display_name} label={project.display_name ?? project.project_path}
        selected={l.sel.project === project.project_path} onClick={() => l.pickProject(project.project_path)} />
    ))}
  </ChoiceTileGroup>
}

/** One launch step as a dialog of grouped choice tiles; picking a tile closes it and opens the next unchosen step. */
export function ChoiceDialog({ step, launcherState: l, onClose }: ChoiceDialogProps) {
  const title = titleFor(step, l.advisor)
  const stepNo = l.advisor ? (step === 'model' ? '2' : '1') : step === 'project' ? '1' : step === 'agent' ? '2' : '3'
  const stepOf = l.advisor ? (l.fromCard ? '2' : '1') : '3'
  const close = () => { l.setFromCard(false); onClose() }
  return <Dialog open layout="custom" title={title} className="cortex-launcher-dialog cortex-launcher-dialog--choice" onClose={onClose}>
      <DialogHeading eyebrow={`step ${stepNo} of ${stepOf}`} title={title} onClose={close} />
      <ChoiceTileSections key={step} label={title}><Groups step={step} l={l} /></ChoiceTileSections>
  </Dialog>
}
