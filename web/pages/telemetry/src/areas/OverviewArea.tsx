import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { LimitGauge, LimitGauges } from '@/core/components/LimitGauge'
import { PageHeader } from '@/core/components/PageHeader'
import { fieldLabel } from '@/core/data/fieldLabels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, NOT_REPORTED, percentOf, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, OpenHelp, OpenRows, Row, RowsSpec, SeriesRow } from '../data/types'

const CARDS: Record<string, string> = strings.cards

/** The figures each card's detail lists; the card face draws them and prints none. */
const CPU_FIGURES: readonly ColumnSpec[] = [
  { col: 'util_percent', unit: '%', state: 'util_value_state' }, { col: 'clock_ghz', unit: 'GHz', state: 'clock_value_state' },
  { col: 'cpu_threads' }, { col: 'load_1m', state: 'load_value_state' }, { col: 'load_5m', state: 'load_value_state' },
  { col: 'load_15m', state: 'load_value_state' }]
const GPU_FIGURES: readonly ColumnSpec[] = [
  { col: 'gpu_model' },
  { col: 'sm_util_percent', unit: '%', state: 'sm_util_value_state' }, { col: 'mem_ctrl_percent', unit: '%', state: 'mem_ctrl_value_state' },
  { col: 'power_percent', unit: '%', state: 'power_value_state' }, { col: 'temp_c', unit: '°C', state: 'temp_value_state' },
  { col: 'fan_percent', unit: '%', state: 'fan_value_state' }, { col: 'power_w', unit: 'W', state: 'power_value_state' },
  { col: 'power_limit_w', unit: 'W' }, { col: 'sm_clock_mhz', unit: 'MHz', state: 'clock_value_state' },
  { col: 'mem_clock_mhz', unit: 'MHz', state: 'clock_value_state' }, { col: 'encoder_percent', unit: '%', state: 'encoder_value_state' },
  { col: 'decoder_percent', unit: '%', state: 'decoder_value_state' }, { col: 'pcie_gen', state: 'pcie_link_value_state' },
  { col: 'pcie_width', state: 'pcie_link_value_state' }, { col: 'pcie_tx_kbps', unit: 'KB/s', state: 'pcie_bw_value_state' },
  { col: 'pcie_rx_kbps', unit: 'KB/s', state: 'pcie_bw_value_state' }, { col: 'throttle_reason', state: 'throttle_value_state' }]
const VRAM_FIGURES: readonly ColumnSpec[] = [
  { col: 'vram_used_percent', unit: '%', state: 'vram_value_state' }, { col: 'vram_used_gb', unit: 'GB', state: 'vram_value_state' },
  { col: 'vram_free_gb', unit: 'GB' }, { col: 'vram_total_gb', unit: 'GB' }]
const MEMORY_FIGURES: readonly ColumnSpec[] = [
  { col: 'mem_used_percent', unit: '%', state: 'mem_value_state' }, { col: 'swap_used_percent', unit: '%', state: 'swap_value_state' },
  { col: 'mem_used_gb', unit: 'GB', state: 'mem_value_state' }, { col: 'mem_cached_gb', unit: 'GB' },
  { col: 'mem_buffers_gb', unit: 'GB' }, { col: 'mem_available_gb', unit: 'GB' }, { col: 'mem_total_gb', unit: 'GB' },
  { col: 'swap_used_gb', unit: 'GB', state: 'swap_value_state' }, { col: 'swap_total_gb', unit: 'GB' }]
const BOTTLENECK_FIGURES: readonly ColumnSpec[] = [
  { col: 'bottleneck', state: 'bottleneck_value_state' }, { col: 'compute_percent', unit: '%', state: 'compute_value_state' },
  { col: 'mem_bw_percent', unit: '%', state: 'mem_bw_value_state' }, { col: 'pcie_percent', unit: '%', state: 'pcie_value_state' },
  { col: 'cpu_percent', unit: '%', state: 'cpu_value_state' }]
const DISK_FIGURES: readonly ColumnSpec[] = [
  { col: 'disk_used_percent', unit: '%', state: 'disk_value_state' }, { col: 'disk_used_gb', unit: 'GB', state: 'disk_value_state' },
  { col: 'disk_free_gb', unit: 'GB' }, { col: 'disk_total_gb', unit: 'GB' },
  { col: 'read_mb_s', unit: 'MB/s' }, { col: 'write_mb_s', unit: 'MB/s' }]
const NETWORK_FIGURES: readonly ColumnSpec[] = [
  { col: 'interface_label' }, { col: 'link_speed_mbps', unit: 'Mbps' },
  { col: 'rx_mbps', unit: 'Mbps', state: 'rx_value_state' }, { col: 'tx_mbps', unit: 'Mbps', state: 'tx_value_state' },
  { col: 'rx_percent', unit: '%' }, { col: 'tx_percent', unit: '%' }]

/** One served percentage as a dial, in its served band. The dial prints no figure; a missing reading says so. */
function Gauge({ row, col, state }: { row: Row | null; col: string; state: string }) {
  const percent = percentOf(row, col)
  return <LimitGauge label={fieldLabel(col)} percent={percent} display={percent === null ? NOT_REPORTED : null} valueState={stateOf(row, state, col)} />
}

/** A route's full-size trend card, spread across the section as its one dominant face. Whatever a paired
 * "now" snapshot used to show lives in this card's drill-down instead of a second, smaller copy beside it -
 * pass `drill` with that snapshot's figures/rows and they ride along with the enlarged trend in the same modal. */
function HistoryCard({ route, apiData, onHelp, onRows, wide = true, drill }: {
  route: string
  apiData: ApiData
  onHelp: OpenHelp
  onRows: OpenRows
  wide?: boolean
  drill?: Omit<RowsSpec, 'title' | 'trend'>
}) {
  const rows = apiData[route]?.rows as SeriesRow[] | undefined
  const row = firstRow(apiData, route) as SeriesRow | null
  const title = CARDS[route]
  const helpId = drill?.helpId ?? 'history'
  const brokenDown = (rows?.length ?? 0) > 1
  return (
    <BalancedCardGridItem size={wide ? 'wide' : undefined}>
      <DataCard title={title} onInfo={() => onHelp(helpId, route)}
        onOpen={() => onRows({ title, trend: route, ...drill, helpId })}>
        <TrendChart title={title} envelope={apiData[route]} series="metric" unit={row?.unit ?? ''} name={brokenDown ? undefined : title} observations={false} />
      </DataCard>
    </BalancedCardGridItem>
  )
}

export function OverviewArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const bottleneck = firstRow(apiData, 'bottleneck')

  return (
    <Page>
      <PageHeader title={strings.areas.overview.title} description={strings.areas.overview.description} />

      <PageSection title={strings.sections.cpu} onInfo={() => onHelp('cpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_cpu_percent" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'cpu', figures: { route: 'cpu', columns: CPU_FIGURES },
              route: 'cpu_threads', rowId: 'thread_index', columns: [{ col: 'thread_index' }, { col: 'util_percent', unit: '%', state: 'util_value_state' }] }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_gpu_temp_c" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'gpu', figures: { route: 'gpu', columns: GPU_FIGURES } }} />
          <HistoryCard route="history_power_w" apiData={apiData} onHelp={onHelp} onRows={onRows} />
          <HistoryCard route="history_vram_mb" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'vram', figures: { route: 'vram', columns: VRAM_FIGURES },
              route: 'vram_processes', columns: [{ col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_share_percent', unit: '%' }] }} />

          <BalancedCardGridItem>
            <DataCard title={CARDS.bottleneck} onInfo={() => onHelp('bottleneck')}
              onOpen={() => onRows({ title: CARDS.bottleneck, helpId: 'bottleneck', figures: { route: 'bottleneck', columns: BOTTLENECK_FIGURES } })}>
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

      <PageSection title={strings.sections.ram} onInfo={() => onHelp('memory')}>
        <BalancedCardGrid>
          <HistoryCard route="history_memory_mb" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'top_rss', figures: { route: 'memory', columns: MEMORY_FIGURES },
              route: 'memory_processes', columns: [{ col: 'process_name' }, { col: 'rss_mb', unit: 'MB', state: 'rss_value_state' }, { col: 'rss_relative_percent', unit: '%' }] }} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.storage_network} onInfo={() => onHelp('disk')}>
        <BalancedCardGrid>
          <HistoryCard route="history_disk_mb_s" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'disk', figures: { route: 'disk', columns: DISK_FIGURES } }} />
          <HistoryCard route="history_network_mbps" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'network', figures: { route: 'network', columns: NETWORK_FIGURES } }} />
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
