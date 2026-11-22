import type { CardId } from '../data/types'
import type { Launcher } from '../launcher/useLauncher'
import { CardHelpButton } from './CardHelpButton'

interface InstructionsPanelProps { launcherState: Launcher; onHelp: (card: CardId) => void }

/** Instructions: the share bar of the composed prompt parts and the size the endpoint reports. */
export function InstructionsPanel({ launcherState: { plan }, onHelp }: InstructionsPanelProps) {
  const parts = plan ? plan.prompt_parts : []
  const label = plan ? plan.prompt_total_size + (plan.prompt_over_warning ? ' · over ' : ' · under ') + plan.prompt_warning_label : ''
  return (
    <section aria-label="Composed instructions" className="md-section">
      <div className="md-section__head">
        <h2 className="cortex-section-label">Instructions</h2>
        <div className="md-section__tags">
          {plan && <span className={'cortex-badge cortex-tone--' + (plan.prompt_over_warning ? 'warning' : 'ok')}>{label}</span>}
          <CardHelpButton card="instructions" onOpen={onHelp} />
        </div>
      </div>
      <div className="cortex-share">
        <div className="cortex-share__bar md-share-bar" role="img" aria-label={plan?.prompt_share_label}>
          {parts.map(part => <span key={part.part_slot} className="cortex-share__part" data-slot={part.part_slot} style={{ flexGrow: part.part_bytes }} />)}
        </div>
        <div className="cortex-share__key">
          {parts.map(part => (
            <span key={part.part_slot} className="cortex-share__entry" data-slot={part.part_slot}>
              <span className="cortex-share__dot" />{part.part_name} <span className="cortex-share__value">{part.part_size}</span> <span className="cortex-tag" data-tone="warning" title="Example inputs, not live">example</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
