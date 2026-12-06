import { useCallback, useEffect, useRef, useState } from 'react'
import { previewMilliseconds, transitionMilliseconds } from './tourPacing'

export type TourPresentationPhase = 'preview' | 'entering' | 'presented'

interface TourPresentationOptions {
  /** Semantic key identifying the current application view, modal, or dialog. */
  viewKey: string
  /** Current playback speed multiplier (0.5x to 2x). */
  speed: number
  /** Incremented by Back/Forward history navigation to skip the preview hold immediately. */
  skipToken: number
}

/**
 * Governs the three-stage presentation lifecycle whenever the walkthrough enters a new application view:
 *   1. 'preview'   - Full, unobstructed page or modal with zero dimming, spotlight, or callout.
 *   2. 'entering'  - Spotlight and callout animate smoothly into place.
 *   3. 'presented' - Instructional copy types in and reading/autoplay timers begin.
 * Changing speed mid-preview rescales the remaining preview interval; Back/Next skip directly to 'presented'.
 */
export function useTourPresentationPhase({ viewKey, speed, skipToken }: TourPresentationOptions) {
  const lastView = useRef<string | null>(null)
  const lastSkip = useRef(skipToken)
  const progress = useRef({ viewKey: '', fraction: 0, startedAt: 0, duration: 0 })
  const [phase, setPhase] = useState<TourPresentationPhase>('preview')

  // Synchronously reset to 'preview' (or 'presented' on explicit skip) when the application view changes,
  // so no single frame flashes the old overlay on top of a newly opened page or modal.
  const viewChanged = lastView.current !== viewKey
  const skippedNow = lastSkip.current !== skipToken
  let effectivePhase: TourPresentationPhase = phase
  if (viewChanged || skippedNow) {
    effectivePhase = skippedNow ? 'presented' : 'preview'
  }

  useEffect(() => {
    const isNewView = lastView.current !== viewKey
    const wasSkipped = lastSkip.current !== skipToken
    lastView.current = viewKey
    lastSkip.current = skipToken
    if (wasSkipped) {
      progress.current = { viewKey, fraction: 1, startedAt: performance.now(), duration: 0 }
      setPhase('presented')
      return
    }
    if (isNewView) {
      progress.current = { viewKey, fraction: 0, startedAt: performance.now(), duration: previewMilliseconds(speed) }
      setPhase('preview')
    }
  }, [viewKey, skipToken, speed])

  useEffect(() => {
    if (effectivePhase === 'presented') return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (effectivePhase === 'entering') {
      const duration = reducedMotion ? 0 : transitionMilliseconds()
      const timer = window.setTimeout(() => setPhase('presented'), duration)
      return () => window.clearTimeout(timer)
    }
    const now = performance.now()
    const state = progress.current
    if (state.viewKey === viewKey && state.duration > 0 && state.startedAt > 0) {
      state.fraction = Math.min(1, state.fraction + (now - state.startedAt) / state.duration)
    } else {
      state.viewKey = viewKey
      state.fraction = 0
    }
    const fullDuration = previewMilliseconds(speed)
    state.startedAt = now
    state.duration = fullDuration
    const remaining = Math.max(0, Math.round((1 - state.fraction) * fullDuration))
    const timer = window.setTimeout(() => {
      state.fraction = 1
      setPhase(reducedMotion ? 'presented' : 'entering')
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [effectivePhase, viewKey, speed])

  const skipPreview = useCallback(() => {
    progress.current.fraction = 1
    setPhase('presented')
  }, [])

  return { phase: effectivePhase, skipPreview }
}
