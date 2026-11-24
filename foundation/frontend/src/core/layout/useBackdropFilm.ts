import { useEffect, useRef, useState } from 'react'
import { logError } from '@modules/tslogger/browser'
import { createBackdropFilm, type BackdropFilmState } from './backdropFilm'

export type { BackdropFilmState }

/**
 * Drives one background film through the shared controller: muted and looping, the poster still
 * under prefers-reduced-motion or when the media fails, paused while the tab is hidden.
 * Every listener belongs to the controller and is released on unmount; every failure is recorded
 * through the canonical browser logger.
 */
export function useBackdropFilm(source: string | undefined) {
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<BackdropFilmState>(source ? 'film' : 'still')

  useEffect(() => {
    const element = video.current
    if (!source || !element) return
    const controller = createBackdropFilm(element, {
      onState: setState,
      onFailure: ({ kind, error }) => {
        logError(error ?? new Error(kind === 'media' ? 'Background film media error' : 'Background film playback refused'), {
          source: `foundation.backdrop.film.${kind}`,
          data: { film: source },
        })
      },
    })
    controller.start()
    return () => controller.stop()
  }, [source])

  return { video, state }
}
