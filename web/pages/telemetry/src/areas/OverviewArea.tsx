import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid } from '@/core/layout/BalancedCardGrid'
import { Page } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { HistoryCard } from '../controls/HistoryCard'
import type { AreaId, ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

/** The figures each card's detail lists; the card face draws them and prints none. */
const MEMORY_FIGURES: readonly ColumnSpec[] = [
  { col: 'mem_used_percent', unit: '%', state: 'mem_value_state' }, { col: 'swap_used_percent', unit: '%', state: 'swap_value_state' },
  { col: 'mem_used_gb', unit: 'GB', state: 'mem_value_state' }, { col: 'mem_cached_gb', unit: 'GB' },
  { col: 'mem_buffers_gb', unit: 'GB' }, { col: 'mem_available_gb', unit: 'GB' }, { col: 'mem_total_gb', unit: 'GB' },
  { col: 'swap_used_gb', unit: 'GB', state: 'swap_value_state' }, { col: 'swap_total_gb', unit: 'GB' }]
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
  const chart = { apiData, onHelp, onRows, height: 'var(--cortex-chart-overview-trend-height)' }

  return (
    <Page>
      <PageHeader title={strings.areas.overview.title} />
      <div className="cortex-page-section">
        <BalancedCardGrid compact>
          <HistoryCard route="history_cpu_threads" {...chart} drill={{ helpId: 'cpu' }}
            destination={{ title: strings.areas.cpu.title, open: () => onSelectArea('cpu') }} />
          <HistoryCard route="history_vram_mb" {...chart}
            destination={{ title: strings.areas.gpu.title, open: () => onSelectArea('gpu') }} />
        </BalancedCardGrid>
        <BalancedCardGrid compact>
          <HistoryCard route="history_memory_mb" {...chart}
            drill={{ helpId: 'top_rss', figures: { route: 'memory', columns: MEMORY_FIGURES } }} />
          <HistoryCard route="history_disk_io" {...chart} drill={{ helpId: 'disk' }}
            destination={{ title: strings.areas.disk.title, open: () => onSelectArea('disk') }} />
          <HistoryCard route="history_network_mbps" {...chart}
            drill={{ helpId: 'network', figures: { route: 'network', columns: NETWORK_FIGURES } }} />
        </BalancedCardGrid>
      </div>
    </Page>
  )
}
