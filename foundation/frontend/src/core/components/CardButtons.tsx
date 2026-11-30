import { CircleHelp, Maximize2 } from 'lucide-react'
import { Button } from './Button'
import { Tooltip } from './Tooltip'

/** The one help button every card and section heading uses: it opens what the piece shows and where it comes from. */
export function HelpButton({ subject, onClick }: { subject: string; onClick: () => void }) {
  return (
    <Tooltip text={`About ${subject}`}>
      <Button compact iconOnly variant="quiet" aria-label={`About ${subject}`} onClick={onClick}>
        <CircleHelp aria-hidden="true" />
      </Button>
    </Tooltip>
  )
}

/** The one expand button every card uses to open its detail. */
export function OpenButton({ subject, onClick }: { subject: string; onClick: () => void }) {
  return (
    <Tooltip text={`Open ${subject}`}>
      <Button compact iconOnly variant="quiet" aria-label={`Open ${subject}`} onClick={onClick}>
        <Maximize2 aria-hidden="true" />
      </Button>
    </Tooltip>
  )
}
