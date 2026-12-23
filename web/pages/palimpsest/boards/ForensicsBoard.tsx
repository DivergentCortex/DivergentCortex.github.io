import { PageHeader } from '@/core/components/PageHeader'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import {
  CYCLES_COLUMNS, CYCLE_MODELS_COLUMNS, ENTITLEMENTS_COLUMNS, FALLS_COLUMNS, GAPS_COLUMNS,
  OBSERVATIONS_COLUMNS, PRICES_COLUMNS, STEP_STATE_COLUMNS, TIERS_COLUMNS, TOKEN_WEEKLY_COLUMNS, WEEKLY_COLUMNS,
} from '../controls/forensicsColumns'
import type { ForensicsContext } from '../controls/forensicsContext'
import { ForensicsFindings } from '../controls/ForensicsFindings'
import { ReadCard, ReadChart } from '../controls/ForensicsReads'
import type { ChartOrModalSpec } from '../data/types'

interface ForensicsAreaProps {
  apiData: Record<string, unknown>
  /** True per route while its first read has not settled. */
  pending: Record<string, boolean>
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

const TOKENS_PER_POINT_SERIES = [{ key: 'tokens_per_point', name: 'tokens per point' }] as const

const POINTS_SERIES = [
  { key: 'points_gained', name: 'points gained' },
  { key: 'measurable_points', name: 'measurable points' },
] as const

/** The Forensics workspace: the findings first, the cycle charts that show them, then a compact card for every evidence read behind them. */
export function ForensicsArea({ apiData, pending, onOpenSource, onOpenModal }: ForensicsAreaProps) {
  const context: ForensicsContext = { apiData, pending, onOpenSource, onOpenModal }
  const text = strings.screens.forensics

  return (
    <Page>
      <PageHeader title={text.title} description={text.description} />
      <PageSection title={text.sections.changes}>
        <ForensicsFindings context={context} />
      </PageSection>
      <PageSection title={text.sections.cycles}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <ReadChart context={context} id="fxCycles" route="quota-cycles" units="tokens per quota point, per gauge cycle"
              categoryKey="cycle_started_local_date" series={TOKENS_PER_POINT_SERIES} discrete
              evidenceColumns={CYCLES_COLUMNS} rowTitleKey="cycle_started_local_date" />
          </BalancedCardGridItem>
          <BalancedCardGridItem>
            <ReadChart context={context} id="fxCyclePoints" route="quota-cycles" units="quota points, per gauge cycle"
              categoryKey="cycle_started_local_date" series={POINTS_SERIES} discrete
              evidenceColumns={CYCLES_COLUMNS} rowTitleKey="cycle_started_local_date" />
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
      <PageSection title={text.sections.evidence}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxFalls" route="quota-falls" units="weekly gauge points, per step"
              columns={FALLS_COLUMNS} rowTitleKey="end_ts_local" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxTiers" route="quota-fall-tiers" units="plan evidence around each step"
              columns={TIERS_COLUMNS} rowTitleKey="end_ts_local" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxTokenWeekly" route="token-check-weekly" units="local count against the provider count, per week and model"
              columns={TOKEN_WEEKLY_COLUMNS} rowTitleKey="week_start_local_date" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxCycleModels" route="quota-cycle-models" units="tokens and USD per model, per gauge cycle"
              columns={CYCLE_MODELS_COLUMNS} rowTitleKey="exact_model" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxPrices" route="frozen-price-weights" units="USD per million tokens, frozen weight per model"
              columns={PRICES_COLUMNS} rowTitleKey="exact_model" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxGaps" route="quota-capture-gaps-ledger" units="seconds with no usage capture"
              columns={GAPS_COLUMNS} rowTitleKey="gap_started_local" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxWeekly" route="cap-forensics-weekly-ledger" units="implied weekly capacity, per week"
              columns={WEEKLY_COLUMNS} rowTitleKey="week_start_local_date" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxStepState" route="quota-step-usage-state" units="the stored per-step usage the forensics read"
              columns={STEP_STATE_COLUMNS} rowTitleKey="store_state" stateColumn={STEP_STATE_COLUMNS[0]} />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxObservations" route="account-observations" units="plan statements and captures"
              columns={OBSERVATIONS_COLUMNS} rowTitleKey="observed_local_date" />
          </BalancedCardGridItem>
          <BalancedCardGridItem size="compact">
            <ReadCard context={context} id="fxEntitlements" route="account-entitlements" units="entitlements recorded against an observation"
              columns={ENTITLEMENTS_COLUMNS} rowTitleKey="observation_id" />
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
