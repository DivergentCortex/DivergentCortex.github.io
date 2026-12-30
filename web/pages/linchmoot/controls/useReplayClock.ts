import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { setReplayCursor } from '@/core/runtime/showcaseReplay'
import clock from '../config/replay-clock.json'

/**
 * Plays the authored story beats in time order while the demo page is open: each beat moves the replay point
 * to a recorded thread message, and every LinchMoot read answers as of it, so thread rows arrive and task
 * statuses move. It replays from the first beat on every load and releases the point after the last beat.
 */
export function useReplayClock(running: boolean, paused = false): void {
  const client = useQueryClient()
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  useEffect(() => {
    if (!import.meta.env.VITE_SHOWCASE || !running) return
    const beats: readonly number[] = clock.beats
    let beat = 0
    const refresh = () => { void client.invalidateQueries({ queryKey: ['api-response'] }) }
    setReplayCursor(beats[beat])
    refresh()
    const timer = window.setInterval(() => {
      if (pausedRef.current) return
      beat += 1
      if (beat < beats.length) setReplayCursor(beats[beat])
      else {
        window.clearInterval(timer)
        setReplayCursor(null)
      }
      refresh()
    }, clock.interval_ms)
    return () => {
      window.clearInterval(timer)
      setReplayCursor(null)
      refresh()
    }
  }, [running, client])
}
