import { useCallback, useEffect, useRef, useState, type CSSProperties, type WheelEvent } from 'react'
import { Button } from '../components/Button'
import './ArtworkDoorScene.css'

export interface ArtworkDoor {
  id: string
  display_name: string
  href: string
  light: string
  action: string
}

interface ArtworkDoorSceneProps {
  doors: readonly ArtworkDoor[]
  artwork: string
  onNavigate: (door: ArtworkDoor) => void
}

const DWELL_MS = 320
const WHEEL_GAP_MS = 750
const WHEEL_THRESHOLD = 12
const ENTER_MS = 1400
const ENTER_MS_REDUCED = 200
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

function offsetOf(index: number, position: number, count: number): number {
  let offset = (((index - position) % count) + count) % count
  if (offset >= count / 2) offset -= count
  return offset
}

export function ArtworkDoorScene({ doors, artwork, onNavigate }: ArtworkDoorSceneProps) {
  const count = doors.length
  const [position, setPosition] = useState(0)
  const [entering, setEntering] = useState(false)
  const dwell = useRef<number | undefined>(undefined)
  const departure = useRef<number | undefined>(undefined)
  const lastWheel = useRef(0)
  const active = ((position % count) + count) % count
  const current = doors[active]

  const step = useCallback((delta: number) => {
    window.clearTimeout(dwell.current)
    setPosition((p) => p + delta)
  }, [])

  const goTo = useCallback((index: number) => {
    window.clearTimeout(dwell.current)
    setPosition((p) => p + offsetOf(index, p, count))
  }, [count])

  const enter = useCallback(() => {
    if (entering || !current.href) return
    setEntering(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    departure.current = window.setTimeout(() => onNavigate(current), reduced ? ENTER_MS_REDUCED : ENTER_MS)
  }, [entering, current, onNavigate])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (entering) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'ArrowLeft') step(-1)
    }
    const controller = new AbortController()
    window.addEventListener('keydown', onKey, { signal: controller.signal })
    return () => controller.abort()
  }, [entering, step])

  useEffect(() => () => {
    window.clearTimeout(dwell.current)
    window.clearTimeout(departure.current)
  }, [])

  if (!current) return null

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
          const offset = offsetOf(index, position, count)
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
        <span className="portal__counter">{ROMAN[active]} / {ROMAN[count - 1]}</span>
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
