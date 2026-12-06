import { Button } from '@/core/components/Button'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'

interface WalkthroughProps {
  title: string
  hint: string
  first: boolean
  last: boolean
  playing: boolean
  onPrevious: () => void
  onNext: () => void
  onToggle: () => void
  onExit: () => void
}

export function ShowcaseWalkthrough({ title, hint, first, last, playing, onPrevious, onNext, onToggle, onExit }: WalkthroughProps) {
  return <section aria-label="Synapse walkthrough">
    <FactStrip size="compact">
      <RecessedWell tone="frost"><strong aria-live="polite">{title}</strong></RecessedWell>
      <Button variant="quiet" size="small" disabled={first} onClick={onPrevious}>Previous</Button>
      <Button variant="quiet" size="small" disabled={last} onClick={onToggle}>{playing ? 'Pause' : 'Play'}</Button>
      <Button variant="secondary" size="small" onClick={last ? onExit : onNext}>{last ? 'Finish' : 'Next'}</Button>
      {!last && <Button variant="quiet" size="small" onClick={onExit}>Exit tour</Button>}
    </FactStrip>
    <p aria-live="polite">{hint}</p>
  </section>
}
