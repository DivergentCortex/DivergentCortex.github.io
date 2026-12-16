import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import { RecessedWell } from '@/core/components/RecessedWell'
import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface InstructionsPanelProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Instructions: the share bar of the composed prompt parts and the size the endpoint reports. */
export function InstructionsPanel({ launcherState: { plan }, onHelp }: InstructionsPanelProps) {
  const activePlan = plan
  const parts = activePlan?.prompt_parts ?? []
  const label = activePlan ? activePlan.prompt_total_size : 'Unavailable'
  return (
    <section aria-label="Composed instructions" className="cortex-launcher-section">
      <div className="cortex-launcher-section__head">
        <h2 className="cortex-section-label">Instructions</h2>
        <div className="cortex-launcher-section__tags">
          <RecessedWell tone={(activePlan && !activePlan.prompt_over_warning ? 'ok' : 'warning')}>{label}</RecessedWell>
          <CardHelpButton card="instructions" onOpen={onHelp} />
        </div>
      </div>
      {activePlan ? <div className="cortex-share">
        <div className="cortex-share__bar cortex-launcher-share-bar" role="img" aria-label={activePlan.prompt_share_label}>
          {parts.map(part => <span key={part.part_slot} className="cortex-share__part" data-slot={part.part_slot} style={{ flexGrow: part.part_bytes }} />)}
        </div>
        <div className="cortex-share__key">
          {parts.map(part => (
            <span key={part.part_slot} className="cortex-share__entry" data-slot={part.part_slot}>
              <span className="cortex-share__dot" />{part.part_name} <RecessedWell className="cortex-share__value">{part.part_size}</RecessedWell>
            </span>
          ))}
        </div>
        {parts.map(part => part.content && <details key={part.part_slot}>
          <summary>{part.part_name}</summary>{part.content}
        </details>)}
      </div> : <p>{import.meta.env.VITE_SHOWCASE ? 'Choose a project to inspect the example instructions.' : LAUNCHER_UNAVAILABLE}</p>}
    </section>
  )
}
