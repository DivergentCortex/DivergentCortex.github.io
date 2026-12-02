import { DataCard } from '@/core/components/DataCard'
import { BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import strings from '@telemetry/strings'
import { firstRow } from '../data/served'
import type { ApiData, OpenHelp, OpenRows, RowsSpec, SeriesRow } from '../data/types'
import { TrendChart } from './TrendChart'

const titles: Record<string, string> = strings.cards

export function HistoryCard({ route, apiData, onHelp, onRows, drill, destination, height = 'var(--cortex-chart-compact-trend-height)' }: {
  route: string
  apiData: ApiData
  onHelp: OpenHelp
  onRows: OpenRows
  drill?: Omit<RowsSpec, 'title' | 'trend'>
  destination?: { title: string; open: () => void }
  height?: string
}) {
  const envelope = apiData[route]
  const row = firstRow(apiData, route) as SeriesRow | null
  const title = titles[route]
  const helpId = drill?.helpId ?? 'history'

  return (
    <BalancedCardGridItem>
      <DataCard title={title} chartSurface="transparent" onInfo={() => onHelp(helpId, route)} openSubject={destination?.title}
        onOpen={destination?.open ?? (() => onRows({ title, trend: route, ...drill, helpId }))}>
        <TrendChart title={title} envelope={envelope} series="metric" unit={row?.unit ?? ''} name={title} compact
          height={height} observations={false} />
      </DataCard>
    </BalancedCardGridItem>
  )
}
