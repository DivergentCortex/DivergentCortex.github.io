import { DataCard } from '@/core/components/DataCard'
import { DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, OpenHelp, OpenRows, RowsSpec, SeriesRow } from '../data/types'

const CARDS: Record<string, string> = strings.cards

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

/** A route's full-size trend card, with a card's worth of snapshot figures folded into its drill-down
 * rather than sitting beside it as a second card - same pattern Overview uses. */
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

export function GpuArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const spec = firstRow(apiData, 'gpu_spec')
  const gpu = firstRow(apiData, 'gpu')

  return (
    <Page>
      <PageHeader title={strings.areas.gpu.title} description={strings.areas.gpu.description} />

      <PageSection title={strings.sections.gpu_specs} onInfo={() => onHelp('gpu_spec')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.gpu_spec} onInfo={() => onHelp('gpu_spec')}
              onOpen={() => onRows({ title: CARDS.gpu_spec, helpId: 'gpu_spec', figures: { route: 'gpu_spec', columns: [
                { col: 'gpu_model' }, { col: 'architecture' }, { col: 'cuda_cores' }, { col: 'tensor_cores' }, { col: 'tensor_core_gen' },
                { col: 'rt_cores' }, { col: 'rt_core_gen' }, { col: 'boost_clock_ghz', unit: 'GHz' }, { col: 'fp32_tflops', unit: 'TFLOPS' },
                { col: 'tensor_ai_tops', unit: 'AI TOPS' }, { col: 'vram_total_gb', unit: 'GB' }, { col: 'vram_type' },
                { col: 'memory_bus_bits', unit: 'bit' }, { col: 'memory_bandwidth_gbs', unit: 'GB/s' }, { col: 'total_board_power_w', unit: 'W' },
              ] } })}>
              <DataCardStatsGrid>
                <DataCardStat label={text(spec?.gpu_model)} value={text(spec?.architecture)} />
                <DataCardStat label="CUDA cores" value={text(spec?.cuda_cores)} />
                <DataCardStat label={`Tensor cores · ${text(spec?.tensor_core_gen)}`} value={text(spec?.tensor_cores)} />
                <DataCardStat label={`RT cores · ${text(spec?.rt_core_gen)}`} value={text(spec?.rt_cores)} />
                <DataCardStat label="Boost clock" value={text(spec?.boost_clock_ghz, 'GHz')} />
                <DataCardStat label="Peak FP32" value={text(spec?.fp32_tflops, 'TFLOPS')} />
                <DataCardStat label="Peak Tensor (INT8)" value={text(spec?.tensor_ai_tops, 'AI TOPS')} />
                <DataCardStat label={text(spec?.vram_type)} value={text(spec?.vram_total_gb, 'GB')} />
                <DataCardStat label="Memory bus" value={text(spec?.memory_bus_bits, 'bit')} />
                <DataCardStat label="Peak memory bandwidth" value={text(spec?.memory_bandwidth_gbs, 'GB/s')} />
                <DataCardStat label="Total board power" value={text(spec?.total_board_power_w, 'W')} />
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu_engines} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_gpu_sm_percent" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'gpu', figures: { route: 'gpu', columns: GPU_FIGURES } }} />
          <HistoryCard route="history_gpu_mem_ctrl_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} />
          <HistoryCard route="history_gpu_encoder_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} wide={false} />
          <HistoryCard route="history_gpu_decoder_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} wide={false} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu_thermal_power} onInfo={() => onHelp('gpu')}>
        <BalancedCardGrid>
          <HistoryCard route="history_gpu_temp_c" apiData={apiData} onHelp={onHelp} onRows={onRows} wide={false} />
          <HistoryCard route="history_power_w" apiData={apiData} onHelp={onHelp} onRows={onRows} wide={false} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.gpu_vram_io} onInfo={() => onHelp('vram')}>
        <BalancedCardGrid>
          <HistoryCard route="history_vram_mb" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'vram', figures: { route: 'vram', columns: VRAM_FIGURES },
              route: 'vram_processes', columns: [{ col: 'process_name' }, { col: 'vram_mb', unit: 'MB' }, { col: 'vram_share_percent', unit: '%' }] }} />
          <HistoryCard route="history_pcie_bandwidth" apiData={apiData} onHelp={onHelp} onRows={onRows}
            drill={{ helpId: 'pcie', figures: { route: 'gpu', columns: PCIE_FIGURES } }} />
          <HistoryCard route="history_pcie_bandwidth_percent" apiData={apiData} onHelp={onHelp} onRows={onRows} wide={false} />
          <BalancedCardGridItem>
            <DataCard title={CARDS.gpu} onInfo={() => onHelp('gpu')}
              onOpen={() => onRows({ title: CARDS.gpu, helpId: 'gpu', figures: { route: 'gpu', columns: GPU_FIGURES } })}>
              <DataCardStatsGrid>
                <DataCardStat label="PCIe link" value={`Gen ${text(gpu?.pcie_gen)} × ${text(gpu?.pcie_width)}`}
                  ink={valueStateInk[stateOf(gpu, 'pcie_link_value_state', 'pcie_gen')]} />
                <DataCardStat label="Throttle" value={text(gpu?.throttle_reason)}
                  ink={valueStateInk[stateOf(gpu, 'throttle_value_state', 'throttle_reason')]} />
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
