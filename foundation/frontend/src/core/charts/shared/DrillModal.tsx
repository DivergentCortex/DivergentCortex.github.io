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
  return <Dialog open title={title} historyDepth={frames.length} onClose={frames.length > 1 ? onBack : onClose} returnFocus={returnFocus}
    description={frames.map(frame => JSON.stringify(frame)).join(' > ')}>
    <div><Button compact variant="quiet" disabled={frames.length < 2} onClick={onBack}>Back</Button></div>
    {help && <HelpDisclosure key={title} text={help} />}
    {children}
  </Dialog>
}
