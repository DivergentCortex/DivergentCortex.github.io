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

const DISK_NOW: readonly ColumnSpec[] = [
  { col: 'disk_used_percent', unit: '%', state: 'disk_value_state' }, { col: 'disk_used_gb', unit: 'GB', state: 'disk_value_state' },
  { col: 'disk_free_gb', unit: 'GB', state: 'disk_value_state' }, { col: 'disk_total_gb', unit: 'GB' },
  { col: 'disk_reserved_gb', unit: 'GB' }, { col: 'inodes_used_percent', unit: '%', state: 'inodes_value_state' },
  { col: 'incidents_90d', state: 'incidents_value_state' }]
const FOLDER_COLUMNS: readonly ColumnSpec[] = [
  { col: 'folder' }, { col: 'size_gb', unit: 'GB' }, { col: 'share_percent', unit: '%', state: 'share_value_state' }]

const CHART_HEIGHT = 'var(--cortex-chart-compact-trend-height)'
const TALL_HEIGHT = 'var(--cortex-chart-modal-height)'

/** One served slice drawn as bars in a card; opening the card lists its rows. */
function BarsCard({ route, units, category, value, state, columns, height = CHART_HEIGHT, onHelp, onRows, apiData }: {
  route: string
  units: string
  category: string
  value: string
  state: string
  columns: readonly ColumnSpec[]
  height?: string
  onHelp: OpenHelp
  onRows: OpenRows
  apiData: ApiData
}) {
  const title = CARDS[route]
  return <BalancedCardGridItem>
    <DataCard title={title} chartSurface="transparent" onInfo={() => onHelp('disk')}
      onOpen={() => onRows({ title, helpId: 'disk', route, columns })}>
      <BarsChart title={title} units={units} envelope={apiData[route]} category={category} value={value} state={state} height={height} />
    </DataCard>
  </BalancedCardGridItem>
}

export function DiskArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const now = firstRow(apiData, 'disk_now')
  const chart = { apiData, onHelp, onRows }
  const bars = { apiData, onHelp, onRows }

  return (
    <Page>
      <PageHeader title={strings.areas.disk.title} description={strings.areas.disk.description} />

      <PageSection title={strings.sections.disk_space} onInfo={() => onHelp('disk')}>
        <FactStrip role="group" aria-label={CARDS.disk_now}>
          {DISK_NOW.map(spec => <FactWell key={spec.col} label={fieldLabel(spec.col)}
            tone={spec.state ? factTone[stateOf(now, spec.state, spec.col)] : undefined}>{text(now?.[spec.col], spec.unit)}</FactWell>)}
        </FactStrip>
        <BalancedCardGrid compact>
          <BarsCard route="disk_space" units="GB" category="part" value="space_gb" state="space_value_state" {...bars}
            columns={[{ col: 'part' }, { col: 'space_gb', unit: 'GB', state: 'space_value_state' }]} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.disk_filling} onInfo={() => onHelp('disk')}>
        <BalancedCardGrid compact>
          <BarsCard route="disk_folders_root" units="GB" category="folder" value="size_gb" state="share_value_state"
            columns={FOLDER_COLUMNS} height={TALL_HEIGHT} {...bars} />
          <BarsCard route="disk_folders_home" units="GB" category="folder" value="size_gb" state="share_value_state"
            columns={FOLDER_COLUMNS} height={TALL_HEIGHT} {...bars} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.disk_incidents} onInfo={() => onHelp('disk')}>
        <BalancedCardGrid compact>
          <BarsCard route="disk_incidents_daily" units="errors" category="incident_date" value="incidents" state="incidents_value_state"
            columns={[{ col: 'incident_date' }, { col: 'incidents', state: 'incidents_value_state' }]} {...bars} />
          <BarsCard route="disk_incident_sources" units="errors" category="source" value="incidents" state="incidents_value_state"
            columns={[{ col: 'source' }, { col: 'incidents', state: 'incidents_value_state' }]} {...bars} />
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.disk_activity} onInfo={() => onHelp('disk')}>
        <BalancedCardGrid compact>
          <HistoryCard route="history_disk_daily" {...chart} drill={{ helpId: 'disk' }} height={TALL_HEIGHT} />
        </BalancedCardGrid>
        <BalancedCardGrid compact>
          <HistoryCard route="history_disk_io" {...chart} drill={{ helpId: 'disk' }} />
          <HistoryCard route="history_disk_util" {...chart} drill={{ helpId: 'disk' }} />
          <HistoryCard route="history_disk_latency" {...chart} drill={{ helpId: 'disk' }} />
          <HistoryCard route="history_disk_backlog" {...chart} drill={{ helpId: 'disk' }} />
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
