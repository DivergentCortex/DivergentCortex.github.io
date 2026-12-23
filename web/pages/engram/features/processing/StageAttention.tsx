import { useState } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { HelpButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Dialog } from '@/core/components/Dialog'
import { Meter } from '@/core/components/Meter'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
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

const COUNTER_FIELDS = [
  { key: 'pending_count', label: 'Pending' },
  { key: 'queued_count', label: 'Queued' },
  { key: 'running_count', label: 'Running', card: true },
  { key: 'outstanding_total', label: 'Outstanding', card: true },
  { key: 'failure_total', label: 'Failures' },
  { key: 'exhausted_count', label: 'Exhausted' },
  { key: 'failed_count', label: 'Failed', card: true },
  { key: 'interrupted_count', label: 'Interrupted' },
  { key: 'retrying_count', label: 'Retrying', card: true },
  { key: 'deferred_count', label: 'Deferred' },
  { key: 'disabled_count', label: 'Disabled' },
] as const

type CounterSpec = (typeof COUNTER_FIELDS)[number]

function toStageCounter(stage: ProcessingStage, spec: CounterSpec): StageCounter {
  return {
    key: spec.key,
    label: spec.label,
    value: stage[spec.key],
    state: stage[`${spec.key}_state`],
    threshold: stage[`${spec.key}_threshold`],
  }
}

function StageCard({ stage, onHelp }: { stage: ProcessingStage; onHelp: () => void }) {
  const cardState = servedValueState(stage.stage_state) ?? 'missing'
  return <BalancedCardGridItem size="compact">
    <VerdictCard title={stage.stage_label ?? stage.stage}
      state={cardState}
      answer={stage.stage_answer ?? undefined}
      value={formatCount(stage.failure_total)}
      valueLabel="failures and retries in this stage"
      actions={<HelpButton subject={(stage.stage_label ?? stage.stage) + ' stage counters'} onClick={onHelp} />}>
      {stage.show_completion_meter && <Meter percent={stage.completed_total} max={stage.eligible_total}
        valueState={servedValueState(stage.completed_total_state)}
        label={(stage.stage_label ?? stage.stage) + ' completed ' + (stage.completed_total ?? NOT_REPORTED) + ' of ' + (stage.eligible_total ?? NOT_REPORTED) + ' eligible'} />}
      <DataCardStatsGrid>
        {COUNTER_FIELDS.filter(spec => 'card' in spec).map(spec => <Counter key={spec.key} counter={toStageCounter(stage, spec)} />)}
      </DataCardStatsGrid>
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
  const help = stages?.find(stage => stage.stage === helpStage)
  return <WorkspaceSection title="Stages" surface="atmospheric">
    {stages && stages.length > 0
      ? <BalancedCardGrid>
        {stages.map(stage => <StageCard key={stage.stage} stage={stage}
          onHelp={() => setHelpStage(stage.stage)} />)}
      </BalancedCardGrid>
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
          {COUNTER_FIELDS.map(spec => <Counter key={spec.key} counter={toStageCounter(help, spec)} />)}
        </DataCardStatsGrid>
        <ControlRow>
          <Status>{`Recorded in ${help.log_target ?? NOT_REPORTED}`}</Status>
          <Status>{`View version ${help.view_version ?? NOT_REPORTED}`}</Status>
        </ControlRow>
      </>}
    </Dialog>
  </WorkspaceSection>
}
