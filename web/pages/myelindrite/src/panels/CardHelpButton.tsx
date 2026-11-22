import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { cardHelp } from '../data/launcherData'
import type { CardId } from '../data/types'

interface CardHelpButtonProps { card: CardId; onOpen: (card: CardId) => void }

/** The ? in a card header: the example tag first, then the control that opens the card's source dialog. */
export function CardHelpButton({ card, onOpen }: CardHelpButtonProps) {
  const entry = cardHelp[card]
  return <>
    <span className="cortex-tag" data-tone={entry.tag.tone} title={entry.status}>{entry.tag.label}</span>
    <Button variant="quiet" size="small" compact aria-haspopup="dialog" aria-label={'Where the numbers in ' + entry.title + ' come from'} onClick={() => onOpen(card)}>?</Button>
  </>
}
