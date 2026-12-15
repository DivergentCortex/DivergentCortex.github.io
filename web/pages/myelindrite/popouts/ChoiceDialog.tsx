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
  if (step !== 'project') return <p role="status">{l.refusal}</p>
  if (registry.error) return <p role="status">{registry.error}</p>
  return <ChoiceTileGroup label="Synapse projects" count={projects.length}>
    {projects.map(project => (
      <ChoiceTile key={project.project_path} label={project.display_name ?? project.project_path}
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
      <ChoiceTileSections label={title}><Groups step={step} l={l} /></ChoiceTileSections>
  </Dialog>
}
