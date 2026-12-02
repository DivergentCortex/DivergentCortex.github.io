import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid } from '@/core/layout/BalancedCardGrid'
import { Page } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { HistoryCard } from '../controls/HistoryCard'
import { OverviewReadouts } from '../controls/OverviewReadouts'
import type { AreaId, ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

/** The figures each card's detail lists; the card face draws them and prints none. */
const CPU_FIGURES: readonly ColumnSpec[] = [
  { col: 'util_percent', unit: '%', state: 'util_value_state' }, { col: 'clock_ghz', unit: 'GHz', state: 'clock_value_state' },
  { col: 'cpu_threads' }, { col: 'load_1m', state: 'load_value_state' }, { col: 'load_5m', state: 'load_value_state' },
  { col: 'load_15m', state: 'load_value_state' }]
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

export function OverviewArea({ apiData, illustrative, onHelp, onRows, onSelectArea }: {
  apiData: ApiData
  illustrative: boolean
  onHelp: OpenHelp
  onRows: OpenRows
  onSelectArea: (area: AreaId) => void
}) {
  const chart = { apiData, onHelp, onRows, height: 'var(--cortex-chart-overview-trend-height)' }

  return (
    <Page>
      <PageHeader title={strings.areas.overview.title} inline actions={<OverviewReadouts apiData={apiData} illustrative={illustrative} />} />
      <div className="cortex-page-section">
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_percent" {...chart}
            drill={{ helpId: 'cpu', figures: { route: 'cpu', columns: CPU_FIGURES },
              relatedFigures: { title: strings.cards.bottleneck, route: 'bottleneck', columns: BOTTLENECK_FIGURES },
              readingsTable: { title: strings.cards.cpu_temperatures, route: 'sensors', rowId: 'sensor_label',
                filter: { col: 'sensor_group', value: 'cpu' },
                columns: [{ col: 'sensor_label' }, { col: 'temp_c', unit: '°C', state: 'temp_value_state' }] },
              tables: [
                { title: strings.cards.cpu_threads, route: 'cpu_threads', rowId: 'thread_index',
                  columns: [{ col: 'thread_index' }, { col: 'util_percent', unit: '%', state: 'util_value_state' }] },
                { title: strings.cards.top_cpu, route: 'top_cpu', rowId: 'pid',
                  columns: [{ col: 'pid', id: true }, { col: 'process_name' }, { col: 'cpu_percent', unit: '%', state: 'cpu_value_state' }] },
              ] }} />
          <HistoryCard route="history_vram_mb" {...chart}
            destination={{ title: strings.areas.gpu.title, open: () => onSelectArea('gpu') }} />
        </BalancedCardGrid>
        <BalancedCardGrid compact>
          <HistoryCard route="history_memory_mb" {...chart}
            drill={{ helpId: 'top_rss', figures: { route: 'memory', columns: MEMORY_FIGURES },
              route: 'memory_processes', columns: [{ col: 'process_name' }, { col: 'rss_mb', unit: 'MB', state: 'rss_value_state' }, { col: 'rss_relative_percent', unit: '%' }] }} />
          <HistoryCard route="history_disk_mb_s" {...chart}
            drill={{ helpId: 'disk', figures: { route: 'disk', columns: DISK_FIGURES } }} />
          <HistoryCard route="history_network_mbps" {...chart}
            drill={{ helpId: 'network', figures: { route: 'network', columns: NETWORK_FIGURES } }} />
        </BalancedCardGrid>
      </div>
    </Page>
  )
}
