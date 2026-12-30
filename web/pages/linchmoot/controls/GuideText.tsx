import { useEffect, useState } from 'react'
import { typingPace } from './tourPacing'
import './GuideText.css'

interface GuideTextProps {
  text: string
  /** Milliseconds to wait before the first character, so the lines of a step type one after another. */
  delay?: number
  /** Milliseconds each character takes to appear; the tour's normal speed when left out. */
  pace?: number
  /** False while the overlay is still animating in; typing begins once true. */
  active?: boolean
}

/** Types guide copy out character by character; assistive technology and reduced-motion readers get it whole at once. */
export function GuideText({ text, delay = 0, pace = typingPace(1), active = true }: GuideTextProps) {
  return <GuideLine key={text} text={text} delay={delay} pace={pace} active={active} />
}

function GuideLine({ text, delay, pace, active }: Required<GuideTextProps>) {
  const instant = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(instant && active ? text.length : 0)

  useEffect(() => {
    if (!active) {
      setShown(0)
      return
    }
    if (instant) {
      setShown(text.length)
      return
    }
    const begin = performance.now() + delay
    let frame = 0
    function type(now: number) {
      const count = Math.min(text.length, Math.max(0, Math.floor((now - begin) / pace)))
      setShown(count)
      if (count < text.length) frame = requestAnimationFrame(type)
    }
    frame = requestAnimationFrame(type)
    return () => cancelAnimationFrame(frame)
  }, [text, delay, pace, instant, active])

  return <span>
    <span className="linchmoot-guide-text__spoken">{text}</span>
    <span aria-hidden="true">{text.slice(0, shown)}<span className="linchmoot-guide-text__pending">{text.slice(shown)}</span></span>
  </span>
}
