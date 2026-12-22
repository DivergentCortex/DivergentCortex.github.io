import type { ReactNode, RefObject } from 'react'
import { Dialog } from '../../components/Dialog'
import { Button } from '../../components/Button'
import { HelpDisclosure } from '../../components/HelpDisclosure'
import type { Coordinate } from './chartTypes'

export function DrillModal({ title, frames, help, onClose, onBack, returnFocus, children }: {
  title: string
  frames: readonly Coordinate[]
  help?: string
  onClose: () => void
  onBack: () => void
  returnFocus: RefObject<HTMLElement | null>
  children: ReactNode
}) {
  // Browser Back steps up one level; Close, Escape and the backdrop close the whole drill, as they close any dialog.
  // The drill opens with its panel focused, so the first Escape is not spent on the Close key's tooltip.
  return <Dialog open focusPanel title={title} historyDepth={frames.length} onHistoryBack={frames.length > 1 ? onBack : onClose} onClose={onClose} returnFocus={returnFocus}
    description={frames.map(frame => JSON.stringify(frame)).join(' > ')}>
    <div><Button compact variant="quiet" disabled={frames.length < 2} onClick={onBack}>Back</Button></div>
    {help && <HelpDisclosure key={title} text={help} />}
    {children}
  </Dialog>
}
