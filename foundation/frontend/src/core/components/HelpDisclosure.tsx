import { useId, useState } from 'react'
import { Button } from './Button'

export function HelpDisclosure({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  return <div>
    <Button variant="quiet" compact aria-expanded={expanded} aria-controls={id}
      onClick={() => setExpanded(value => !value)}>About this chart</Button>
    {expanded && <p id={id}>{text}</p>}
  </div>
}
