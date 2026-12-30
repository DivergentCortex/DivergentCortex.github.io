import { useState } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { DataCard } from '@/core/components/DataCard'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ServedTable } from '@/core/components/ServedTable'
import { SourceDialog } from '@/core/components/SourceDialog'
import { FactStrip } from '@/core/layout/FactStrip'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import { useLoggedFailure } from '@/core/runtime/useHeldFailures'
import helpConfig from '../config/help.config.json'
import { text } from '../data/served'
import type { SeriesRow } from '../data/types'
import { TrendChart } from './TrendChart'

interface Destination {
  destination: string
  sent_bytes: number
  received_bytes: number
}

interface ZeekRead {
  rows: Destination[]
  sent_bytes: number
  received_bytes: number
  boundary_flows_omitted: number
  coverage_limited: boolean
  capture_interfaces: string[]
  rate_series: SeriesRow[]
}

export function ZeekBandwidth({ scope, rangeSeconds }: { scope: 'external' | 'lan'; rangeSeconds: number }) {
  const path = '/api/linchmoot/operator/zeek-bandwidth?' + new URLSearchParams({ scope, seconds: String(rangeSeconds) })
  const query = useLiveResponse<ZeekRead>(path, 30000)
  const failure = useLoggedFailure(path, query, 'ZeekBandwidth read')
  const [showHelp, setShowHelp] = useState(false)
  const readings = query.isError ? undefined : query.data
  const help = helpConfig.zeek_bandwidth
  return <>
    <DataCard title="Bandwidth by destination" density="compact" onInfo={() => setShowHelp(true)}>
      {!query.isFetched && <ContentState status="loading" />}
      {failure !== undefined && <ContentState status="unavailable" detail={failure} />}
      {readings && <FactStrip size="compact">
        {readings.rows.length > 0 && <>
          <RecessedWell tone="violet">Sent · {text(readings.sent_bytes, 'B')}</RecessedWell>
          <RecessedWell tone="frost">Received · {text(readings.received_bytes, 'B')}</RecessedWell>
          <RecessedWell>Completed flows · Unattributed</RecessedWell>
        </>}
        {readings.coverage_limited && <RecessedWell tone="warning">Capture starts within the selected range</RecessedWell>}
        {readings.boundary_flows_omitted > 0 && <RecessedWell title="The connection crossed the start or end of the selected range.">Boundary flows omitted · {readings.boundary_flows_omitted}</RecessedWell>}
      </FactStrip>}
      {readings?.rows.length === 0 && <ContentState status="empty" detail="No completed flows wholly within this range." />}
      {readings && readings.rows.length > 0 && <ServedTable label="Top destinations by completed flow bytes"
        columns={[{ label: 'Destination' }, { label: 'Sent', align: 'right' }, { label: 'Received', align: 'right' }]}
        grid="minmax(0, 2fr) repeat(2, minmax(0, 1fr))" minWidth="27rem"
        rows={readings.rows.map(row => ({ cells: [
          { t: row.destination }, { t: text(row.sent_bytes, 'B'), align: 'right' }, { t: text(row.received_bytes, 'B'), align: 'right' },
        ] }))}
        rowKey={index => readings.rows[index].destination} />}
    </DataCard>
    {readings && readings.rate_series.length > 0 &&
      <DataCard title="Sampled open flows · Last 5 min" density="compact" onInfo={() => setShowHelp(true)}>
        <TrendChart title="Sampled open-flow throughput" envelope={{ rows: readings.rate_series }} series="metric" unit="B/s" short />
      </DataCard>}
    {showHelp && <SourceDialog title="Zeek bandwidth" tag={{ label: 'Zeek', tone: 'frost' }}
      shows={help.shows} read={help.read} request={`GET ${path}`}
      fields={Object.entries(help.fields).map(([name, meaning]) => ({ name, meaning }))}
      filters={help.filters} served={Boolean(readings)} freshness={help.freshness} caveats={help.caveats}
      notReported="not reported" onClose={() => setShowHelp(false)} />}
  </>
}
