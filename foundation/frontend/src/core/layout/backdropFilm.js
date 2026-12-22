/**
 * One background-film lifecycle, shared by the Foundation backdrop and each film of the
 * intro-then-loop pair. It keeps the film muted, pauses it while the tab is hidden, falls back
 * to the still under reduced motion or a media failure, and releases every listener on stop.
 * Each state change, each time the film is really running, and each failure goes to the caller;
 * the caller owns the log record and the visual fallback.
 */
export function createBackdropFilm(video, options = {}) {
  if (!video) throw new Error('createBackdropFilm needs a video element')
  const motion = window.matchMedia(options.mediaQuery ?? '(prefers-reduced-motion: reduce)')
  const onState = options.onState ?? (() => {})
  const onPlaying = options.onPlaying ?? (() => {})
  const onFailure = options.onFailure ?? (() => {})
  let state = ''
  let stopped = false
  let mediaFailed = false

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
    video.play()?.then(() => {
      if (!stopped) onPlaying()
    }, error => {
      // A pause interrupts play() by design.
      if (stopped || error?.name === 'AbortError') return
      if (video.error) {
        onMediaError()
        return
      }
      setState('still')
      onFailure({ kind: 'playback', error })
    })
  }

  // Failed media rejects play() and fires an error event, so the caller hears of it once.
  const onMediaError = () => {
    if (stopped) return
    setState('still')
    if (mediaFailed) return
    mediaFailed = true
    onFailure({ kind: 'media', error: video.error ?? new Error('Background film media error') })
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
