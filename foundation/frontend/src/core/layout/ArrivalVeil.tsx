import { useEffect, useLayoutEffect, useState } from 'react'
import './ArrivalVeil.css'

/**
 * Finishes a portal crossing on the destination page. The portal appends ?portal=<light>
 * to the door's href; this veil starts fully enveloping in that light, opens its edges,
 * then lets the colour fall away to reveal the page. Works across sites because it rides the URL.
 */
const PARAM = 'portal'
// One painted frame of the light, then straight into the fade: the crossing is a flash, not a hold.
const HOLD_MS = 30
const FADE_MS = 500

function arrivalLight(): string | null {
  return new URL(window.location.href).searchParams.get(PARAM)
}

/**
 * The first render draws no veil, as a prerendered document has no address and no crossing, so a
 * hydrating page matches its document whatever the query holds. The crossing is read before the first paint.
 */
export function ArrivalVeil() {
  const [light, setLight] = useState<string | null>(null)
  const [phase, setPhase] = useState<'held' | 'fading' | 'gone'>('gone')

  useLayoutEffect(() => {
    const arrived = arrivalLight()
    if (!arrived) return
    setLight(arrived)
    setPhase('held')
  }, [])

  useEffect(() => {
    if (!light) return
    const url = new URL(window.location.href)
    url.searchParams.delete(PARAM)
    window.history.replaceState(window.history.state, '', url)
    const fade = window.setTimeout(() => setPhase('fading'), HOLD_MS)
    const done = window.setTimeout(() => setPhase('gone'), HOLD_MS + FADE_MS)
    return () => { window.clearTimeout(fade); window.clearTimeout(done) }
  }, [light])

  if (phase === 'gone') return null
  return <div className="arrival-veil" data-light={light} data-phase={phase} aria-hidden="true" />
}
