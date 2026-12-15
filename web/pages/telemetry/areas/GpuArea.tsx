import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { HistoryCard } from '../controls/HistoryCard'
import type { AreaId, ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'
import { AMD_VRAM, SERVED } from '../data/units'

type AreaLabels = Record<AreaId, { title: string; description?: string }>
const areas = (strings as { areas: AreaLabels }).areas
const CARDS: Record<string, string> = (strings as { cards: Record<string, string> }).cards
const SECTIONS: Record<string, string> = (strings as { sections: Record<string, string> }).sections

const GPU_FIGURES: readonly ColumnSpec[] = [
  { col: 'gpu_model' },
  { col: 'sm_util_percent', unit: '%', state: 'sm_util_value_state' }, { col: 'mem_ctrl_percent', unit: '%', state: 'mem_ctrl_value_state' },
  { col: 'power_percent', unit: '%', state: 'power_value_state' }, { col: 'temp_c', unit: '°C', state: 'temp_value_state' },
  { col: 'fan_percent', unit: '%', state: 'fan_value_state' }, { col: 'power_w', unit: 'W', state: 'power_value_state' },
  { col: 'power_limit_w', unit: 'W' }, { col: 'sm_clock_mhz', unit: 'MHz', state: 'clock_value_state' },
  { col: 'mem_clock_mhz', unit: 'MHz', state: 'clock_value_state' }, { col: 'encoder_percent', unit: '%', state: 'encoder_value_state' },
  { col: 'decoder_percent', unit: '%', state: 'decoder_value_state' }, { col: 'pcie_gen', state: 'pcie_link_value_state' },
  { col: 'pcie_width', state: 'pcie_link_value_state' }, { col: 'pcie_tx_kbps', unit: SERVED.pcieUnit, state: 'pcie_bw_value_state' },
  { col: 'pcie_rx_kbps', unit: SERVED.pcieUnit, state: 'pcie_bw_value_state' }, { col: 'throttle_reason', state: 'throttle_value_state' }]
const vramFigures = ({ vramUsed, vramFree, vramTotal }: typeof AMD_VRAM): readonly ColumnSpec[] => [
  { col: 'vram_used_percent', unit: '%', state: 'vram_value_state' }, { ...vramUsed, state: 'vram_value_state' },
  vramFree, vramTotal]
const PCIE_FIGURES: readonly ColumnSpec[] = [
  { col: 'pcie_gen', state: 'pcie_link_value_state' }, { col: 'pcie_width', state: 'pcie_link_value_state' },
  { col: 'pcie_tx_kbps', unit: SERVED.pcieUnit, state: 'pcie_bw_value_state' }, { col: 'pcie_rx_kbps', unit: SERVED.pcieUnit, state: 'pcie_bw_value_state' },
  { col: 'pcie_bw_percent', unit: '%', state: 'pcie_bw_value_state' }]

const GPU_SPEC_FIGURES: readonly ColumnSpec[] = [
  { col: 'gpu_model' }, { col: 'architecture' }, { col: 'cuda_cores' },
  { col: 'tensor_cores' }, { col: 'tensor_core_gen' }, { col: 'rt_cores' }, { col: 'rt_core_gen' },
  { col: 'boost_clock_ghz', unit: 'GHz' }, { col: 'fp32_tflops', unit: 'TFLOPS' },
  { col: 'tensor_ai_tops', unit: 'AI TOPS' }, { col: 'vram_total_gb', unit: 'GiB' }, { col: 'vram_type' },
  { col: 'memory_bus_bits', unit: 'bit' }, { col: 'memory_bandwidth_gbs', unit: 'GB/s' }, { col: 'total_board_power_w', unit: 'W' }]

export function GpuArea({ apiData, onHelp, onRows, amd }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows; amd: boolean }) {
  const chart = { apiData, onHelp, onRows }
  return (
    <Page>
      <PageHeader title={areas.gpu.title} description={areas.gpu.description ?? ""} />

      <PageSection title={SECTIONS.gpu_engines} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_gpu_sm_percent" apiData={apiData} onRows={onRows}
            drill={{ helpId: 'gpu', figures: { route: 'gpu', columns: amd
              ? GPU_FIGURES.filter(column => ['sm_util_percent', 'sm_clock_mhz', 'mem_clock_mhz'].includes(column.col))
              : GPU_FIGURES },
              relatedFigures: amd ? undefined : { title: CARDS.gpu_spec, route: 'gpu_spec', columns: GPU_SPEC_FIGURES } }} />
          {!amd && <>
            <HistoryCard route="history_gpu_mem_ctrl_percent" {...chart} />
            <HistoryCard route="history_gpu_encoder_percent" {...chart} />
            <HistoryCard route="history_gpu_decoder_percent" {...chart} />
          </>}
          <HistoryCard route="history_gpu_core_clock" {...chart} />
          <HistoryCard route="history_gpu_memory_clock" {...chart} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.gpu_thermal_power} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_gpu_temp_c" apiData={apiData} onRows={onRows} />
          {amd ? <HistoryCard route="history_power_w" {...chart} /> : <>
            <HistoryCard route="history_gpu_power_state" {...chart} />
            <HistoryCard route="history_gpu_fan" {...chart} />
          </>}
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.gpu_vram_io} onInfo={() => onHelp('vram')}>
        <BalancedCardGrid>
          <HistoryCard route="history_vram_mb" apiData={apiData} onRows={onRows}
            drill={{ helpId: 'vram', figures: { route: 'vram', columns: vramFigures(amd ? AMD_VRAM : SERVED) },
              route: amd ? undefined : 'vram_processes', columns: [{ col: 'process_name' }, SERVED.processVram, { col: 'vram_share_percent', unit: '%' }] }} />
          {amd ? <HistoryCard route="history_gpu_gtt" {...chart} /> : <>
            <HistoryCard route="history_pcie_bandwidth" {...chart}
              drill={{ helpId: 'pcie', figures: { route: 'gpu', columns: PCIE_FIGURES } }} />
            <HistoryCard route="history_pcie_bandwidth_percent" {...chart}
              drill={{ helpId: 'pcie', figures: { route: 'gpu', columns: PCIE_FIGURES } }} />
          </>}
        </BalancedCardGrid>
        {!amd && <BalancedCardGrid>
          <HistoryCard route="history_vram_mb" panels {...chart} drill={{ helpId: 'vram' }} />
        </BalancedCardGrid>}
      </PageSection>
    </Page>
  )
}
