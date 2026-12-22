import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Pill, Table } from '@/core/components/DataSurfaces'
import { Meter } from '@/core/components/Meter'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ControlRow, WorkspaceBand, WorkspaceSection } from '@/core/layout/Workspace'
import { CardHelp, ServedQueryState, formatCount } from '../knowledge/parts'
import { Status } from '../library/WorkspaceParts'
import { request } from '../library/api'
import type { ProcessingResponse } from './api'
import { ServedState, ServedStateCell, ServedStateCount } from './display'
import { PipelineKind } from './PipelineState'
import { ModelUsagePanel } from './ModelUsagePanel'

const pipelineHelp = {
  subject: 'Pipeline activity',
  shows: 'Completed work against eligible work for each stage, alongside current execution and failures. Provider requests are listed separately.',
  read: 'Each stage counts its own unit, named beside its counts. The word after the stage name says whether it is Working, Complete, Waiting, Idle or Needs attention; the mark beside it is the stage state, not activity. Interrupted, retrying and exhausted work are included in failures. Unavailable means the stage does not record that count. Completion does not establish accuracy.',
  request: 'GET /api/processing',
  sqlView: 'knowledge.processing_stages',
  fields: [
    { name: 'unit_label', meaning: 'What one count is at this stage.' },
    { name: 'completed_total', meaning: 'Work completed at this stage.' },
    { name: 'eligible_total', meaning: 'Work eligible at this stage.' },
    { name: 'running_count', meaning: 'Currently executing.' },
    { name: 'not_started_total', meaning: 'Outstanding work not yet running: outstanding_total minus running_count.' },
    { name: 'failure_total', meaning: 'Failed, interrupted, retrying or exhausted work.' },
    { name: 'stage_kind', meaning: 'pipeline for a processing stage; telemetry for provider request counts.' },
    { name: 'availability', meaning: 'Provider availability, separate from the outcome of its last attempt.' },
  ],
  filters: 'All readable collections. Open Processing for individual failures, retries and worker assignments.',
}

export function PipelineSummary() {
  const processing = useQuery({
    queryKey: ['engram', 'overview', 'processing'],
    queryFn: ({ signal }) => request<ProcessingResponse>('/api/processing?limit=5', signal),
    placeholderData: keepPreviousData,
    refetchInterval: 5000,
    retry: false,
  })
  const data = processing.data
  const state = data?.state ?? null
  const pipelineStages = data?.stages?.filter(stage => stage.stage_kind !== 'telemetry') ?? []
  const requestRows = data?.stages?.filter(stage => stage.stage_kind === 'telemetry') ?? []
  return <ServedQueryState pending={processing.isPending} error={processing.error} retry={() => void processing.refetch()}>
    {data && <WorkspaceBand columns="governance">
      <WorkspaceSection title="Pipeline progress" surface="atmospheric" caption={state?.explanation ?? undefined}
        actions={<>{state ? <PipelineKind state={state} /> : <Status tone="missing">Pipeline state not reported</Status>}<CardHelp spec={pipelineHelp} /></>}>
        {pipelineStages.length ? <Table caption="Processing stages across readable collections">
          <thead><tr>
            <th scope="col"><ColumnHeading>Stage</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Done / eligible</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Running</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Not started</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Failures</ColumnHeading></th>
          </tr></thead>
          <tbody>{pipelineStages.map(stage => <tr key={stage.stage}>
            <th scope="row"><ServedState value={(stage.stage_label ?? stage.stage) + (stage.stage_answer ? ': ' + stage.stage_answer : '')} state={stage.stage_state ?? null} /></th>
            <td>
              <ControlRow>
                <RecessedWell tone="violet">{`${formatCount(stage.completed_total)} / ${formatCount(stage.eligible_total)}${stage.unit_label ? ' ' + stage.unit_label : ''}`}</RecessedWell>
              </ControlRow>
              {stage.eligible_total != null && stage.eligible_total > 0 && stage.completed_total != null &&
                <Meter label={stage.stage + ' completed'} percent={stage.completed_total} max={stage.eligible_total} />}
            </td>
            <ServedStateCount value={stage.running_count} state={stage.running_count_state} threshold={stage.running_count_threshold} />
            <ServedStateCount value={stage.not_started_total ?? null} state={stage.not_started_total_state ?? null} threshold={stage.not_started_total_threshold ?? null} />
            <ServedStateCount value={stage.failure_total} state={stage.failure_total_state} threshold={stage.failure_total_threshold} />
          </tr>)}</tbody>
        </Table> : <Status tone="missing">Stage totals not reported</Status>}
      </WorkspaceSection>
      <WorkspaceSection title="Provider activity" surface="atmospheric" actions={<CardHelp spec={pipelineHelp} />}>
        {data.providers?.length ? <Table caption="Provider activity and last attempt">
          <thead><tr>
            <th scope="col"><ColumnHeading>Provider</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Availability</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Last outcome</ColumnHeading></th>
          </tr></thead>
          <tbody>{data.providers.map(provider => <tr key={provider.provider_id}>
            <th scope="row"><Pill tone="violet">{provider.label ?? provider.provider_id}</Pill></th>
            <ServedStateCell value={provider.availability} state={provider.availability_state} />
            <td><ControlRow>
              {provider.last_outcome == null ? <RecessedWell valueState="missing">{null}</RecessedWell> : <Pill tone="frost">{provider.last_outcome}</Pill>}
              {provider.last_error_code && <Status tone="critical">{provider.last_error_code}</Status>}
            </ControlRow></td>
          </tr>)}</tbody>
        </Table> : <Status tone="missing">{data.providers ? 'No providers returned' : 'Providers not reported'}</Status>}
        {requestRows.length ? <Table caption="All model requests across extraction and integration">
          <thead><tr>
            <th scope="col"><ColumnHeading>Requests</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Completed</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Running</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Failed</ColumnHeading></th>
            <th scope="col"><ColumnHeading>Interrupted</ColumnHeading></th>
          </tr></thead>
          <tbody>{requestRows.map(row => <tr key={row.stage}>
            <th scope="row"><ServedState value={formatCount(row.eligible_total)} state={row.stage_state ?? null} /></th>
            <ServedStateCount value={row.completed_count} state={row.completed_total_state} threshold={row.completed_total_threshold} />
            <ServedStateCount value={row.running_count} state={row.running_count_state} threshold={row.running_count_threshold} />
            <ServedStateCount value={row.failed_count} state={row.failed_count_state} threshold={row.failed_count_threshold} />
            <ServedStateCount value={row.interrupted_count} state={row.interrupted_count_state} threshold={row.interrupted_count_threshold} />
          </tr>)}</tbody>
        </Table> : <Status tone="missing">Provider requests not reported</Status>}
      </WorkspaceSection>
    </WorkspaceBand>}
    {data && <ModelUsagePanel usage={data.provider_activity?.usage} />}
  </ServedQueryState>
}
