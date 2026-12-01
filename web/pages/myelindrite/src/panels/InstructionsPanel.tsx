import { launcherExample } from '../data/launcherData'
import { RecessedWell } from '@/core/components/RecessedWell'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface InstructionsPanelProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Instructions: the share bar of the composed prompt parts and the size the endpoint reports. */
export function InstructionsPanel({ launcherState: { plan }, onHelp }: InstructionsPanelProps) {
  const activePlan = plan ?? launcherExample.advisor_plan
  const parts = activePlan.prompt_parts
  const label = activePlan.prompt_total_size + (activePlan.prompt_over_warning ? ' · over ' : ' · under ') + activePlan.prompt_warning_label
  return (
    <section aria-label="Composed instructions" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Instructions</h2>
        <div className="cortex-launcher-section__tags">
          <RecessedWell tone={(activePlan.prompt_over_warning ? 'warning' : 'ok')}>{label}</RecessedWell>
          <CardHelpButton card="instructions" onOpen={onHelp} />
        </div>
      </div>
      <div className="cortex-share">
        <div className="cortex-share__bar cortex-launcher-share-bar" role="img" aria-label={activePlan.prompt_share_label}>
          {parts.map(part => <span key={part.part_slot} className="cortex-share__part" data-slot={part.part_slot} style={{ flexGrow: part.part_bytes }} />)}
        </div>
        <div className="cortex-share__key">
          {parts.map(part => (
            <span key={part.part_slot} className="cortex-share__entry" data-slot={part.part_slot}>
              <span className="cortex-share__dot" />{part.part_name} <RecessedWell className="cortex-share__value">{part.part_size}</RecessedWell> <RecessedWell tone="warning" title="Example inputs, not live">example</RecessedWell>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
