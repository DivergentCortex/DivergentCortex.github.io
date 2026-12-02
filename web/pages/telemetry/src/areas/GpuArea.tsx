import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { HistoryCard } from '../controls/HistoryCard'
import type { ApiData, ColumnSpec, OpenHelp, OpenRows } from '../data/types'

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
const PCIE_FIGURES: readonly ColumnSpec[] = [
  { col: 'pcie_gen', state: 'pcie_link_value_state' }, { col: 'pcie_width', state: 'pcie_link_value_state' },
  { col: 'pcie_tx_kbps', unit: 'KB/s', state: 'pcie_bw_value_state' }, { col: 'pcie_rx_kbps', unit: 'KB/s', state: 'pcie_bw_value_state' },
  { col: 'pcie_bw_percent', unit: '%', state: 'pcie_bw_value_state' }]

const GPU_SPEC_FIGURES: readonly ColumnSpec[] = [
  { col: 'gpu_model' }, { col: 'architecture' }, { col: 'cuda_cores' },
  { col: 'tensor_cores' }, { col: 'tensor_core_gen' }, { col: 'rt_cores' }, { col: 'rt_core_gen' },
  { col: 'boost_clock_ghz', unit: 'GHz' }, { col: 'fp32_tflops', unit: 'TFLOPS' },
  { col: 'tensor_ai_tops', unit: 'AI TOPS' }, { col: 'vram_total_gb', unit: 'GB' }, { col: 'vram_type' },
  { col: 'memory_bus_bits', unit: 'bit' }, { col: 'memory_bandwidth_gbs', unit: 'GB/s' }, { col: 'total_board_power_w', unit: 'W' }]

export function GpuArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  return (
    <Page>
      <PageHeader title={strings.areas.gpu.title} description={strings.areas.gpu.description} />

      <PageSection title={strings.sections.gpu_engines} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_gpu_sm_percent" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'gpu', figures: { route: 'gpu', columns: GPU_FIGURES },
              relatedFigures: { title: strings.cards.gpu_spec, route: 'gpu_spec', columns: GPU_SPEC_FIGURES } }} />
          <HistoryCard route="history_gpu_mem_ctrl_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} />
          <HistoryCard route="history_gpu_encoder_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} />
          <HistoryCard route="history_gpu_decoder_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu_thermal_power} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_gpu_temp_c" apiData={apiData} onHelp={onHelp} onRows={onRows} />
          <HistoryCard route="history_power_w" apiData={apiData} onHelp={onHelp} onRows={onRows} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu_vram_io} onInfo={() => onHelp('vram')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_vram_mb" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'vram', figures: { route: 'vram', columns: VRAM_FIGURES },
              route: 'vram_processes', columns: [{ col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_share_percent', unit: '%' }] }} />
          <HistoryCard route="history_pcie_bandwidth" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'pcie', figures: { route: 'gpu', columns: PCIE_FIGURES } }} />
          <HistoryCard route="history_pcie_bandwidth_percent" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'pcie', figures: { route: 'gpu', columns: PCIE_FIGURES } }} />
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
