import './LauncherTour.css'
import walkthrough from '../config/walkthrough.json'
import { useCallback, useEffect, useRef, useState } from 'react'
import { WalkthroughCallout } from '../../linchmoot/controls/WalkthroughCallout'
import { useTourAutoplay } from '../../linchmoot/controls/useTourAutoplay'
import { stepKey } from '../../linchmoot/controls/tourTiming'
import type { TourCue } from '../../linchmoot/controls/tourTypes'
import type { Launcher } from './useLauncher'

const steps: TourCue[] = walkthrough

export function LauncherTour({ launcher, exit }: { launcher: Launcher; exit: () => void }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [copy, setCopy] = useState<string | null>(null)
  const history = useRef<Parameters<Launcher['restorePreview']>[0][]>([])
  const pause = useCallback(() => setPlaying(false), [])
  const cue = steps[index]
  const finished = index === steps.length - 1
  const view = launcher.dlg ?? (launcher.runOpen ? 'receipt' : 'launcher')
  const pointer = useTourAutoplay({
    enabled: !launcher.running, playing, speed, copy, step: stepKey(cue.selector, cue.title), run: 0,
    orientation: null, selector: cue.act ? cue.selector : '[data-tour-advance]',
    navigation: true, project: '', revising: false, onPause: pause,
  })

  function advance() {
    if (finished) return exit()
    const { sel, dlg, run, runOpen, sessions } = launcher
    history.current.push({ sel, dlg, run, runOpen, sessions })
    setIndex(index + 1)
  }

  function back() {
    const snapshot = history.current.pop()
    if (!snapshot) return
    launcher.restorePreview(snapshot)
    setIndex(index - 1)
  }

  useEffect(() => {
    function followClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.target.closest('[data-tour-layer]')) return
      if (cue.act && event.target.closest(cue.selector)) advance()
      else if (event.target.closest('button, a, [role="switch"]')) exit()
    }
    document.addEventListener('click', followClick, true)
    return () => document.removeEventListener('click', followClick, true)
  })

  function next() {
    if (!cue.act) return advance()
    document.querySelector<HTMLElement>(cue.selector)?.click()
  }

  return <WalkthroughCallout cue={cue} viewKey={view} skipToken={0} inDialog={view !== 'launcher'}
    step={index + 1} total={steps.length} playing={playing} playbackSpeed={speed}
    onPlayback={() => setPlaying(value => !value)} onSpeedChange={setSpeed}
    onBack={index ? back : undefined} onNext={launcher.running ? undefined : next} nextLabel={finished ? 'Done' : 'Next'}
    pointerTarget={pointer} onCopy={setCopy} onExit={exit} />
}
