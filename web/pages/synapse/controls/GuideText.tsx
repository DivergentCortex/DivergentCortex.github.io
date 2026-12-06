import { useEffect, useState } from 'react'
import { typingPace } from './tourPacing'
import './GuideText.css'

interface GuideTextProps {
  text: string
  /** Milliseconds to wait before the first character, so the lines of a step type one after another. */
  delay?: number
  /** Milliseconds each character takes to appear; the tour's normal speed when left out. */
  pace?: number
}

/** Types guide copy out character by character; assistive technology and reduced-motion readers get it whole at once. */
export function GuideText({ text, delay = 0, pace = typingPace(1) }: GuideTextProps) {
  return <GuideLine key={text} text={text} delay={delay} pace={pace} />
}

function GuideLine({ text, delay, pace }: Required<GuideTextProps>) {
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [shown, setShown] = useState(instant ? text.length : 0)

  useEffect(() => {
    if (instant) return
    const begin = performance.now() + delay
    let frame = 0
    function type(now: number) {
      const count = Math.min(text.length, Math.max(0, Math.floor((now - begin) / pace)))
      setShown(count)
      if (count < text.length) frame = requestAnimationFrame(type)
    }
    frame = requestAnimationFrame(type)
    return () => cancelAnimationFrame(frame)
  }, [text, delay, pace, instant])

  return <span>
    <span className="synapse-guide-text__spoken">{text}</span>
    <span aria-hidden="true">{text.slice(0, shown)}<span className="synapse-guide-text__pending">{text.slice(shown)}</span></span>
  </span>
}
