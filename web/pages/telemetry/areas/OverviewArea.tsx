import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid } from '@/core/layout/BalancedCardGrid'
import { Page } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { HistoryCard } from '../controls/HistoryCard'
import type { AreaId, ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

type AreaLabels = Record<AreaId, { title: string; description?: string }>
const areas = (strings as { areas: AreaLabels }).areas

/** The figures each card's detail lists; the card face draws them and prints none. */
const MEMORY_FIGURES: readonly ColumnSpec[] = [
  { col: 'mem_used_percent', unit: '%', state: 'mem_value_state' }, { col: 'swap_used_percent', unit: '%', state: 'swap_value_state' },
  { col: 'mem_used_gb', unit: 'GiB', state: 'mem_value_state' }, { col: 'mem_cached_gb', unit: 'GiB' },
  { col: 'mem_buffers_gb', unit: 'GiB' }, { col: 'mem_available_gb', unit: 'GiB' }, { col: 'mem_total_gb', unit: 'GiB' },
  { col: 'swap_used_gb', unit: 'GiB', state: 'swap_value_state' }, { col: 'swap_total_gb', unit: 'GiB' }]
const DISK_FIGURES: readonly ColumnSpec[] = [
  { col: 'disk_used_percent', unit: '%', state: 'disk_value_state' }, { col: 'disk_used_gb', unit: 'GB', state: 'disk_value_state' },
  { col: 'disk_free_gb', unit: 'GB' }, { col: 'disk_total_gb', unit: 'GB' },
  { col: 'read_mb_s', unit: 'MB/s' }, { col: 'write_mb_s', unit: 'MB/s' }]
const NETWORK_FIGURES: readonly ColumnSpec[] = [
  { col: 'interface_label' }, { col: 'link_speed_mbps', unit: 'Mbps' },
  { col: 'rx_mbps', unit: 'Mbps', state: 'rx_value_state' }, { col: 'tx_mbps', unit: 'Mbps', state: 'tx_value_state' },
  { col: 'rx_percent', unit: '%' }, { col: 'tx_percent', unit: '%' }]

export function OverviewArea({ apiData, onHelp, onRows, onSelectArea }: {
  apiData: ApiData
  onHelp: OpenHelp
  onRows: OpenRows
  onSelectArea: (area: AreaId) => void
}) {
  const chart = { apiData, onHelp, onRows }

  return (
    <Page>
      <PageHeader title={areas.overview.title} description={areas.overview.description ?? ''} />
      <div className="cortex-page-section">
        <BalancedCardGrid>
          <HistoryCard route="history_cpu_threads" {...chart} drill={{ helpId: 'cpu' }}
            destination={{ title: areas.cpu.title, open: () => onSelectArea('cpu') }} />
          <HistoryCard route="history_vram_mb" {...chart}
            destination={{ title: areas.gpu.title, open: () => onSelectArea('gpu') }} />
        </BalancedCardGrid>
        <BalancedCardGrid>
          <HistoryCard route="history_memory_mb" {...chart}
            drill={{ helpId: 'memory', figures: { route: 'memory', columns: MEMORY_FIGURES } }} />
          <HistoryCard route="history_disk_mb_s" {...chart}
            drill={{ helpId: 'disk', figures: { route: 'disk', columns: DISK_FIGURES } }} />
          <HistoryCard route="history_network_mbps" {...chart}
            destination={{ title: 'Network', open: () => onSelectArea('network') }}
            drill={{ helpId: 'network', figures: { route: 'network', columns: NETWORK_FIGURES },
              relatedTrend: apiData.history_network_aggregate?.rows?.length
                ? { title: 'Physical network interfaces', route: 'history_network_aggregate' } : undefined,
              tables: [{ title: 'Network interfaces', route: 'network_interfaces', rowId: 'interface_label',
                columns: [{ col: 'interface_label' }, { col: 'rx_mbps', unit: 'Mbps' }, { col: 'tx_mbps', unit: 'Mbps' }] }] }} />
        </BalancedCardGrid>
      </div>
    </Page>
  )
}
