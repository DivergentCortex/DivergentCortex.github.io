import { SourceDialog, type SourceTone } from '@/core/components/SourceDialog'
import { cardHelp, dialogText } from '../data/launcherData'
import { isShowcaseLauncher, useLauncherInventory, useSessionHistory, SESSION_HISTORY_REQUEST } from '../data/liveInventory'
import type { SourceValue } from '@/core/components/SourceDialog'
import type { CardId } from '../data/types'

interface HelpDialogProps { card: CardId; onClose: () => void }

/** The shared source dialog shows fields from the same live provider as the card. */
export function HelpDialog({ card, onClose }: HelpDialogProps) {
  const entry = cardHelp[card]
  const { roster } = useLauncherInventory()
  const history = useSessionHistory()
  const route = card === 'fleet' ? '/upstream/synapse/api/synapse/agents?view=roster&only_online=true&page_size=100' : card === 'history' ? SESSION_HISTORY_REQUEST : undefined
  const row = (card === 'fleet' && !roster.error ? roster.data?.items[0] : card === 'history' && !history.isError ? history.data?.rows?.[0] : undefined) as Readonly<Record<string, SourceValue>> | undefined
  const error = card === 'fleet' ? roster.error : card === 'history' ? history.error?.message : null
  return (
    <SourceDialog
      title={entry.title}
      tag={{ label: isShowcaseLauncher ? 'Showcase data' : route ? 'Live provider' : 'Provider unavailable', tone: (isShowcaseLauncher || route ? 'ok' : 'warning') as SourceTone }}
      shows={entry.shows}
      read={entry.read}
      request={isShowcaseLauncher && card === 'history' ? 'MyelinDrite demo session fixture' : route}
      sqlView={null}
      fields={entry.fields.map(field => ({ ...field, value: row?.[field.name] }))}
      served={Boolean(row)}
      filters={entry.filters}
      formula={entry.formula}
      freshness={entry.freshness}
      caveats={isShowcaseLauncher ? ['Project and seat identities are fictional. Launch and resume stop at a browser-local preview.'] : error ? [error, ...entry.caveats] : entry.caveats}
      notReported={dialogText.not_reported}
      onClose={onClose}
    />
  )
}
