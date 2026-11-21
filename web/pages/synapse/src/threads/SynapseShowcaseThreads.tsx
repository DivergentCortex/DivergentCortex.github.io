import { useState } from 'react'
import { readMessageViews } from '../data/messageViews'
import { showcaseCaptures } from '../data/showcaseData'
import { SynapseThreads } from './SynapseThreads'

/** Showcase entry for the thread rows; page composition remains separate. */
export function SynapseShowcaseThreads() {
  const [staged, setStaged] = useState<ReadonlySet<number>>(() => new Set())
  function stage(message_id: number) {
    setStaged(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }
  return <SynapseThreads views={readMessageViews(showcaseCaptures)} filter="all" order="newest" staged={staged} onStage={stage} />
}
