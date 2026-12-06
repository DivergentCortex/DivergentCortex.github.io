import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Card } from '@/core/components/Surface'
import './WalkthroughCallout.css'

export interface WalkthroughCue {
  selector: string
  title: string
  before: string
  after: string
  activate: boolean
  result_selector: string | null
}

interface Position {
  top: number
  left: number
  side: 'above' | 'below'
}

export function WalkthroughCallout({ cue, demonstrate, delayMs, onDemonstrated }: {
  cue: WalkthroughCue
  demonstrate: boolean
  delayMs: number
  onDemonstrated: () => void
}) {
  const id = useId()
  const anchor = useRef<HTMLElement | null>(null)
  const activated = useRef(false)
  const [complete, setComplete] = useState(false)
  const [position, setPosition] = useState<Position | null>(null)

  useEffect(() => {
    let frame = 0
    let previousDescription: string | null = null
    const selector = complete && cue.result_selector ? cue.result_selector : cue.selector
    function onTargetClick() {
      activated.current = true
      setComplete(true)
      onDemonstrated()
    }
    function release() {
      if (!anchor.current) return
      anchor.current.removeAttribute('data-walkthrough-highlight')
      if (previousDescription === null) anchor.current.removeAttribute('aria-describedby')
      else anchor.current.setAttribute('aria-describedby', previousDescription)
      anchor.current.removeEventListener('click', onTargetClick)
      anchor.current = null
    }
    function measure() {
      const next = Array.from(document.querySelectorAll<HTMLElement>(selector))
        .find(node => node.getClientRects().length > 0) ?? null
      if (next !== anchor.current) {
        release()
        if (next) {
          anchor.current = next
          previousDescription = next.getAttribute('aria-describedby')
          next.setAttribute('aria-describedby', [previousDescription, id].filter(Boolean).join(' '))
          next.setAttribute('data-walkthrough-highlight', '')
          if (cue.activate && !complete) next.addEventListener('click', onTargetClick)
          next.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        }
      }
      const rect = next?.getBoundingClientRect()
      if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
        setPosition(null)
        return
      }
      const side = rect.top > window.innerHeight / 2 ? 'above' : 'below'
      const top = side === 'above' ? rect.top : rect.bottom
      const left = rect.left + rect.width / 2
      setPosition(current => current?.top === top && current.left === left && current.side === side ? current : { side, top, left })
    }
    function schedule() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] })
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
      window.cancelAnimationFrame(frame)
      release()
    }
  }, [cue, complete, id, onDemonstrated])

  const cueVisible = position !== null
  useEffect(() => {
    if (!demonstrate || !cueVisible || activated.current) return
    const timer = window.setTimeout(() => {
      const target = anchor.current
      if (!target || target.matches(':disabled') || activated.current) return
      if (cue.activate && !target.matches('[aria-checked="true"], [aria-expanded="true"]')) {
        target.click()
        return
      }
      activated.current = true
      if (cue.activate) setComplete(true)
      onDemonstrated()
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [cue.activate, demonstrate, cueVisible, delayMs, onDemonstrated])

  if (!position) return null
  return createPortal(
    <div className="synapse-walkthrough-callout" data-side={position.side}
      style={{ top: position.top, '--walkthrough-x': `${position.left}px` } as CSSProperties} aria-live="polite">
      <Card title={cue.title} headingTreatment="elevated">
        <p id={id}>{complete ? cue.after : cue.before}</p>
      </Card>
    </div>,
    document.body,
  )
}
