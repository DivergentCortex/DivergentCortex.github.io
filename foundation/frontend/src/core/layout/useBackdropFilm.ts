import { useEffect, useRef, useState } from 'react'

/** The film's state: playing, or the still poster (reduced motion, a media error, or a refused autoplay). */
export type BackdropFilmState = 'film' | 'still'

/**
 * Drives one background film: muted and looping, the poster still under prefers-reduced-motion or when the media fails,
 * paused while the tab is hidden. Every listener ties to one AbortController and is released on unmount.
 */
export function useBackdropFilm(source: string | undefined) {
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<BackdropFilmState>(source ? 'film' : 'still')

  useEffect(() => {
    const element = video.current
    if (!source || !element) return
    const controller = new AbortController()
    const { signal } = controller
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const sync = () => {
      if (motion.matches) {
        element.pause()
        setState('still')
        return
      }
      setState('film')
      if (document.hidden) {
        element.pause()
        return
      }
      element.muted = true
      const attempt = element.play()
      if (attempt) attempt.catch(() => setState('still'))
    }

    motion.addEventListener('change', sync, { signal })
    document.addEventListener('visibilitychange', sync, { signal })
    element.addEventListener('error', () => setState('still'), { signal })
    sync()
    return () => {
      controller.abort()
      element.pause()
    }
  }, [source])

  return { video, state }
}
