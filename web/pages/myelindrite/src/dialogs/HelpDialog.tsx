import { SourceDialog, type SourceTone } from '../../../../../foundation/frontend/src/core/components/SourceDialog'
import { cardHelp, dialogText } from '../data/launcherData'
import { servedFieldValue } from '../data/servedSample'
import type { CardId } from '../data/types'

interface HelpDialogProps { card: CardId; onClose: () => void }

/** The card's source dialog (DESIGN.md A15): the shared Foundation dialog fed by this card's help entry and its served sample. */
export function HelpDialog({ card, onClose }: HelpDialogProps) {
  const entry = cardHelp[card]
  const sample = entry.sample ?? []
  return (
    <SourceDialog
      title={entry.title}
      tag={{ label: entry.tag.label + ' data', tone: entry.tag.tone as SourceTone }}
      shows={entry.shows}
      read={entry.read}
      request={entry.route ?? undefined}
      sqlView={entry.sql_view}
      fields={entry.fields.map(field => ({ ...field, value: servedFieldValue(sample, field.name) }))}
      served={sample.length > 0}
      filters={entry.filters}
      formula={entry.formula}
      freshness={entry.freshness}
      caveats={entry.caveats}
      foot={entry.status}
      notReported={dialogText.not_reported}
      onClose={onClose}
    />
  )
}
