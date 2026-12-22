import { useEffect, useRef, useState } from 'react'
import { log, logError } from '@modules/tslogger/browser'
import { createBackdropFilm, type BackdropFilmController, type BackdropFilmFailure } from '@/core/layout/backdropFilm'

/** How long an intro that has started may wait for data before the loop takes over. */
const STALL_LIMIT_MS = 4000

/** What the visitor sees: the still, the film that plays once, or the film that repeats. */
export type IntroLoopPhase = 'poster' | 'intro' | 'loop'

/**
 * Plays the intro film once, then the loop film for as long as the component is mounted.
 * A phase begins only when its film is running, so the previous picture holds until then: the
 * still until the intro runs, the intro's last frame until the loop runs. The caller renders
 * both video elements while `enabled` is true, with the loop layered over the intro.
 *
 * Each film runs under the shared film controller; this hook owns only the change between them.
 * An intro that fails, or that stalls after it has started, hands over to the loop early.
 */
export function useIntroLoop(enabled: boolean, introSrc: string, loopSrc: string) {
  const intro = useRef<HTMLVideoElement>(null)
  const loop = useRef<HTMLVideoElement>(null)
  const [phase, setPhase] = useState<IntroLoopPhase>('poster')

  useEffect(() => {
    const introFilm = intro.current
    const loopFilm = loop.current
    if (!enabled || !introFilm || !loopFilm) return
    const listeners = new AbortController()
    const { signal } = listeners
    let introStarted = false
    let stall: number | undefined
    let loopControl: BackdropFilmController | undefined

    const report = ({ kind, error }: BackdropFilmFailure, film: string) => {
      logError(error ?? new Error('Background film failure'), {
        source: `foundation.intro-loop.${kind}`,
        level: kind === 'playback' ? 'warning' : 'error',
        data: { film },
      })
    }

    const introControl = createBackdropFilm(introFilm, {
      onPlaying: () => {
        introStarted = true
        setPhase('intro')
      },
      onFailure: failure => {
        report(failure, introSrc)
        // A browser that refuses the intro refuses the loop too, so the still stays.
        if (failure.kind === 'media') startLoop()
      },
    })

    // The loop's controller starts here, not with the intro's: a returning tab plays every film under control.
    const startLoop = () => {
      listeners.abort()
      window.clearTimeout(stall)
      introControl.stop()
      loopControl = createBackdropFilm(loopFilm, {
        onPlaying: () => setPhase('loop'),
        onFailure: failure => report(failure, loopSrc),
      })
      loopControl.start()
    }

    introFilm.addEventListener('ended', startLoop, { signal })
    introFilm.addEventListener('waiting', () => {
      // Before the first frame the still covers a slow network, so only a started intro is timed.
      if (!introStarted) return
      window.clearTimeout(stall)
      stall = window.setTimeout(() => {
        log(`Background film intro waited ${STALL_LIMIT_MS} ms for data, starting the loop: film=${introSrc}`, 'warning')
        startLoop()
      }, STALL_LIMIT_MS)
    }, { signal })
    introFilm.addEventListener('playing', () => window.clearTimeout(stall), { signal })
    introFilm.addEventListener('pause', () => window.clearTimeout(stall), { signal })
    introControl.start()

    return () => {
      listeners.abort()
      window.clearTimeout(stall)
      introControl.stop()
      loopControl?.stop()
      setPhase('poster')
    }
  }, [enabled, introSrc, loopSrc])

  useEffect(() => {
    if (phase !== 'poster') log(`Background film on screen: phase=${phase} film=${phase === 'intro' ? introSrc : loopSrc}`, 'info')
  }, [phase, introSrc, loopSrc])

  return { intro, loop, phase }
}
