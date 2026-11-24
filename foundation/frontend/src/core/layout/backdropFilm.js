/**
 * One background-film lifecycle shared by the portal and the Foundation backdrop.
 * It keeps the film muted and looping over its poster, pauses it while the tab is hidden,
 * falls back to the still under reduced motion or a media failure, and releases every
 * listener on stop. Each state change and each failure goes to the caller; the caller owns
 * the log record and the visual fallback.
 */
export function createBackdropFilm(video, options = {}) {
  if (!video) throw new Error('createBackdropFilm needs a video element')
  const motion = window.matchMedia(options.mediaQuery ?? '(prefers-reduced-motion: reduce)')
  const onState = options.onState ?? (() => {})
  const onFailure = options.onFailure ?? (() => {})
  let state = ''
  let stopped = false

  const setState = next => {
    if (state === next) return
    state = next
    onState(next)
  }

  const sync = () => {
    if (stopped) return
    if (motion.matches) {
      video.pause()
      setState('still')
      return
    }
    video.muted = true
    if (document.hidden) {
      video.pause()
      setState('film')
      return
    }
    setState('film')
    const attempt = video.play()
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(error => {
        if (stopped) return
        setState('still')
        onFailure({ kind: 'playback', error })
      })
    }
  }

  const onMediaError = event => {
    if (stopped) return
    setState('still')
    onFailure({ kind: 'media', error: event?.currentTarget?.error ?? new Error('Background film media error') })
  }

  const onVisibility = () => sync()
  motion.addEventListener('change', sync)
  document.addEventListener('visibilitychange', onVisibility)
  video.addEventListener('error', onMediaError)

  return {
    start() {
      stopped = false
      sync()
    },
    stop() {
      stopped = true
      motion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', onVisibility)
      video.removeEventListener('error', onMediaError)
      video.pause()
    },
    sync,
    getState() {
      return state
    },
  }
}
