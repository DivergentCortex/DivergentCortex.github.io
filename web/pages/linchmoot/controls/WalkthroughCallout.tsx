import { useEffect, useId, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Card } from '@/core/components/Surface'
import { RecessedWell } from '@/core/components/RecessedWell'
import { GuideText } from './GuideText'
import { TourSpotlight } from './TourSpotlight'
import { TourTerminal } from './TourTerminal'
import { TourTransport } from './TourTransport'
import walkthrough from '../config/walkthrough.json'
import { stepTypingPace } from './tourPacing'
import { stepKey } from './tourTiming'
import { controlsEdge, placePanel } from './tourPlacement'
import { tourCopy } from './tourCopy'
import { useTourAnchors, type TourAnchors } from './useTourAnchors'
import { useTourPresentationPhase } from './useTourPresentationPhase'
import type { PanelPlacement } from './tourPlacement'
import type { TerminalExample, TourCue } from './tourTypes'
import './WalkthroughCallout.css'

/** Bottom of the viewport the step panel leaves free for the tour controls. */
const TRANSPORT_RESERVE = 88
const TERMINAL_WIDTH = 336
const TERMINAL_GAP = 16
/** Each reading's definition starts typing this many characters' time after the one above it. */
const LEGEND_STAGGER = 36

/** Puts the terminal window on whichever side of the step panel has room for it. */
function terminalPlacement(place: PanelPlacement | null, anchors: TourAnchors | null, inDialog: boolean): 'right' | 'left' | 'stack' {
  if (!place || !anchors || place.side === 'dock') return inDialog ? 'right' : 'left'
  if (place.left + anchors.panel.width + TERMINAL_GAP + TERMINAL_WIDTH <= anchors.viewport.width) return 'right'
  return place.left - TERMINAL_GAP - TERMINAL_WIDTH >= 0 ? 'left' : 'stack'
}

interface WalkthroughCalloutProps {
  cue: TourCue
  /** Semantic key identifying the current application view, modal, or dialog for the unobstructed preview phase. */
  viewKey: string
  /** Incremented by history jumps (Back/Forward) to skip the unobstructed preview hold immediately. */
  skipToken: number
  step: number
  total: number
  onNext?: () => void
  onBack?: () => void
  onForward?: () => void
  nextLabel?: string
  requireExpanded?: boolean
  finished?: boolean
  inDialog?: boolean
  playing: boolean
  playbackSpeed: number
  onPlayback: () => void
  onSpeedChange: (speed: number) => void
  terminalExample?: TerminalExample
  pointerTarget: HTMLElement | null
  onCopy: (copy: string | null) => void
  onExit: () => void
  /** The timing recorder panel, present only while the tour is being authored on this machine. */
  recorder?: ReactNode
  pageIntroduction?: string
}

export function WalkthroughCallout({
  cue, viewKey, skipToken, step, total, onNext, onBack, onForward, nextLabel = 'Next', requireExpanded = false, finished, inDialog = false,
  playing, playbackSpeed, onPlayback, onSpeedChange, terminalExample, pointerTarget, onCopy, onExit, recorder, pageIntroduction,
}: WalkthroughCalloutProps) {
  const id = useId()
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  const { phase, skipPreview } = useTourPresentationPhase({ viewKey, speed: playbackSpeed, skipToken })
  const overlayVisible = phase !== 'preview'
  const presented = phase === 'presented'
  const { host, anchors } = useTourAnchors(cue, id, inDialog, overlayVisible, panel)
  const expanded = anchors?.expanded ?? false
  const baseCopy = tourCopy(cue, expanded, anchors?.showingResult ?? false, !playing)
  const copy = pageIntroduction && !baseCopy.changed ? { ...baseCopy, lead: `${pageIntroduction} ${baseCopy.lead}`, text: `${pageIntroduction} ${baseCopy.text}` } : baseCopy
  const pointer = useMemo(() => presented && pointerTarget?.isConnected ? pointerTarget.getBoundingClientRect() : null, [presented, pointerTarget])

  // Instructional reading and autoplay timers begin ONLY after the unobstructed page preview and overlay entrance complete.
  useEffect(() => {
    onCopy(presented ? copy.text : null)
    return () => onCopy(null)
  }, [presented, copy.text, onCopy])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('[role="dialog"]')) onExit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onExit])

  const ready = !requireExpanded || expanded || (anchors?.showingResult ?? false)
  const handleBack = onBack ? () => { skipPreview(); onBack() } : undefined
  const handleAdvanceClick = onForward
    ? () => { skipPreview(); onForward() }
    : !overlayVisible
      ? skipPreview
      : onNext
  const advance = onForward
    ? { label: 'Next', ready: true, onClick: handleAdvanceClick }
    : !overlayVisible
      ? { label: onNext ? nextLabel : 'Next', ready: true, onClick: handleAdvanceClick }
      : { label: onNext ? nextLabel : 'Next', ready: Boolean(onNext) && ready, onClick: handleAdvanceClick }

  const edge = overlayVisible && anchors ? controlsEdge(anchors.bounds, anchors.viewport, TRANSPORT_RESERVE) : 'bottom'
  const place = overlayVisible && anchors ? placePanel(anchors.bounds, anchors.panel, anchors.viewport, { edge, size: TRANSPORT_RESERVE }) : null
  const docked = !place || place.side === 'dock'
  const example = terminalExample ?? cue.example
  const terminalSide = example ? terminalPlacement(place, anchors, inDialog) : undefined
  const pace = stepTypingPace(stepKey(cue.selector, cue.title), copy, playbackSpeed)
  // Each line starts typing when the one before it has finished.
  const whyAt = copy.lead.length * pace
  const legendAt = whyAt + (copy.why?.length ?? 0) * pace
  // A step that waits for the visitor's own click says so once the words above it have typed.
  const asksForClick = presented && !playing && !advance.ready && !cue.manual
  const promptAt = legendAt + (copy.legend ? (copy.legend.length + 2) * LEGEND_STAGGER * pace : 0)
  const actionableTarget = Boolean(anchors?.actionable || (!expanded && !advance.ready && !cue.legend))
  if (!host) return null

  return createPortal(
    <div className="linchmoot-tour-layer" data-tour-layer data-tour-phase={phase}>
      {overlayVisible && anchors && (
        <TourSpotlight targets={anchors.targets} pointer={pointer} phase={phase} actionable={actionableTarget} />
      )}
      {overlayVisible && (
        <div ref={setPanel} className="linchmoot-tour-callout" data-phase={phase} data-side={place?.side ?? 'dock'} data-in-dialog={inDialog || undefined}
          data-waiting={docked || undefined} data-pending={(anchors && anchors.panel.height === 0) || undefined}
          style={place && !docked ? { top: place.top, left: place.left, '--tour-arrow': `${place.arrow}px` } as CSSProperties : undefined}>
          <Card className="linchmoot-tour-callout__card" title={copy.title}
            titleMeta={<>
              <RecessedWell tone="frost">Step {step} of {total}</RecessedWell>
              {cue.clock && <RecessedWell tone="sodium" ariaLabel={`Scenario time ${cue.clock}`}>{cue.clock}</RecessedWell>}
            </>}>
            <div id={id} aria-live="polite" className="linchmoot-tour-callout__copy">
              {copy.changed && <span className="cortex-field-label linchmoot-tour-callout__changed">What changed</span>}
              <p className="linchmoot-tour-callout__lead"><GuideText text={copy.lead} pace={pace} active={presented} /></p>
              {copy.why && <p className="linchmoot-tour-callout__why"><span className="cortex-field-label">Why it matters</span> <GuideText text={copy.why} delay={whyAt} pace={pace} active={presented} /></p>}
              {copy.legend && <ul className="linchmoot-tour-legend">
                {copy.legend.map((entry, index) => <li key={entry.reading} className="linchmoot-tour-legend__item" data-reading={entry.reading}>
                  <strong>{entry.title}</strong>
                  <GuideText text={entry.text} delay={legendAt + index * LEGEND_STAGGER * pace} pace={pace} active={presented} />
                </li>)}
              </ul>}
              {asksForClick && <RecessedWell tone="frost" className="linchmoot-tour-callout__prompt">
                <GuideText text={walkthrough.manual_prompt} delay={promptAt} pace={pace} active={presented} />
              </RecessedWell>}
            </div>
          </Card>
          {example && terminalSide && <TourTerminal example={example} side={terminalSide} />}
        </div>
      )}
      {recorder}
      <TourTransport edge={edge} step={step} total={total} playing={playing} speed={playbackSpeed} onBack={handleBack} advance={advance}
        onPlayback={onPlayback} onSpeed={onSpeedChange} exitLabel={finished && ready ? 'Finish tour' : 'Exit tour'} onExit={onExit} />
    </div>,
    host,
  )
}
