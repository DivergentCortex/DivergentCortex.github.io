import helpConfig from '../config/help.config.json'
import type { CardHelp, CardId } from './types'

export const cardHelp = (helpConfig as unknown as { cards: Record<CardId, CardHelp> }).cards
export const dialogText = (helpConfig as unknown as { dialog: Record<string, string> }).dialog

export const LAUNCHER_UNAVAILABLE = 'MyelinDrite has no reachable launcher API.'
