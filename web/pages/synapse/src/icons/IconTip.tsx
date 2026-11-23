import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'

export type IconTipTone = WellTone

interface IconTipProps {
  /** The wording the icon stands for. It is the tooltip and the accessible name. */
  tip: string
  tone?: IconTipTone
  /** A Foundation utility icon name. */
  utility?: string
  /** A Foundation status icon; takes precedence over utility. */
  status?: StatusKey
}

/** A Foundation icon in the canonical Foundation RecessedWell (.cortex-metric-pill). The tooltip and accessible name carry the wording the icon replaces. */
export function IconTip({ tip, tone = 'quiet', utility = 'agent', status }: IconTipProps) {
  return (
    <RecessedWell
      tone={tone}
      iconOnly
      iconSize={16}
      statusIcon={status}
      utilityIcon={status ? undefined : utility}
      title={tip}
      role="img"
      ariaLabel={tip}
    />
  )
}
