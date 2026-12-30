import { Button } from '@/core/components/Button'
import './TourTransport.css'

interface TourTransportProps {
  /** Which edge of the screen the controls sit on; they move to the top when the highlighted control is at the bottom. */
  edge: 'top' | 'bottom'
  step: number
  total: number
  playing: boolean
  speed: number
  onBack?: () => void
  advance: { label: string; ready: boolean; onClick?: () => void }
  onPlayback: () => void
  onSpeed: (speed: number) => void
  exitLabel: string
  onExit: () => void
}

const SLOWEST = 0.5
const FASTEST = 2
const SPEED_STEP = 0.25

/** The tour controls: always on screen, so the visitor can pause, go back, change pace or leave at any step. */
export function TourTransport({ edge, step, total, playing, speed, onBack, advance, onPlayback, onSpeed, exitLabel, onExit }: TourTransportProps) {
  return (
    <div className="linchmoot-tour-transport" data-edge={edge} role="toolbar" aria-label="Tour controls">
      <progress className="linchmoot-tour-transport__progress" max={total} value={step} aria-label={`Tour progress, step ${step} of ${total}`} />
      <div className="linchmoot-tour-transport__row">
        <Button variant="secondary" size="small" data-tour-not-action disabled={!onBack} onClick={onBack}>Back</Button>
        <Button variant="primary" size="small" data-tour-playback-control aria-pressed={playing} onClick={onPlayback}>{playing ? 'Pause' : 'Play'}</Button>
        <Button variant="secondary" size="small" data-tour-advance disabled={!advance.ready} onClick={advance.onClick}>{advance.label}</Button>
        <span className="linchmoot-tour-transport__speed" data-tour-playback-control>
          <Button variant="quiet" size="small" disabled={speed <= SLOWEST} onClick={() => onSpeed(speed - SPEED_STEP)}>Slower</Button>
          <output aria-label="Playback speed">{speed}×</output>
          <Button variant="quiet" size="small" disabled={speed >= FASTEST} onClick={() => onSpeed(speed + SPEED_STEP)}>Faster</Button>
        </span>
        <Button variant="quiet" size="small" data-tour-not-action onClick={onExit}>{exitLabel}</Button>
      </div>
    </div>
  )
}
