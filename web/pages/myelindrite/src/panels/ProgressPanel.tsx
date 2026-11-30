import { launcherExample } from '../data/launcherData'
import { RecessedWell } from '@/core/components/RecessedWell'
import type { CardId } from '../data/types'
import { termState, termTone } from '../launcher/runView'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'
import { StageList } from './StageList'

interface ProgressPanelProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Launch progress: the run's stages while a launch follows, otherwise the plan's pending stages. */
export function ProgressPanel({ launcherState: l, onHelp }: ProgressPanelProps) {
  const fallbackStages = launcherExample.advisor_plan.launch_stages
  const planned = l.advisor
    ? (l.plan && 'launch_stages' in l.plan ? l.plan.launch_stages : fallbackStages)
    : (l.choice?.launch_stages ?? fallbackStages)
  return (
    <section aria-label="Launch progress" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Launch progress</h2>
        <div className="cortex-launcher-section__tags">
          <RecessedWell tone={termTone(l.run)}>{termState(l.run)}</RecessedWell>
          <CardHelpButton card="progress" onOpen={onHelp} />
        </div>
      </div>
      <StageList stages={l.run ? l.run.stages : planned} provider={l.sel.provider} />
    </section>
  )
}
