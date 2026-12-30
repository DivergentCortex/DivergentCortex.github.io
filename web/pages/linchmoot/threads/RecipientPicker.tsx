import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { Select } from '@/core/components/FormControls'
import { RecessedWell } from '@/core/components/RecessedWell'
import { fetchResponse } from '@/core/runtime/useApiRows'
import { linchmootRequest } from '../data/liveApi'
import { compactSeatName, type OnlineRoster } from '../data/rosterViews'
import type { MessageRecipients } from './respondPayload'

const addressableAgent = /^[a-z][a-z0-9_-]{2,80}$/i
const reserved = /^(all|fleet|system)$/i

interface RecipientPickerProps {
  enabled: boolean
  recipients: MessageRecipients
  onChange: (recipients: MessageRecipients) => void
}

export function RecipientPicker({ enabled, recipients, onChange }: RecipientPickerProps) {
  const roster = useQuery({
    queryKey: ['linchmoot', 'message-recipient-roster'],
    enabled,
    refetchInterval: enabled ? 15000 : false,
    retry: false,
    queryFn: async ({ signal }) => {
      const agents = new Map<string, string>()
      let page = 1
      for (;;) {
        const path = linchmootRequest('agents', 'roster', { only_online: true, page_size: 100, page })
        const response = await fetchResponse<OnlineRoster & { continuation: number | null }>(path, signal)
        if (!response.ok) throw new Error('LinchMoot did not return the online roster.')
        for (const seat of response.items) {
          if (seat.lifecycle !== 'active' || !seat.project_path ||
            !addressableAgent.test(seat.agent_id) || reserved.test(seat.agent_id)) continue
          const name = compactSeatName(seat, seat.name_project ?? null)
          const project = seat.name_project ?? seat.project_path?.split('/').at(-1)
          const label = [name, seat.name_instance, seat.name_provider, project].filter(Boolean).join(' · ')
          agents.set(seat.agent_id, label)
        }
        if (response.complete) return agents
        if (response.continuation === null || response.continuation <= page || !Number.isInteger(response.continuation)) {
          throw new Error('LinchMoot returned an incomplete online roster.')
        }
        page = response.continuation
      }
    },
  })
  useEffect(() => {
    if (enabled && roster.error) logError(roster.error, { source: 'LinchMoot message recipient roster' })
  }, [enabled, roster.error])
  const chosen = new Set([...recipients.to, ...recipients.cc])
  const options = [...(roster.isError ? [] : roster.data ?? [])]
    .filter(([id]) => !chosen.has(id))
    .sort(([, left], [, right]) => left.localeCompare(right))
    .map(([value, label]) => ({ value, label }))

  return <>
    <div className="cortex-respond__recipient-fields">
      {(['to', 'cc'] as const).map(field => {
        const label = field === 'to' ? 'To' : 'CC'
        return <div className="cortex-respond__field" key={field}>
          <span className="cortex-field-label">{label}</span>
          <Select label={`Add online agent to ${label}`} compact fitTrigger value="" options={options}
            placeholder={options.length || roster.isPending || roster.isError ? 'Add online agent' : 'No more online agents'}
            pending={roster.isPending} disabled={options.length === 0}
            onValueChange={id => {
              if (options.some(option => option.value === id)) onChange({ ...recipients, [field]: [...recipients[field], id] })
            }} />
          {recipients[field].length > 0 && <div className="cortex-respond__recipient-actions">
            {recipients[field].map(id => <Button key={id} variant="secondary" compact
              aria-label={`Remove ${id} from ${label}`}
              onClick={() => onChange({ ...recipients, [field]: recipients[field].filter(agent => agent !== id) })}>
              {roster.data?.get(id) ?? id} ×
            </Button>)}
          </div>}
        </div>
      })}
    </div>
    {roster.isError && <RecessedWell tone="warning" role="status">{roster.error.message}</RecessedWell>}
  </>
}
