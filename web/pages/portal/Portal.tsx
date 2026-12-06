import { useCallback, useEffect, useRef, useState, type CSSProperties, type WheelEvent } from 'react'
import { Button } from '@/core/components/Button'
import { Card } from '@/core/components/Surface'
import showcase from './showcase.json'
import { BrandMark } from '@/core/components/BrandMark'
import { Backdrop, backdropArtwork as artwork } from '@/core/layout/Backdrop'
import { doors, tagline, title } from './doors'
import './Portal.css'

/** The portal's own film: the doors turning in the fog, as on the showcase portal. */
const portalFilm = '/brand-media/portal-revolver-fog.mp4'
const DWELL_MS = 320
const WHEEL_GAP_MS = 750
const WHEEL_THRESHOLD = 12
const ENTER_MS = 650
const ENTER_MS_REDUCED = 200
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

function offsetOf(index: number, position: number, count: number): number {
  let offset = (((index - position) % count) + count) % count
  if (offset >= count / 2) offset -= count
  return offset
}

export function Portal() {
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
    const destination = new URL(current.href, window.location.href)
    destination.searchParams.set('portal', current.light)
    departure.current = window.setTimeout(() => window.location.assign(destination), reduced ? ENTER_MS_REDUCED : ENTER_MS)
  }, [entering, current])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (entering) return
      if (event.target instanceof HTMLElement && event.target.closest('a, button, input, textarea, select, [contenteditable="true"]')) return
      if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'ArrowLeft') step(-1)
      else if (event.key === 'Enter') enter()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [entering, step, enter])

  useEffect(() => () => {
    window.clearTimeout(dwell.current)
    window.clearTimeout(departure.current)
  }, [])

  // Back/forward can restore this page from the browser's cache exactly as it was when it left: mid-crossing,
  // veil fully lit. Clear the veil on the way out, before the page is frozen, so the restored portal shows no flash.
  const veil = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onPageHide = () => {
      window.clearTimeout(departure.current)
      if (veil.current) { veil.current.style.transition = 'none'; veil.current.style.opacity = '0' }
      setEntering(false)
    }
    const onPageShow = () => {
      setEntering(false)
      window.requestAnimationFrame(() => { if (veil.current) { veil.current.style.transition = ''; veil.current.style.opacity = '' } })
    }
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    return () => {
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('pageshow', onPageShow)
    }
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
      <Backdrop light={current.light} backgroundVideo={portalFilm} />
      <header className="portal__header">
        <div className="portal__lockup">
          <span className="portal__mark"><BrandMark /></span>
          <span className="portal__brand">{title}</span>
          <span className="portal__mark portal__mark--mirror"><BrandMark /></span>
        </div>
        <span className="portal__tagline">{tagline}</span>
      </header>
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
      {import.meta.env.VITE_SHOWCASE && <aside className="portal__showcase" aria-label="About the showcase">
        <Card title={showcase.title} headingTreatment="elevated"
          footer={<Button href={showcase.tour_href} variant="secondary" size="small">{showcase.tour_label}</Button>}>
          <p>{showcase.description}</p>
        </Card>
      </aside>}
      <div className="portal__caption">
        <span className="portal__counter">{ROMAN[active]} / {ROMAN[count - 1]}</span>
        <h1 className="portal__title">{current.display_name}</h1>
        <Button variant="ghost" disabled={!current.href} onClick={enter}>
          {current.action}
        </Button>
        <nav className="portal__nav" aria-label="Doorways">
          {doors.map((door, index) => (
            <Button key={door.id} variant={index === active ? 'primary' : 'quiet'} size="small"
              aria-pressed={index === active} onClick={() => goTo(index)}>
              {door.display_name}
            </Button>
          ))}
        </nav>
      </div>
      <div ref={veil} className="portal__veil" aria-hidden="true" />
    </section>
  )
}
