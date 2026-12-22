import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Button } from '@/core/components/Button'
import { HelpButton } from '@/core/components/CardButtons'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Dialog } from '@/core/components/Dialog'
import { Meter } from '@/core/components/Meter'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { ReadoutCell, StampCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { VerdictCard } from '@/core/components/VerdictCard'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { formatStoredTimestamp } from '@/core/format/timestamp'
import { Status } from '../library/WorkspaceParts'
import { formatCount } from '../knowledge/parts'
import { NOT_REPORTED } from './display'
import type { ProcessingStage } from './api'

interface StageCounter {
  key: string
  label: string
  value: number | null
  state: string | null
  threshold: number | null
}

function Counter({ counter }: { counter: StageCounter }) {
  return <RecessedWell stacked valueState={servedValueState(counter.state)}
    valueThreshold={counter.threshold == null ? undefined : String(counter.threshold)}>
    <span>{counter.label}</span>
    <span>{counter.value ?? NOT_REPORTED}</span>
  </RecessedWell>
}

function counters(stage: ProcessingStage): StageCounter[] {
  return [
    { key: 'pending_count', label: 'Pending', value: stage.pending_count, state: stage.pending_count_state, threshold: stage.pending_count_threshold },
    { key: 'queued_count', label: 'Queued', value: stage.queued_count, state: stage.queued_count_state, threshold: stage.queued_count_threshold },
    { key: 'running_count', label: 'Running', value: stage.running_count, state: stage.running_count_state, threshold: stage.running_count_threshold },
    { key: 'outstanding_total', label: 'Outstanding', value: stage.outstanding_total, state: stage.outstanding_total_state, threshold: stage.outstanding_total_threshold },
    { key: 'failure_total', label: 'Failures', value: stage.failure_total, state: stage.failure_total_state, threshold: stage.failure_total_threshold },
    { key: 'exhausted_count', label: 'Exhausted', value: stage.exhausted_count, state: stage.exhausted_count_state, threshold: stage.exhausted_count_threshold },
    { key: 'failed_count', label: 'Failed', value: stage.failed_count, state: stage.failed_count_state, threshold: stage.failed_count_threshold },
    { key: 'interrupted_count', label: 'Interrupted', value: stage.interrupted_count, state: stage.interrupted_count_state, threshold: stage.interrupted_count_threshold },
    { key: 'retrying_count', label: 'Retrying', value: stage.retrying_count, state: stage.retrying_count_state, threshold: stage.retrying_count_threshold },
    { key: 'deferred_count', label: 'Deferred', value: stage.deferred_count, state: stage.deferred_count_state, threshold: stage.deferred_count_threshold },
    { key: 'disabled_count', label: 'Disabled', value: stage.disabled_count, state: stage.disabled_count_state, threshold: stage.disabled_count_threshold },
  ]
}

const LEAD_ORDER = ['Failures', 'Failed', 'Exhausted', 'Interrupted', 'Retrying', 'Deferred', 'Running', 'Outstanding', 'Queued', 'Pending', 'Disabled']

function leadCounter(stage: ProcessingStage): StageCounter | null {
  const active = counters(stage).filter(counter => counter.value != null && counter.value > 0)
  for (const label of LEAD_ORDER) {
    const found = active.find(counter => counter.label === label)
    if (found) return found
  }
  return active[0] ?? null
}

function stageHasWork(stage: ProcessingStage): boolean {
  return counters(stage).some(counter => counter.value != null && counter.value > 0)
}

function interestingCounters(stage: ProcessingStage): StageCounter[] {
  return counters(stage).filter(counter =>
    (counter.value != null && counter.value > 0) ||
    counter.state === 'warning' || counter.state === 'critical')
}

function StageCard({ stage, onHelp }: { stage: ProcessingStage; onHelp: () => void }) {
  const lead = leadCounter(stage)
  const cardState = servedValueState(stage.stage_state) ?? servedValueState(lead?.state) ?? 'missing'
  const interesting = interestingCounters(stage)
  return <BalancedCardGridItem size="compact">
    <VerdictCard title={stage.stage_label ?? stage.stage}
      state={cardState}
      answer={stage.stage_answer ?? undefined}
      value={lead ? formatCount(lead.value) : NOT_REPORTED}
      valueLabel={lead ? lead.label + ' in this stage' : 'No active work reported'}
      actions={<HelpButton subject={(stage.stage_label ?? stage.stage) + ' stage counters'} onClick={onHelp} />}>
      {stage.show_completion_meter && <Meter percent={stage.completed_total} max={stage.eligible_total}
        valueState={servedValueState(stage.completed_total_state)}
        label={(stage.stage_label ?? stage.stage) + ' completed ' + (stage.completed_total ?? NOT_REPORTED) + ' of ' + (stage.eligible_total ?? NOT_REPORTED) + ' eligible'} />}
      {interesting.length > 0 && <DataCardStatsGrid>
        {interesting.map(counter => <Counter key={counter.key} counter={counter} />)}
      </DataCardStatsGrid>}
      <ControlRow>
        <RecessedWell>Completed {formatCount(stage.completed_total)} of {formatCount(stage.eligible_total)} eligible</RecessedWell>
        <RecessedWell>Latest activity {formatStoredTimestamp(stage.latest_activity_at)}</RecessedWell>
      </ControlRow>
      <DataCardStatsGrid>
        <DataCardStat label="Latest error" value={stage.latest_error_summary ?? NOT_REPORTED} />
        <DataCardStat label="Next eligible" value={formatStoredTimestamp(stage.next_eligible_at)} />
        <DataCardStat label="Remaining (s)" value={stage.remaining_seconds ?? NOT_REPORTED} />
      </DataCardStatsGrid>
    </VerdictCard>
  </BalancedCardGridItem>
}

export function StageAttention({ stages }: { stages: ProcessingStage[] | null }) {
  const [helpStage, setHelpStage] = useState<string | null>(null)
  const [quietOpen, setQuietOpen] = useState(false)
  const help = stages?.find(stage => stage.stage === helpStage)
  const activeStages = stages?.filter(stageHasWork) ?? []
  const quietStages = stages?.filter(stage => !stageHasWork(stage)) ?? []
  return <WorkspaceSection title="Failures and holds by stage" surface="atmospheric">
    {stages && stages.length > 0
      ? <>
        {activeStages.length > 0
          ? <BalancedCardGrid>
            {activeStages.map(stage => <StageCard key={stage.stage} stage={stage}
              onHelp={() => setHelpStage(stage.stage)} />)}
          </BalancedCardGrid>
          : <ContentState status="empty" detail="No stage has running, outstanding or failing work." />}
        {quietStages.length > 0 && <>
          <ControlRow>
            <Button compact variant="quiet" aria-expanded={quietOpen} aria-controls="quiet-stage-queues"
              onClick={() => setQuietOpen(open => !open)}>
              <ChevronDown aria-hidden="true" /> {quietOpen ? 'Hide stages without active work' : 'Show stages without active work'}
            </Button>
          </ControlRow>
          <div id="quiet-stage-queues" hidden={!quietOpen}>
            {quietOpen && <Table caption="Stages with zero or unreported counters" bounded>
              <thead><tr>
                <th><ColumnHeading>Stage</ColumnHeading></th>
                <th><ColumnHeading>Completed of eligible</ColumnHeading></th>
                <th><ColumnHeading>Latest activity</ColumnHeading></th>
                <th><ColumnHeading>Log target</ColumnHeading></th>
              </tr></thead>
              <tbody>{quietStages.map(stage => <tr key={stage.stage}>
                <TagCell tone="violet">{stage.stage_label ?? stage.stage}</TagCell>
                <ReadoutCell tone="frost">{`${formatCount(stage.completed_total)} of ${formatCount(stage.eligible_total)}`}</ReadoutCell>
                <StampCell value={stage.latest_activity_at} />
                <TagCell tone="quiet">{stage.log_target}</TagCell>
              </tr>)}</tbody>
            </Table>}
          </div>
        </>}
      </>
      : <ContentState status="empty" detail="No processing stage state is reported." />}
    <Dialog open={help !== undefined} onClose={() => setHelpStage(null)}
      title={(help?.stage_label ?? help?.stage ?? NOT_REPORTED) + ' stage counters'} focusPanel>
      {help && <>
        <ControlRow>
          <Status>{`Stage ${help.stage}`}</Status>
          <Status tone={help.latest_error_code ? 'critical' : 'missing'}>{`Latest error code ${help.latest_error_code ?? NOT_REPORTED}`}</Status>
        </ControlRow>
        <ContentState status="empty" detail="Counts of this stage's work by state, read from GET /api/processing. Each count takes the value state its SQL view serves." />
        <DataCardStatsGrid>
          {counters(help).map(counter => <Counter key={counter.key} counter={counter} />)}
        </DataCardStatsGrid>
        <ControlRow>
          <Status>{`Recorded in ${help.log_target ?? NOT_REPORTED}`}</Status>
          <Status>{`View version ${help.view_version ?? NOT_REPORTED}`}</Status>
        </ControlRow>
      </>}
    </Dialog>
  </WorkspaceSection>
}
