import { DataCard } from '@/core/components/DataCard'
import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { BarsChart } from '../controls/BarsChart'
import type { ApiData, OpenHelp, OpenRows } from '../data/types'

const rankings = [
  { title: strings.cards.top_cpu, helpId: 'top_cpu', route: 'top_cpu', metric: 'CPU', units: '%' },
  { title: strings.cards.top_rss, helpId: 'top_rss', route: 'memory_processes', metric: 'Resident', units: 'MiB' },
] as const

export function ProcessesArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  return (
    <Page>
      <PageHeader title={strings.areas.processes.title} description={strings.areas.processes.description} />
      <BalancedCardGrid>
        {rankings.map(({ title, helpId, route, metric, units }) => (
          <BalancedCardGridItem key={route}>
            <DataCard title={title} onInfo={() => onHelp(helpId)}
              onOpen={apiData[route]?.rows?.length ? () => onRows({ title, helpId, route, rowId: 'PID', columns: [
                { col: 'Cmd' }, { col: 'PID', id: true }, { col: metric, unit: units },
              ] }) : undefined}>
              <BarsChart title={title} units={units} envelope={apiData[route]} category="chartLabel" value={metric} firstAtTop />
            </DataCard>
          </BalancedCardGridItem>
        ))}
      </BalancedCardGrid>
    </Page>
  )
}
