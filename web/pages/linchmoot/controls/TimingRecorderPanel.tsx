import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import type { TimingRecorder } from './useTimingRecorder'
import './TimingRecorderPanel.css'

/** Timings read in the unit the profile stores, so the panel and the exported file say the same thing. */
const duration = new Intl.NumberFormat('en', { style: 'unit', unit: 'millisecond', maximumFractionDigits: 0 })

const CLOCK_CONTROL = {
  idle: { action: 'start', label: 'Start recording' },
  recording: { action: 'pause', label: 'Pause recording' },
  paused: { action: 'resume', label: 'Resume recording' },
} as const

interface TimingRecorderPanelProps {
  recorder: TimingRecorder
  step: number
  total: number
  title: string
  /** Returns the tour to a history position, to record that step again. */
  onChoose: (stop: number) => void
  onPreview: () => void
}

/** The authoring panel for recording how long each walkthrough step stays up. */
export function TimingRecorderPanel({ recorder, step, total, title, onChoose, onPreview }: TimingRecorderPanelProps) {
  const { state, steps, saved, elapsed, failure } = recorder
  const recorded = Object.entries(steps)
  const empty = recorded.length === 0
  // The step being recorded is listed before its first action, so the list always marks it.
  const listed = state === 'recording' && recorder.step && !steps[recorder.step]
    ? [...recorded, [recorder.step, undefined] as const] : recorded
  const clockControl = CLOCK_CONTROL[state]
  const reading = state === 'recording' ? `Recording ${duration.format(elapsed)}` : state === 'paused' ? 'Paused' : 'Not recording'

  return (
    <div className="linchmoot-timing-recorder" data-tour-recorder data-tour-playback-control>
      <Card title="Record timing" titleMeta={<RecessedWell tone="frost">Step {step} of {total}</RecessedWell>}>
        <div className="linchmoot-timing-recorder__row">
          <RecessedWell tone={state === 'recording' ? 'sodium' : 'frost'}>{reading}</RecessedWell>
          <RecessedWell>{title}</RecessedWell>
        </div>
        <ul className="linchmoot-timing-recorder__list" aria-label="Recorded steps">
          {listed.map(([key, entry]) => {
            const stop = recorder.stopOf(key)
            return (
              <li key={key}>
                <Button variant="quiet" size="small" disabled={stop === undefined} aria-current={key === recorder.step ? 'step' : undefined}
                  onClick={() => { if (stop !== undefined) onChoose(stop) }}>{key.slice(key.lastIndexOf('|') + 1)}</Button>
                {state === 'recording' && key === recorder.step && <RecessedWell tone="sodium">Recording</RecessedWell>}
                {entry?.actions && <RecessedWell>
                  {entry.actions.map(action => `wait ${duration.format(action.wait_ms)}, pointer ${duration.format(action.pointer_ms)}`).join('; ')}
                </RecessedWell>}
              </li>
            )
          })}
        </ul>
        {failure && <RecessedWell tone="warning" role="status">{failure}</RecessedWell>}
        {/* The buttons come last: the panel is anchored at its foot, so they hold their place as the list grows. */}
        <div className="linchmoot-timing-recorder__row">
          {/* One button for all three states: a control that left the page on its own click would close the open view. */}
          <Button variant={state === 'recording' ? 'secondary' : 'primary'} size="small" onClick={recorder[clockControl.action]}>{clockControl.label}</Button>
          <Button variant="secondary" size="small" disabled={state === 'idle'} onClick={recorder.finish}>Stop recording</Button>
          <Button variant="secondary" size="small" disabled={empty || saved} onClick={recorder.save}>Save recording</Button>
          <Button variant="secondary" size="small" disabled={empty} onClick={() => { recorder.finish(); onPreview() }}>Preview</Button>
          <Button variant="secondary" size="small" disabled={empty} onClick={recorder.exportProfile}>Export timings</Button>
          <Button variant="secondary" size="small" disabled={empty || state !== 'idle'} onClick={recorder.discard}>Discard recording</Button>
        </div>
      </Card>
    </div>
  )
}
