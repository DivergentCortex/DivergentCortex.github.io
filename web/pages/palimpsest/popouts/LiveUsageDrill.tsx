import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { CartesianChart } from '@/core/charts/cartesian/CartesianChart'
import { ContentState } from '@/core/components/ContentState'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import type { CaptureEnvelope, ChartOrModalSpec } from '../data/types'

const dayColumns = { category: 'exact_model', value: 'tracked_tokens' } as const
const projectColumns = { category: 'local_date', value: 'tracked_tokens' } as const

/** Read the selected drill and render the provider rows through Foundation. */
export function LiveUsageDrill({ spec }: { spec: ChartOrModalSpec & { liveDrill: NonNullable<ChartOrModalSpec['liveDrill']> } }) {
  const query = useLiveResponse<CaptureEnvelope>(spec.liveDrill.path, 30000)
  const message = query.error?.message || (query.data?.ok === false ? query.data.error?.message || 'Usage drill failed' : '')
  useEffect(() => {
    if (message) logError(new Error(message), { source: spec.liveDrill.path })
  }, [message, spec.liveDrill.path])
  if (query.isPending) return <ContentState status="loading" />
  if (query.isError || query.data?.ok === false) return <ContentState status="error" detail={message} />
  if (!query.data?.rows) return <ContentState status="unavailable" detail="The response did not report rows." />
  if (query.data.returned === 0) return <ContentState status="empty" />
  return <CartesianChart rows={query.data.rows} columns={spec.liveDrill.category === 'exact_model' ? dayColumns : projectColumns}
    units={spec.units} label={spec.title} plot={spec.liveDrill.plot} />
}
