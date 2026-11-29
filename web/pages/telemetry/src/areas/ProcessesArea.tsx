import { DataCard } from '@/core/components/DataCard'
import { DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { ServedTable } from '@/core/components/ServedTable'
import { valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { rowsOf, stateOf, text } from '../data/served'
import { servedCells, servedColumns } from '../popouts/RowsDialog'
import type { ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

const CARDS: Record<string, string> = strings.cards

const TOP_CPU: readonly ColumnSpec[] = [
  { col: 'pid' }, { col: 'process_name' },
  { col: 'cpu_percent', unit: '%', state: 'cpu_value_state' },
  { col: 'mem_percent', unit: '%', state: 'mem_value_state' },
  { col: 'gpu_mb', unit: 'MB' },
]
const GPU_PROCESSES: readonly ColumnSpec[] = [
  { col: 'pid' }, { col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_relative_percent', unit: '%' },
]

export function ProcessesArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const topCpu = rowsOf(apiData, 'top_cpu')
  const gpuProcesses = rowsOf(apiData, 'gpu_processes')
  const topRss = rowsOf(apiData, 'memory_processes')
  const topVram = rowsOf(apiData, 'vram_processes')

  return (
    <Page>
      <PageHeader title={strings.areas.processes.title} description={strings.areas.processes.description} />

      <PageSection title={strings.sections.cpu_processes} onInfo={() => onHelp('top_cpu')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.top_cpu} onInfo={() => onHelp('top_cpu')}>
              <ServedTable label={CARDS.top_cpu} columns={servedColumns(TOP_CPU)}
                rows={topCpu.map(row => ({ cells: servedCells(row, TOP_CPU) }))}
                grid="5rem minmax(0, 2fr) repeat(3, minmax(0, 1fr))" rowKey={index => `top-cpu-${index}`} />
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.gpu_processes} onInfo={() => onHelp('gpu_processes')}>
              <ServedTable label={CARDS.gpu_processes} columns={servedColumns(GPU_PROCESSES)}
                rows={gpuProcesses.map(row => ({ cells: servedCells(row, GPU_PROCESSES) }))}
                grid="5rem minmax(0, 2fr) repeat(2, minmax(0, 1fr))" rowKey={index => `gpu-processes-${index}`} />
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.memory_gpu} onInfo={() => onHelp('top_rss')}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.top_rss} onInfo={() => onHelp('top_rss')}
              onOpen={() => onRows({ title: CARDS.top_rss, helpId: 'top_rss', route: 'memory_processes', columns: [
                { col: 'process_name' }, { col: 'rss_mb', unit: 'MB', state: 'rss_value_state' }, { col: 'rss_relative_percent', unit: '%' }] })}>
              <DataCardStatsGrid>
                {topRss.map(row => (
                  <DataCardStat key={String(row.process_name)} label={text(row.process_name)} value={text(row.rss_mb, 'MB')}
                    ink={valueStateInk[stateOf(row, 'rss_value_state', 'rss_mb')]} />
                ))}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem>
            <DataCard title={CARDS.top_vram} onInfo={() => onHelp('vram')}
              onOpen={() => onRows({ title: CARDS.top_vram, helpId: 'vram', route: 'vram_processes', columns: [
                { col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_share_percent', unit: '%' }] })}>
              <DataCardStatsGrid>
                {topVram.map(row => (
                  <DataCardStat key={String(row.process_name)} label={text(row.process_name)} value={text(row.vram_mb, 'MB')} />
                ))}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
