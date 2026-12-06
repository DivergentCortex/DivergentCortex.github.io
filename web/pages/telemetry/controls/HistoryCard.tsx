import { DataCard } from '@/core/components/DataCard'
import { BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import strings from '../config/page-text.json'
import { firstRow } from '../data/served'
import type { ApiData, OpenRows, RowsSpec, SeriesRow } from '../data/types'
import { TrendChart } from './TrendChart'

const titles: Record<string, string> = (strings as { cards: Record<string, string> }).cards

export function HistoryCard({ route, apiData, onRows, drill, destination, compact = true }: {
  route: string
  apiData: ApiData
  onRows: OpenRows
  drill?: Omit<RowsSpec, 'title' | 'trend'>
  destination?: { title: string; open: () => void }
  compact?: boolean
}) {
  const envelope = apiData[route]
  const row = firstRow(apiData, route) as SeriesRow | null
  const title = titles[route]
  const helpId = drill?.helpId ?? 'history'

  return (
    <BalancedCardGridItem>
      <DataCard title={title} chartSurface="transparent" openSubject={destination?.title}
        onOpen={destination?.open ?? (() => onRows({ title, trend: route, ...drill, helpId }))}>
        <TrendChart title={title} envelope={envelope} series="metric" unit={row?.unit ?? ''} name={title} compact={compact} />
      </DataCard>
    </BalancedCardGridItem>
  )
}
