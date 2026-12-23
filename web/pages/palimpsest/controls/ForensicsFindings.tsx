import { useMemo } from 'react'
import { HelpButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { Card } from '@/core/components/Surface'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import strings from '../config/page-text.json'
import { CHANGES_COLUMNS, FINDINGS_CARD_COLUMNS, FINDINGS_COLUMNS, TOKEN_FINDINGS_CARD_COLUMNS, TOKEN_FINDINGS_COLUMNS } from './forensicsColumns'
import { envelopeOf, settlingOf, type ForensicsContext } from './forensicsContext'
import { servedText } from './forensicsSpecs'
import { ForensicsChart } from './ForensicsChart'
import { ReadTable } from './ForensicsReads'
import { ForensicsTable, UNSERVED } from './ForensicsTable'

const FINDINGS_ROUTE = 'quota-accounting-findings'
/** The same read under a limit of one: the finding the view lists first. */
const LATEST_ROUTE = 'quota-accounting-findings-latest'
const CHANGES_ROUTE = 'quota-accounting-changes'
const FINDINGS_HELP = 'fxAccountingFindings'

const LEVEL_SERIES = [
  { key: 'api_list_usd_per_point', name: 'dated list price' },
  { key: 'frozen_weight_usd_per_point', name: 'frozen weights' },
] as const

const PERCENT_SERIES = [
  { key: 'change_percent', name: 'preceding regime, dated' },
  { key: 'frozen_change_percent', name: 'preceding regime, frozen' },
  { key: 'reference_change_percent', name: 'first four cycles, dated' },
  { key: 'frozen_reference_change_percent', name: 'first four cycles, frozen' },
] as const

/** The newest detected accounting finding, said as a finding: its served state, when it began, and how far the level moved against each baseline at each price basis. */
function FindingHeadline({ context }: { context: ForensicsContext }) {
  const envelope = envelopeOf(context, LATEST_ROUTE)
  const settling = settlingOf(context, LATEST_ROUTE)
  const [first] = envelope && Array.isArray(envelope.rows) ? envelope.rows : []
  const state = first ? servedValueState(first.finding_value_state as string | null | undefined) : undefined
  const title = first ? `${servedText(first.finding_state, 'label')} accounting change` : 'Latest accounting finding'
  const open = first?.has_open_cycle === true
  const text = strings.screens.forensics
  return (
    <Card aria-label="Latest accounting finding" title={title} headingLevel={3} valueState={state}
      titleMeta={first ? <RecessedWell tone="quiet" utilityIcon="dateRange"><span>since {servedText(first.first_cycle_started_local_date)}</span></RecessedWell> : undefined}
      actions={<HelpButton subject="the latest accounting finding" onClick={() => context.onOpenSource(FINDINGS_HELP)} />}>
      {!envelope && settling && <ContentState status="loading" />}
      {!envelope && !settling && <UnservedNotice>{UNSERVED}</UnservedNotice>}
      {envelope && !first && <RecessedWell tone="quiet"><span>No accounting finding is served.</span></RecessedWell>}
      {first && (
        <>
          <FigureCardGrid label="Change in dollars per gauge point against each baseline" density="compact">
            <FigureCard hero label="Against the preceding regime · frozen weights" valueState={state}
              value={servedText(first.frozen_change_percent, 'percent')}
              detail={`dated list price ${servedText(first.change_percent, 'percent')}`} />
            <FigureCard hero label="Against the first four cycles · frozen weights" valueState={state}
              value={servedText(first.frozen_reference_change_percent, 'percent')}
              detail={`dated list price ${servedText(first.reference_change_percent, 'percent')}`} />
            <FigureCard label="Cycles supporting the change" value={servedText(first.cycles, 'count')}
              detail={open ? 'provisional: the latest cycle is still filling' : `${servedText(first.first_cycle_started_local_date)} to ${servedText(first.last_cycle_started_local_date)}`} />
            <FigureCard label="Direction" value={servedText(first.direction, 'label')}
              detail={`${servedText(first.previous_top_model)} → ${servedText(first.first_cycle_top_model)} as top model`} />
          </FigureCardGrid>
          <RecessedWell tone="frost" utilityIcon="evidence"
            tooltip="Each figure is the served change in dollars per quota point. Dated list price and frozen weights are separate measures; the first four cycles and the level just before the run are separate baselines.">
            <span>Percent change in USD per gauge point · preceding regime = level just before the run · first four cycles = historical baseline</span>
          </RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={text.headline_critical_note}>
            <span>{text.headline_cause}</span>
          </RecessedWell>
        </>
      )}
    </Card>
  )
}

/** The findings-first block: the headline finding, every detected change, then the cycle-by-cycle evidence drawn side by side. */
export function ForensicsFindings({ context }: { context: ForensicsContext }) {
  const findings = envelopeOf(context, FINDINGS_ROUTE)
  const marks = useMemo(() => (findings && Array.isArray(findings.rows) ? findings.rows : []).map(row => ({
    category: servedText(row.first_cycle_started_local_date),
    label: `${servedText(row.finding_state, 'label')} ${servedText(row.direction, 'label')}`,
  })), [findings])
  const changes = envelopeOf(context, CHANGES_ROUTE)
  return (
    <>
      <FindingHeadline context={context} />
      <ForensicsTable id="fxAccountingFindings" title="Detected accounting changes" units="one finding per run of gauge cycles, newest first"
        help="Every detected accounting change." envelope={findings} settling={settlingOf(context, FINDINGS_ROUTE)}
        columns={FINDINGS_COLUMNS} cardColumns={FINDINGS_CARD_COLUMNS} rowTitleKey="first_cycle_started_local_date"
        onInfo={() => context.onOpenSource(FINDINGS_HELP)} onOpenModal={context.onOpenModal} />
      <ReadTable context={context} id="fxFindings" route="token-check-findings" previewRoute="token-check-findings-preview"
        units="one finding per model and kind" columns={TOKEN_FINDINGS_COLUMNS} cardColumns={TOKEN_FINDINGS_CARD_COLUMNS} rowTitleKey="exact_model" />
      <BalancedCardGrid>
        <BalancedCardGridItem>
          <ForensicsChart id="fxChanges" title="Dollars per gauge point, every cycle" units="USD per quota point, dated list price and frozen weights"
            help="One measurement per gauge cycle at each price basis, with the start of each detected change marked."
            envelope={changes} settling={settlingOf(context, CHANGES_ROUTE)} categoryKey="cycle_started_local_date"
            series={LEVEL_SERIES} discrete marks={marks} evidenceColumns={CHANGES_COLUMNS} rowTitleKey="cycle_started_local_date"
            onInfo={() => context.onOpenSource('fxChanges')} onOpenModal={context.onOpenModal} />
        </BalancedCardGridItem>
        <BalancedCardGridItem>
          <ForensicsChart id="fxChangeRatios" title="Change against each baseline, every cycle" units="percent change in USD per quota point"
            help="How far each cycle stood from the level just before it and from the first four cycles, at each price basis."
            envelope={changes} settling={settlingOf(context, CHANGES_ROUTE)} categoryKey="cycle_started_local_date"
            series={PERCENT_SERIES} discrete marks={marks} evidenceColumns={CHANGES_COLUMNS} rowTitleKey="cycle_started_local_date"
            onInfo={() => context.onOpenSource('fxChangeRatios')} onOpenModal={context.onOpenModal} />
        </BalancedCardGridItem>
      </BalancedCardGrid>
    </>
  )
}
