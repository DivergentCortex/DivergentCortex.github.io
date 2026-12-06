import { Button } from '@/core/components/Button'
import { Dialog, DialogHeading } from '@/core/components/Dialog'
import { Card } from '@/core/components/Surface'
import { DepthSection } from './DepthSection'
import type { DepthItem, ProductDepth } from './depthTypes'

interface DepthViewProps {
  open: boolean
  onClose: () => void
  /** The doorway's display name. */
  name: string
  depth: ProductDepth
}

function Sections({ items }: { items: readonly DepthItem[] }) {
  return <div className="portal__depth-list">
    {items.map(item => <DepthSection key={item.title} title={item.title} text={item.text} points={item.points} />)}
  </div>
}

/** The doorway's engineering depth: what it solves, how it is built, how it differs, where it stands, and where to try it. */
export function DepthView({ open, onClose, name, depth }: DepthViewProps) {
  const title = `${name}: engineering depth`
  return (
    <Dialog layout="custom" open={open} onClose={onClose} title={title} className="portal__depth">
      <DialogHeading title={title} onClose={onClose} closeLabel={`Close ${name} engineering depth`} />
      <div className="portal__depth-body">
        <Card title="The problem"><p>{depth.problem}</p></Card>
        <Card title="Architecture"><Sections items={depth.architecture} /></Card>
        <Card title="Engineering"><Sections items={depth.engineering} /></Card>
        <Card title="How it differs"><p>{depth.differs}</p></Card>
        <Card title="Where it stands"><p>{depth.status}</p></Card>
        <Card title="Explore it">
          <ul className="portal__depth-list">
            {depth.explore.map(entry => <li key={entry.href} className="portal__depth-explore">
              <Button href={entry.href} variant="secondary" size="small">{entry.title}</Button>
              <p>{entry.text}</p>
            </li>)}
          </ul>
        </Card>
      </div>
    </Dialog>
  )
}
