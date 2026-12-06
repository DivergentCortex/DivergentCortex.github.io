import { useId, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Button } from '@/core/components/Button'
import type { DepthItem } from './depthTypes'

/** One architecture or engineering item: its title is the control, and its text and points open beneath it. */
export function DepthSection({ title, text, points }: DepthItem) {
  const [open, setOpen] = useState(false)
  const bodyId = useId()
  const Chevron = open ? ChevronDown : ChevronRight
  return (
    <div className="portal__depth-section">
      <h3 className="portal__depth-heading">
        <Button variant="secondary" size="small" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(value => !value)}>
          <Chevron aria-hidden="true" />
          {title}
        </Button>
      </h3>
      <div id={bodyId} role="region" aria-label={title} hidden={!open}>
        <p>{text}</p>
        {points && points.length > 0 && <ul className="portal__depth-points">
          {points.map(point => <li key={point}>{point}</li>)}
        </ul>}
      </div>
    </div>
  )
}
