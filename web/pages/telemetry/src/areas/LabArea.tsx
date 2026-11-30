import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardNote, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { ServedTable } from '@/core/components/ServedTable'
import { fieldLabel } from '@/core/data/fieldLabels'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import { servedCells, servedColumns } from '../popouts/RowsDialog'
import type { ApiData, ColumnSpec, OpenHelp } from '../data/types'

const CARDS: Record<string, string> = strings.cards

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
      <PageHeader title={strings.areas.lab.title} description={strings.areas.lab.description} />

      <PageSection title={strings.sections.runtimes} onInfo={() => onHelp('runtimes')}>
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

      <PageSection title={strings.sections.models} onInfo={() => onHelp('models')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.models} onInfo={() => onHelp('models')}>
              <ServedTable label={CARDS.models} columns={servedColumns(MODELS)}
                rows={models.map(row => ({ cells: servedCells(row, MODELS) }))}
                grid="minmax(0, 3fr) repeat(8, minmax(0, 1fr))" rowKey={index => `models-${index}`} />
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
