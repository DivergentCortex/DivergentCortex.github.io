import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardNote, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { ContentState } from '@/core/components/ContentState'
import { PageHeader } from '@/core/components/PageHeader'
import { ServedTable } from '@/core/components/ServedTable'
import { fieldLabel } from '../format/labels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import { servedTable } from '../popouts/RowsDialog'
import type { AreaId, ApiData, ColumnSpec, OpenHelp } from '../data/types'

type AreaLabels = Record<AreaId, { title: string; description?: string }>
const areas = (strings as { areas: AreaLabels }).areas
const CARDS: Record<string, string> = (strings as { cards: Record<string, string> }).cards
const SECTIONS: Record<string, string> = (strings as { sections: Record<string, string> }).sections

const MODELS: readonly ColumnSpec[] = [
  { col: 'model_name', provider: 'model_provider' },
  { col: 'params_total_b', unit: 'B' },
  { col: 'params_active_b', unit: 'B' },
  { col: 'quant' },
  { col: 'ram_gb', unit: 'GB' },
  { col: 'est_vram_gb', unit: 'GB' },
  { col: 'est_tokens_per_second' },
  { col: 'max_context_tokens' },
  { col: 'verdict', state: 'verdict_value_state' },
]

export function LabArea({ apiData, onHelp }: { apiData: ApiData; onHelp: OpenHelp }) {
  const runtimes = rowsOf(apiData, 'runtimes')
  const server = firstRow(apiData, 'llama_server')
  const models = rowsOf(apiData, 'models')

  return (
    <Page>
      <PageHeader title={areas.lab.title} description={areas.lab.description ?? ""} />

      <PageSection title={SECTIONS.runtimes} onInfo={() => onHelp('runtimes')}>
        <BalancedCardGrid>
          {runtimes.map(row => (
            <BalancedCardGridItem key={String(row.runtime)}>
              <DataCard title={text(row.runtime)} provider={(row.model_provider as string | null) ?? null} onInfo={() => onHelp('runtimes')}>
                <DataCardReading valueState={stateOf(row, 'runtime_value_state', 'runtime_state')}>{text(row.runtime_state)}</DataCardReading>
                <DataCardStatsGrid>
                  <DataCardStat label={fieldLabel('models_loaded')} value={text(row.models_loaded)} />
                </DataCardStatsGrid>
                <DataCardNote label={fieldLabel('detail')}>{text(row.detail)}</DataCardNote>
              </DataCard>
            </BalancedCardGridItem>
          ))}
          <BalancedCardGridItem>
            <DataCard title={CARDS.llama_server} provider="llama" onInfo={() => onHelp('llama_server')}>
              {apiData.llama_server?.error && <ContentState status="unavailable" detail={apiData.llama_server.error.message} />}
              <DataCardReading valueState={stateOf(server, 'server_value_state', 'server_state')}>{text(server?.server_state)}</DataCardReading>
              <DataCardStatsGrid>
                <DataCardStat label={fieldLabel('model_loaded')} value={text(server?.model_loaded)} />
                <DataCardStat label={fieldLabel('context_tokens')} value={text(server?.context_tokens)} />
                <DataCardStat label={fieldLabel('n_cpu_moe')} value={text(server?.n_cpu_moe)} />
                <DataCardStat label={fieldLabel('n_cpu_moe_max')} value={text(server?.n_cpu_moe_max)} />
                <DataCardStat label={fieldLabel('preset')} value={text(server?.preset)} />
              </DataCardStatsGrid>
              <DataCardNote label={fieldLabel('last_event')}>{text(server?.last_event)} · {text(server?.last_event_at)}</DataCardNote>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={SECTIONS.models} onInfo={() => onHelp('models')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.models} onInfo={() => onHelp('models')}>
              {apiData.models?.error && <ContentState status="unavailable" detail={apiData.models.error.message} />}
              <ServedTable label={CARDS.models} {...servedTable(MODELS, models)}
                grid="minmax(0, 3fr) repeat(8, minmax(0, 1fr))" minWidth="60rem" rowKey={index => `${models[index].model_provider}/${models[index].model_name}`} />
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
