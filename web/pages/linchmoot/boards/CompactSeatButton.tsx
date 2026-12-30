import { useMutation } from '@tanstack/react-query'
import { logError } from '@modules/tslogger/browser'
import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { sendJson } from '@/core/runtime/useApiRows'
import { operatorWriteHeaders } from './OperatorSession'

export function CompactSeatButton({ agentId, available }: { agentId: string; available: boolean }) {
  const request = useMutation({
    mutationFn: async () => {
      const receipt = await sendJson<{ ok: boolean; attempt_id: number }>(`/api/linchmoot/agents/${encodeURIComponent(agentId)}/compact`, {},
        { headers: await operatorWriteHeaders() })
      if (!receipt.ok) throw new Error('LinchMoot did not confirm the compaction request.')
      return receipt
    },
    onError: error => logError(error, { source: 'LinchMoot operator compaction request' }),
  })
  return <div className="cortex-row-list">
    <Button size="small" accent="frost" aria-label={`Compact ${agentId}`} pending={request.isPending} disabled={!available}
      title={available ? 'Queue compaction at the next verified idle prompt' : 'Compaction worker unavailable'}
      onClick={() => request.mutate()}>Compact</Button>
    {request.data && <RecessedWell tone="frost" role="status">Queued</RecessedWell>}
    {request.error && <RecessedWell tone="warning" role="status">{request.error.message}</RecessedWell>}
  </div>
}
