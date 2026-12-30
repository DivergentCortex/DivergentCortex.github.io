import { Button } from '@/core/components/Button'
import { FactStrip } from '@/core/layout/FactStrip'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import './ShowcaseWalkthrough.css'

interface WalkthroughProps {
  title: string
  hint: string
  step: number
  total: number
  cueTitle: string
  narration: string
  completed: boolean
  unavailable: boolean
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

export function ShowcaseWalkthrough({
  title, hint, step, total, cueTitle, narration, completed, unavailable,
  activity, first, last, playing, onPrevious, onNext, onToggle, canDemonstrate, onDemonstrate, onExit,
}: WalkthroughProps) {
  return <Card className="linchmoot-walkthrough" aria-label="LinchMoot walkthrough" headingTreatment="elevated" title={title}
    titleMeta={<RecessedWell tone="frost">Incident walkthrough · {step} of {total}</RecessedWell>}
    actions={<Button variant="quiet" size="small" onClick={onExit}>Exit tour</Button>}
    footer={<FactStrip size="compact">
      <Button variant="quiet" size="small" disabled={first} onClick={onPrevious}>Previous</Button>
      <Button variant="primary" size="small" disabled={last && completed && !playing} onClick={onToggle}>
        {playing ? 'Pause' : first && !completed ? 'Play walkthrough' : 'Play'}
      </Button>
      {canDemonstrate && !completed && <Button variant="quiet" size="small" onClick={onDemonstrate}>Show me</Button>}
      <Button variant="secondary" size="small" onClick={last ? onExit : onNext}>{last ? 'Finish' : 'Next'}</Button>
    </FactStrip>}>
    <div className="linchmoot-walkthrough__copy" aria-live="polite">
      <p>{hint}</p>
      <p><strong>{completed ? 'Shown' : playing ? 'Now showing' : 'Try this'} · {cueTitle}</strong></p>
      <p>{narration}</p>
      {unavailable && <p role="status">Playback paused. The highlighted control is unavailable in this view.</p>}
      {activity && <div role="status" aria-label="Replayed incident update">
        <RecessedWell tone="violet">{activity.sender}</RecessedWell>{' '}
        <span>{activity.title}</span>
      </div>}
    </div>
  </Card>
}
