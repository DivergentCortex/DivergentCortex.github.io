import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardChart, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { LimitGauge, LimitGauges } from '@/core/components/LimitGauge'
import { ShareBar } from '@/core/components/Meter'
import { valueStateInk } from '@/core/components/StateValue'
import { PageHeader } from '@/core/components/PageHeader'
import { fieldLabel } from '@/core/data/fieldLabels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, percentOf, rowsOf, stateOf, text } from '../data/served'
import type { ApiData, OpenHelp, OpenRows, Row, SeriesRow } from '../data/types'

const CARDS: Record<string, string> = strings.cards

/** One served figure in a card's stat grid, in its served band's ink. */
function Stat({ row, col, unit, state }: { row: Row | null; col: string; unit?: string; state?: string }) {
  return <DataCardStat label={fieldLabel(col)} value={text(row?.[col], unit)} ink={state ? valueStateInk[stateOf(row, state, col)] : undefined} />
}

/** One served percentage as a dial, in its served band. */
function Gauge({ row, col, state, label }: { row: Row | null; col: string; state: string; label?: string }) {
  return <LimitGauge label={label ?? fieldLabel(col)} percent={percentOf(row, col)} display={text(row?.[col], '%')} valueState={stateOf(row, state, col)} />
}

export function OverviewArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const cpu = firstRow(apiData, 'cpu')
  const gpu = firstRow(apiData, 'gpu')
  const vram = firstRow(apiData, 'vram')
  const memory = firstRow(apiData, 'memory')
  const bottleneck = firstRow(apiData, 'bottleneck')
  const history = rowsOf<SeriesRow>(apiData, 'history')
  const vramProcesses = rowsOf(apiData, 'vram_processes')
  const cpuHistory = history.filter(row => row.metric === 'cpu_percent')

  return (
    <Page>
      <PageHeader title={strings.areas.overview.title} description={strings.areas.overview.description} />

      <PageSection title={strings.sections.now} onInfo={() => onHelp('summary')}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.cpu} onInfo={() => onHelp('cpu')}
              onOpen={() => onRows({ title: CARDS.cpu, helpId: 'cpu', route: 'cpu_threads', columns: [
                { col: 'thread_index' }, { col: 'util_percent', unit: '%', state: 'util_value_state' }] })}>
              <DataCardReading valueState={stateOf(cpu, 'util_value_state', 'util_percent')}>{text(cpu?.util_percent, '%')}</DataCardReading>
              <DataCardStatsGrid>
                <Stat row={cpu} col="clock_ghz" unit="GHz" state="clock_value_state" />
                <Stat row={cpu} col="cpu_threads" />
                <Stat row={cpu} col="load_1m" state="load_value_state" />
                <Stat row={cpu} col="load_5m" state="load_value_state" />
                <Stat row={cpu} col="load_15m" state="load_value_state" />
              </DataCardStatsGrid>
              <DataCardChart>
                <TrendChart title={CARDS.history_cpu_percent} rows={cpuHistory} series="metric" unit="%" mini height="100%" />
              </DataCardChart>
            </DataCard>
          </BalancedCardGridItem>

          <BalancedCardGridItem>
            <DataCard title={CARDS.gpu} onInfo={() => onHelp('gpu')}>
              <DataCardReading valueState={stateOf(gpu, undefined, 'gpu_model')}>{text(gpu?.gpu_model)}</DataCardReading>
              <LimitGauges>
                <Gauge row={gpu} col="sm_util_percent" state="sm_util_value_state" />
                <Gauge row={gpu} col="mem_ctrl_percent" state="mem_ctrl_value_state" />
                <Gauge row={gpu} col="power_percent" state="power_value_state" />
              </LimitGauges>
              <DataCardStatsGrid>
                <Stat row={gpu} col="temp_c" unit="°C" state="temp_value_state" />
                <Stat row={gpu} col="fan_percent" unit="%" state="fan_value_state" />
                <Stat row={gpu} col="power_w" unit="W" state="power_value_state" />
                <Stat row={gpu} col="power_limit_w" unit="W" />
                <Stat row={gpu} col="sm_clock_mhz" unit="MHz" state="clock_value_state" />
                <Stat row={gpu} col="mem_clock_mhz" unit="MHz" state="clock_value_state" />
                <Stat row={gpu} col="encoder_percent" unit="%" state="encoder_value_state" />
                <Stat row={gpu} col="decoder_percent" unit="%" state="decoder_value_state" />
                <Stat row={gpu} col="pcie_gen" state="pcie_link_value_state" />
                <Stat row={gpu} col="pcie_width" state="pcie_link_value_state" />
                <Stat row={gpu} col="pcie_tx_kbps" unit="KB/s" state="pcie_bw_value_state" />
                <Stat row={gpu} col="pcie_rx_kbps" unit="KB/s" state="pcie_bw_value_state" />
                <Stat row={gpu} col="throttle_reason" state="throttle_value_state" />
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>

          <BalancedCardGridItem>
            <DataCard title={CARDS.vram} onInfo={() => onHelp('vram')}
              onOpen={() => onRows({ title: CARDS.top_vram, helpId: 'vram', route: 'vram_processes', columns: [
                { col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_share_percent', unit: '%' }] })}>
              <LimitGauges>
                <Gauge row={vram} col="vram_used_percent" state="vram_value_state" />
              </LimitGauges>
              <DataCardStatsGrid>
                <Stat row={vram} col="vram_used_gb" unit="GB" state="vram_value_state" />
                <Stat row={vram} col="vram_free_gb" unit="GB" />
                <Stat row={vram} col="vram_total_gb" unit="GB" />
              </DataCardStatsGrid>
              <ShareBar label={CARDS.top_vram} shares={vramProcesses.map(row => ({
                id: String(row.process_name),
                label: text(row.process_name),
                value: percentOf(row, 'vram_share_percent') ?? 0,
                display: text(row.vram_mb, 'MB'),
              }))} />
            </DataCard>
          </BalancedCardGridItem>

          <BalancedCardGridItem>
            <DataCard title={CARDS.memory} onInfo={() => onHelp('memory')}
              onOpen={() => onRows({ title: CARDS.top_rss, helpId: 'top_rss', route: 'memory_processes', columns: [
                { col: 'process_name' }, { col: 'rss_mb', unit: 'MB', state: 'rss_value_state' }, { col: 'rss_relative_percent', unit: '%' }] })}>
              <LimitGauges>
                <Gauge row={memory} col="mem_used_percent" state="mem_value_state" />
                <Gauge row={memory} col="swap_used_percent" state="swap_value_state" />
              </LimitGauges>
              <DataCardStatsGrid>
                <Stat row={memory} col="mem_used_gb" unit="GB" state="mem_value_state" />
                <Stat row={memory} col="mem_cached_gb" unit="GB" />
                <Stat row={memory} col="mem_buffers_gb" unit="GB" />
                <Stat row={memory} col="mem_available_gb" unit="GB" />
                <Stat row={memory} col="mem_total_gb" unit="GB" />
                <Stat row={memory} col="swap_used_gb" unit="GB" state="swap_value_state" />
                <Stat row={memory} col="swap_total_gb" unit="GB" />
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>

          <BalancedCardGridItem>
            <DataCard title={CARDS.bottleneck} onInfo={() => onHelp('bottleneck')}>
              <DataCardReading valueState={stateOf(bottleneck, 'bottleneck_value_state', 'bottleneck')}>{text(bottleneck?.bottleneck)}</DataCardReading>
              <LimitGauges>
                <Gauge row={bottleneck} col="compute_percent" state="compute_value_state" />
                <Gauge row={bottleneck} col="mem_bw_percent" state="mem_bw_value_state" />
                <Gauge row={bottleneck} col="pcie_percent" state="pcie_value_state" />
                <Gauge row={bottleneck} col="cpu_percent" state="cpu_value_state" />
              </LimitGauges>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.history} onInfo={() => onHelp('history')}>
        <BalancedCardGrid>
          {history.map(row => {
            const metric = String(row.metric)
            const title = CARDS[`history_${metric}`] ?? metric
            return (
              <BalancedCardGridItem key={metric}>
                <DataCard title={title} onInfo={() => onHelp('history')}>
                  <DataCardReading valueState={stateOf(row, 'latest_value_state', 'latest_value')}>{text(row.latest_value, row.unit)}</DataCardReading>
                  <DataCardChart>
                    <TrendChart title={title} rows={[row]} series="metric" unit={row.unit} mini height="100%" />
                  </DataCardChart>
                </DataCard>
              </BalancedCardGridItem>
            )
          })}
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
