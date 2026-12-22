import { useIntroLoop } from '@/core/hooks/useIntroLoop'
import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/core/hooks/useReducedMotion'
import './IntroLoopVideo.css'

interface IntroLoopVideoProps {
  /** Plays once, as soon as it can. */
  introSrc: string
  /** Repeats after the intro. Its first frame matches the intro's last frame and its own last frame. */
  loopSrc: string
  /** The still shown under reduced motion, and when no film has started after a second: a slow network, refused playback or failed media. */
  posterSrc: string
  /** `cover` fills the box and crops the frame to it. `contain` shows the whole frame and lets its edges fall off into the void. */
  fit?: 'cover' | 'contain'
}

/**
 * Decorative background film: an intro that hands over to a seamless loop. It fills its positioned
 * parent and crops around `--cortex-media-anchor` (default center); with `fit="contain"` it shows
 * the whole frame at that anchor and the frame's edges fade into `--cortex-void`. `data-phase` names what is
 * running; `poster` means no film has started. The video elements mount only after hydration and
 * never under reduced motion, so the prerendered markup is the poster alone and no film is downloaded. The parent hides it from assistive technology, as Hero does for its media.
 */
export function IntroLoopVideo({ introSrc, loopSrc, posterSrc, fit = 'cover' }: IntroLoopVideoProps) {
  const reducedMotion = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const filmAllowed = mounted && !reducedMotion
  const { intro, loop, phase } = useIntroLoop(filmAllowed, introSrc, loopSrc)
  return (
    <div className="cortex-intro-loop" data-phase={phase} data-fit={fit}>
      {filmAllowed && (
        <>
          <video ref={intro} className="cortex-intro-loop__film" src={introSrc} muted playsInline disablePictureInPicture preload="auto" tabIndex={-1} />
          <video ref={loop} className="cortex-intro-loop__film cortex-intro-loop__repeat" src={loopSrc} muted loop playsInline disablePictureInPicture preload={phase === 'poster' ? 'none' : 'auto'} tabIndex={-1} />
        </>
      )}
      <img className="cortex-intro-loop__film cortex-intro-loop__poster" src={posterSrc} alt="" decoding="async" fetchPriority={reducedMotion ? 'high' : 'low'} />
    </div>
  )
}
