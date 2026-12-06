import { Button } from '@/core/components/Button'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'

interface WalkthroughProps {
  title: string
  hint: string
  activity: { sender: string; title: string } | null
  first: boolean
  last: boolean
  playing: boolean
  onPrevious: () => void
  onNext: () => void
  onToggle: () => void
  canDemonstrate: boolean
  onDemonstrate: () => void
  onExit: () => void
}

export function ShowcaseWalkthrough({ title, hint, activity, first, last, playing, onPrevious, onNext, onToggle, canDemonstrate, onDemonstrate, onExit }: WalkthroughProps) {
  return <section aria-label="Synapse walkthrough">
    <FactStrip size="compact">
      <RecessedWell tone="frost"><strong aria-live="polite">{title}</strong></RecessedWell>
      <Button variant="quiet" size="small" disabled={first} onClick={onPrevious}>Previous</Button>
      <Button variant="quiet" size="small" disabled={last} onClick={onToggle}>{playing ? 'Pause' : 'Play'}</Button>
      {canDemonstrate && <Button variant="quiet" size="small" onClick={onDemonstrate}>Show me</Button>}
      <Button variant="secondary" size="small" onClick={last ? onExit : onNext}>{last ? 'Finish' : 'Next'}</Button>
      {!last && <Button variant="quiet" size="small" onClick={onExit}>Exit tour</Button>}
    </FactStrip>
    <p aria-live="polite">{hint}</p>
    {activity && <div role="status" aria-label="Replayed incident update">
      <RecessedWell tone="violet">{activity.sender}</RecessedWell>{' '}
      <span>{activity.title}</span>
    </div>}
  </section>
}
