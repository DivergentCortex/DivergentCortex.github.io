import { DataCard } from '@/core/components/DataCard'
import { FactWell } from '@/core/components/OverviewModal'
import { PageHeader } from '@/core/components/PageHeader'
import type { ValueState } from '@/core/components/StateValue'
import { fieldLabel } from '@/core/data/fieldLabels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FactStrip } from '@/core/layout/FactStrip'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { BarsChart } from '../controls/BarsChart'
import { HistoryCard } from '../controls/HistoryCard'
import { firstRow, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

const CARDS: Record<string, string> = strings.cards
const factTone: Partial<Record<ValueState, 'ok' | 'warning' | 'critical'>> = {
  ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical',
}

const CPU_NOW: readonly ColumnSpec[] = [
  { col: 'util_percent', unit: '%', state: 'util_value_state' }, { col: 'clock_ghz', unit: 'GHz', state: 'clock_value_state' },
  { col: 'cpu_threads' }, { col: 'load_1m', state: 'load_1m_value_state' }, { col: 'load_5m', state: 'load_5m_value_state' },
  { col: 'load_15m', state: 'load_15m_value_state' }, { col: 'pressure_10s_percent', unit: '%', state: 'pressure_value_state' },
  { col: 'context_switches_per_s', unit: '/s', state: 'context_switches_value_state' },
  { col: 'interrupts_per_s', unit: '/s', state: 'interrupts_value_state' }, { col: 'processes_running', state: 'running_value_state' }]
const CORE_COLUMNS: readonly ColumnSpec[] = [
  { col: 'core_index', id: true }, { col: 'util_percent', unit: '%', state: 'util_value_state' },
  { col: 'clock_ghz', unit: 'GHz', state: 'clock_value_state' }]

const CHART_HEIGHT = 'var(--cortex-chart-compact-trend-height)'

export function CpuArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const now = firstRow(apiData, 'cpu_now')
  const chart = { apiData, onHelp, onRows }
  const openCores = () => onRows({ title: CARDS.cpu_cores, helpId: 'cpu', route: 'cpu_cores', columns: CORE_COLUMNS, rowId: 'core_index' })

  return (
    <Page>
      <PageHeader title={strings.areas.cpu.title} description={strings.areas.cpu.description} />

      <PageSection title={strings.sections.cpu_utilization} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_threads" {...chart} drill={{ helpId: 'cpu' }} height="var(--cortex-chart-modal-height)" />
        </BalancedCardGrid>
        {/* The current readings sit in one strip above the charts, so the charts beneath share one height. */}
        <FactStrip role="group" aria-label={CARDS.cpu_now}>
          {CPU_NOW.map(spec => <FactWell key={spec.col} label={fieldLabel(spec.col)}
            tone={spec.state ? factTone[stateOf(now, spec.state, spec.col)] : undefined}>{text(now?.[spec.col], spec.unit)}</FactWell>)}
        </FactStrip>
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_total" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_time" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.cpu_cores} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid compact>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu_core_util} chartSurface="transparent" onInfo={() => onHelp('cpu')} onOpen={openCores}>
              <BarsChart title={CARDS.cpu_core_util} units="%" envelope={apiData.cpu_cores} category="core_index" value="util_percent" state="util_value_state"
                upright max={100} height={CHART_HEIGHT} />
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu_core_clock} chartSurface="transparent" onInfo={() => onHelp('cpu')} onOpen={openCores}>
              <BarsChart title={CARDS.cpu_core_clock} units="GHz" envelope={apiData.cpu_cores} category="core_index" value="clock_ghz" state="clock_value_state"
                upright height={CHART_HEIGHT} />
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.cpu_load} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_load" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_pressure" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_run_queue" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.cpu_scheduler} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_events" {...chart} drill={{ helpId: 'cpu' }} />
          <HistoryCard route="history_cpu_forks" {...chart} drill={{ helpId: 'cpu' }} />
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
