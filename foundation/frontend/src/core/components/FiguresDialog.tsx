import { useState, type ReactNode } from 'react'
import { Button } from './Button'
import { Dialog } from './Dialog'

/** For a panel whose face is a chart: a key in the panel head that opens the served figures behind it. */
export function FiguresDialog({ title, description, children }: {
  /** The panel's title, which also names the key. */
  title: string
  /** One line saying what the panel's chart shows. */
  description: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button compact variant="quiet" aria-label={`Figures: ${title}`} onClick={() => setOpen(true)}>Figures</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description} focusPanel>{children}</Dialog>
    </>
  )
}
