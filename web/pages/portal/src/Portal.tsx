import { useCallback, useEffect, useRef, useState, type CSSProperties, type WheelEvent } from 'react'
import { Button } from '@/core/components/Button'
import artwork from './portal-master.png'
import { doors } from './doors'
import './Portal.css'

const DWELL_MS = 320
const WHEEL_GAP_MS = 750
const WHEEL_THRESHOLD = 12
const ENTER_MS = 1400
const ENTER_MS_REDUCED = 200
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

function offsetOf(index: number, position: number, doorSlots: number): number {
  let offset = (((index - position) % doorSlots) + doorSlots) % doorSlots
  if (offset >= doorSlots / 2) offset -= doorSlots
  return offset
}

export function Portal() {
  const doorSlots = doors.length
  const [position, setPosition] = useState(0)
  const [entering, setEntering] = useState(false)
  const dwell = useRef<number | undefined>(undefined)
  const departure = useRef<number | undefined>(undefined)
  const lastWheel = useRef(0)
  const active = ((position % doorSlots) + doorSlots) % doorSlots
  const current = doors[active]

  const step = useCallback((delta: number) => {
    window.clearTimeout(dwell.current)
    setPosition((p) => p + delta)
  }, [])

  const goTo = useCallback((index: number) => {
    window.clearTimeout(dwell.current)
    setPosition((p) => p + offsetOf(index, p, doorSlots))
  }, [doorSlots])

  const enter = useCallback(() => {
    if (entering || !current.href) return
    setEntering(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const destination = new URL(current.href, window.location.href)
    destination.searchParams.set('portal', current.light)
    departure.current = window.setTimeout(() => window.location.assign(destination), reduced ? ENTER_MS_REDUCED : ENTER_MS)
  }, [entering, current])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (entering) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [entering, step])

  useEffect(() => () => {
    window.clearTimeout(dwell.current)
    window.clearTimeout(departure.current)
  }, [])

  const onWheel = (event: WheelEvent<HTMLElement>) => {
    const now = Date.now()
    const delta = event.deltaY || event.deltaX
    if (entering || now - lastWheel.current < WHEEL_GAP_MS || Math.abs(delta) < WHEEL_THRESHOLD) return
    lastWheel.current = now
    step(delta > 0 ? 1 : -1)
  }

  return (
    <section className="portal" aria-label="Projects" data-entering={entering || undefined} data-light={current.light} onWheel={onWheel}>
      <div className="portal__atmosphere" style={{ backgroundImage: `url(${artwork})` }} aria-hidden="true" />
      <div className="portal__floor" style={{ backgroundImage: `url(${artwork})` }} aria-hidden="true" />
      <div className="portal__fog" aria-hidden="true" />
      <div className="portal__pillars portal__pillars--left" style={{ backgroundImage: `url(${artwork})` }} aria-hidden="true" />
      <div className="portal__pillars portal__pillars--right" style={{ backgroundImage: `url(${artwork})` }} aria-hidden="true" />
      <div className="portal__stage">
        {doors.map((door, index) => {
          const offset = offsetOf(index, position, doorSlots)
          const isActive = offset === 0
          const hidden = Math.abs(offset) >= 2
          return (
            <a key={door.id} className="portal__door" href={door.href || undefined}
              data-light={door.light} data-hidden={hidden || undefined}
              aria-current={isActive || undefined} aria-label={isActive ? `${door.action}: ${door.display_name}` : `Show ${door.display_name}`}
              tabIndex={isActive && !entering ? 0 : -1}
              style={{ '--portal-offset': offset, '--portal-depth': Math.abs(offset), backgroundImage: `url(${artwork})` } as CSSProperties}
              onClick={(event) => { event.preventDefault(); if (isActive) enter(); else goTo(index) }}
              onMouseEnter={() => { if (!isActive && !entering) dwell.current = window.setTimeout(() => goTo(index), DWELL_MS) }}
              onMouseLeave={() => window.clearTimeout(dwell.current)} />
          )
        })}
      </div>
      <div className="portal__caption">
        <span className="portal__counter">{ROMAN[active]} / {ROMAN[doorSlots - 1]}</span>
        <h1 className="portal__title">{current.display_name}</h1>
        <Button variant="ghost" disabled={!current.href} onClick={enter}>
          {current.href ? current.action : 'Not yet open'}
        </Button>
        <nav className="portal__nav" aria-label="Doorways">
          {doors.map((door, index) => (
            <Button key={door.id} variant="ghost" compact data-light={door.light} aria-pressed={index === active} onClick={() => goTo(index)}>
              {door.display_name}
            </Button>
          ))}
        </nav>
      </div>
      <div className="portal__veil" aria-hidden="true" />
    </section>
  )
}
