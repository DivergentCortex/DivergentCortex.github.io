import { DataCard } from '@/core/components/DataCard'
import { BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import strings from '../config/page-text.json'
import { firstRow } from '../data/served'
import type { ApiData, OpenRows, RowsSpec, SeriesRow } from '../data/types'
import { TrendChart } from './TrendChart'

const titles: Record<string, string> = (strings as { cards: Record<string, string> }).cards

export function HistoryCard({ route, apiData, onRows, drill, destination, panels = false, processPanels = false }: {
  route: string
  /** One named panel per series, under the card title the route keeps for that view. */
  panels?: boolean
  /** Process series take named panels on this face, under the route's own title. */
  processPanels?: boolean
  apiData: ApiData
  onRows: OpenRows
  drill?: Omit<RowsSpec, 'title' | 'trend'>
  destination?: { title: string; open: () => void }
}) {
  const envelope = apiData[route]
  const row = firstRow(apiData, route) as SeriesRow | null
  const title = titles[panels ? `${route}_panels` : route]
  const helpId = drill?.helpId ?? 'history'

  return (
    <BalancedCardGridItem>
      <DataCard title={title} chartSurface="transparent" openSubject={destination?.title}
        onOpen={destination?.open ?? (() => onRows({ title, trend: route, ...drill, helpId }))}>
        <TrendChart title={title} envelope={envelope} series="metric" unit={row?.unit ?? ''} name={title} compact panels={panels} processPanels={processPanels} />
      </DataCard>
    </BalancedCardGridItem>
  )
}
