import { DataCard } from '@/core/components/DataCard'
import { Select } from '@/core/components/FormControls'
import { DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { valueStateInk } from '@/core/components/StateValue'
import { fieldLabel } from '../format/labels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { BarsChart } from '../controls/BarsChart'
import { HistoryCard } from '../controls/HistoryCard'
import { firstRow, stateOf, text } from '../data/served'
import type { AreaId, ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'
import { SERVED } from '../data/units'

type AreaLabels = Record<AreaId, { title: string; description?: string }>
const areas = (strings as { areas: AreaLabels }).areas
const CARDS: Record<string, string> = (strings as { cards: Record<string, string> }).cards
const SECTIONS: Record<string, string> = (strings as { sections: Record<string, string> }).sections

const CPU_NOW: readonly ColumnSpec[] = [
  { col: 'util_percent', unit: '%', state: 'util_value_state' }, { ...SERVED.clock, state: 'clock_value_state' },
  { col: 'cpu_threads' }, { col: 'load_1m', state: 'load_1m_value_state' }, { col: 'load_5m', state: 'load_5m_value_state' },
  { col: 'load_15m', state: 'load_15m_value_state' }, { col: 'pressure_10s_percent', unit: '%', state: 'pressure_value_state' },
  { col: 'context_switches_per_s', unit: '/s', state: 'context_switches_value_state' },
  { col: 'interrupts_per_s', unit: '/s', state: 'interrupts_value_state' }, { col: 'processes_running', state: 'running_value_state' }]
const CORE_COLUMNS: readonly ColumnSpec[] = [
  { col: 'core_index', id: true }, { col: 'util_percent', unit: '%', state: 'util_value_state' },
  { ...SERVED.clock, state: 'clock_value_state' }]

export function CpuArea({ apiData, onHelp, onRows, idleCpus, idleCpu, onIdleCpu }: {
  apiData: ApiData
  onHelp: OpenHelp
  onRows: OpenRows
  idleCpus: readonly { id: string; label: string }[]
  idleCpu?: string
  onIdleCpu: (id: string) => void
}) {
  const now = firstRow(apiData, 'cpu_now')
  const chart = { apiData, onHelp, onRows }
  const openCores = () => onRows({ title: CARDS.cpu_cores, helpId: 'cpu', route: 'cpu_cores', columns: CORE_COLUMNS, rowId: 'core_index' })

  return (
    <Page>
      <PageHeader title={areas.cpu.title} description={areas.cpu.description ?? ""} />

      <PageSection title={SECTIONS.cpu_utilization} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_cpu_threads" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu_now} onInfo={() => onHelp('cpu')}>
              <DataCardStatsGrid>
                {CPU_NOW.map(spec => <DataCardStat key={spec.col} label={fieldLabel(spec.col)} value={text(now?.[spec.col], spec.unit)}
                  ink={spec.state ? valueStateInk[stateOf(now, spec.state, spec.col)] : undefined} />)}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
          <HistoryCard route="history_cpu_total" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_time" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.cpu_cores} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu_core_util} chartSurface="transparent" onInfo={() => onHelp('cpu')} onOpen={openCores}>
              <BarsChart title={CARDS.cpu_core_util} units="%" envelope={apiData.cpu_cores} category="core_index" value="util_percent" state="util_value_state"
                upright max={100} />
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu_core_clock} chartSurface="transparent" onInfo={() => onHelp('cpu')} onOpen={openCores}>
              <BarsChart title={CARDS.cpu_core_clock} units={SERVED.clock.unit} envelope={apiData.cpu_cores} category="core_index" value={SERVED.clock.col} state="clock_value_state"
                upright />
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.cpu_load} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_cpu_load" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_pressure" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_run_queue" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.cpu_scheduler} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_cpu_events" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_forks" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>
      {idleCpu && <PageSection title="CPU idle states" actions={<Select label="Logical CPU" compact
        options={idleCpus.map(cpu => ({ value: cpu.id, label: cpu.label }))} value={idleCpu} onValueChange={onIdleCpu} />}>
        <BalancedCardGrid><HistoryCard route="history_cpu_idle" {...chart} /></BalancedCardGrid>
      </PageSection>}
    </Page>
  )
}
