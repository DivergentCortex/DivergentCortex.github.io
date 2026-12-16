import helpConfig from '../config/help.config.json'
import type { CardHelp, CardId } from './types'

const cards = (helpConfig as unknown as { cards: Record<CardId, CardHelp> }).cards
export const dialogText = (helpConfig as unknown as { dialog: Record<string, string> }).dialog

export const LAUNCHER_UNAVAILABLE = 'MyelinDrite has no reachable launcher API.'

export function cardHelp(card: CardId): CardHelp {
  const entry = cards[card]
  if (!import.meta.env.VITE_SHOWCASE) return entry
  const source = card === 'fleet' ? 'Demo roster' : card === 'history' ? 'Demo sessions' : 'Browser preview'
  const shows = card === 'launch' ? 'Choose a project, specialist and provider from the demo inventory.'
    : card === 'history' ? 'Resume loads a matching example session into the launcher.' : entry.shows
  return {
    ...entry, shows, tag: { label: source, tone: 'quiet' }, status: source, read: source,
    freshness: 'Fixed examples and your current selections.',
    caveats: ['No live process starts or resumes in this demo.'],
  }
}
