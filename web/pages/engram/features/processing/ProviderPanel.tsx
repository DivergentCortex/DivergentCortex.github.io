import { StampCell, Table } from '@/core/components/DataSurfaces'
import { ColumnHeading } from '@/core/components/ColumnHeading'
import { ContentState } from '@/core/components/ContentState'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { ServedCount, ServedFlag, ServedState, ServedStateCount, ServedText } from './display'
import { ProviderDiagnostics } from './ProcessingDiagnostics'
import type { ProcessingProvider, ProviderExecution } from './api'

export function ProviderExecutionSummary({ execution }: { execution: ProviderExecution | null }) {
  return <Table caption="Provider execution totals" bounded>
    <thead><tr>
      <th><ColumnHeading>Configured</ColumnHeading></th>
      <th><ColumnHeading>Enabled</ColumnHeading></th>
      <th><ColumnHeading>Available</ColumnHeading></th>
      <th><ColumnHeading>Ready</ColumnHeading></th>
      <th><ColumnHeading>Running</ColumnHeading></th>
      <th><ColumnHeading>Cooling down</ColumnHeading></th>
      <th><ColumnHeading>Rate limited</ColumnHeading></th>
      <th><ColumnHeading>Disabled</ColumnHeading></th>
      <th><ColumnHeading>Available weight</ColumnHeading></th>
    </tr></thead>
    <tbody><tr>
      <ServedStateCount value={execution?.configured_total ?? null} state={execution?.configured_total_state ?? null} threshold={execution?.configured_total_threshold ?? null} />
      <ServedStateCount value={execution?.enabled_total ?? null} state={execution?.enabled_total_state ?? null} threshold={execution?.enabled_total_threshold ?? null} />
      <ServedStateCount value={execution?.available_total ?? null} state={execution?.available_total_state ?? null} threshold={execution?.available_total_threshold ?? null} />
      <ServedStateCount value={execution?.ready_count ?? null} state={execution?.ready_count_state ?? null} threshold={execution?.ready_count_threshold ?? null} />
      <ServedStateCount value={execution?.running_count ?? null} state={execution?.running_count_state ?? null} threshold={execution?.running_count_threshold ?? null} />
      <ServedStateCount value={execution?.cooling_down_count ?? null} state={execution?.cooling_down_count_state ?? null} threshold={execution?.cooling_down_count_threshold ?? null} />
      <ServedStateCount value={execution?.rate_limited_count ?? null} state={execution?.rate_limited_count_state ?? null} threshold={execution?.rate_limited_count_threshold ?? null} />
      <ServedStateCount value={execution?.disabled_count ?? null} state={execution?.disabled_count_state ?? null} threshold={execution?.disabled_count_threshold ?? null} />
      <ServedStateCount value={execution?.available_weight_total ?? null} state={execution?.available_weight_total_state ?? null} threshold={execution?.available_weight_total_threshold ?? null} />
    </tr></tbody>
  </Table>
}

export function ProviderPanel({ providers, execution }: {
  providers: ProcessingProvider[] | null
  execution: ProviderExecution | null
}) {
  return <WorkspaceSection title="Providers" wide>
    {providers && providers.length > 0
      ? <>
        {execution
          ? <ProviderExecutionSummary execution={execution} />
          : <ContentState status="empty" detail="Provider execution totals are not reported by this release." />}
        <Table caption="Processing providers" bounded>
          <thead><tr>
            <th><ColumnHeading>Provider</ColumnHeading></th>
            <th><ColumnHeading>Transport</ColumnHeading></th>
            <th><ColumnHeading>Model</ColumnHeading></th>
            <th><ColumnHeading>Enabled</ColumnHeading></th>
            <th><ColumnHeading>Weight</ColumnHeading></th>
            <th><ColumnHeading>Reasoning effort</ColumnHeading></th>
            <th><ColumnHeading>Availability</ColumnHeading></th>
            <th><ColumnHeading>Limit</ColumnHeading></th>
            <th><ColumnHeading>Cooldown reason</ColumnHeading></th>
            <th><ColumnHeading>Resumes</ColumnHeading></th>
            <th><ColumnHeading>Cooldown left (s)</ColumnHeading></th>
            <th><ColumnHeading>Last attempt</ColumnHeading></th>
            <th><ColumnHeading>Last outcome</ColumnHeading></th>
            <th><ColumnHeading>Last error</ColumnHeading></th>
            <th><ColumnHeading>Details</ColumnHeading></th>
          </tr></thead>
          <tbody>{providers.map(provider => <tr key={provider.provider_id}>
            <td><ServedText value={provider.label} /></td>
            <td><ServedText value={provider.transport} /></td>
            <td><ServedText value={provider.model} /></td>
            <td><ServedFlag value={provider.enabled} /></td>
            <ServedCount value={provider.weight} />
            <td><ServedText value={provider.reasoning_effort} /></td>
            <td><ServedState value={provider.availability_label} state={provider.availability_state} /></td>
            <td><ServedText value={provider.limit_label} /></td>
            <td><ServedText value={provider.cooldown_summary} /></td>
            <StampCell value={provider.resumes_at} />
            <ServedCount value={provider.remaining_cooldown_seconds} />
            <StampCell value={provider.last_attempt_at} />
            <td><ServedText value={provider.last_outcome_label} /></td>
            <td><ServedState value={provider.last_error_summary} state={provider.last_error_code_state} /></td>
            <td><ProviderDiagnostics provider={provider} /></td>
          </tr>)}</tbody>
        </Table>
      </>
      : <ContentState status="empty" detail="No provider state is reported." />}
  </WorkspaceSection>
}
