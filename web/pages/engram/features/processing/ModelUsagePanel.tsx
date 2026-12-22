import { ColumnHeading } from '@/core/components/ColumnHeading'
import { Pill, ReadoutCell, Table, TagCell } from '@/core/components/DataSurfaces'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { CardHelp, formatCount } from '../knowledge/parts'
import { Status } from '../library/WorkspaceParts'
import type { ModelUsage } from './api'
import { NOT_REPORTED, ServedStateCount } from './display'

const usageHelp = {
  subject: 'Model usage',
  shows: 'What each model has been asked to do and what it cost: calls, tokens in and out, time, and for extraction the passages it read and the facts it wrote.',
  read: 'Totals cover every recorded call, with no time window. Written work is counted only for calls made since passage attribution was recorded, so it is blank for older calls and for integration.',
  request: 'GET /api/processing',
  sqlView: 'knowledge.processing_model_usage',
  fields: [
    { name: 'calls_completed', meaning: 'Calls that returned a usable reply.' },
    { name: 'calls_failed', meaning: 'Calls that ended in failure. Any failure marks the cell.' },
    { name: 'input_tokens', meaning: 'Sum of tokens sent, over calls that recorded a count.' },
    { name: 'output_tokens', meaning: 'Sum of tokens written, over calls that recorded a count.' },
    { name: 'average_input_tokens', meaning: 'input_tokens / calls_metered, rounded to a whole token.' },
    { name: 'average_output_tokens', meaning: 'output_tokens / calls_metered, rounded to a whole token.' },
    { name: 'largest_output_tokens', meaning: 'The most tokens one call wrote.' },
    { name: 'largest_output_ratio', meaning: 'largest_output_tokens / median_output_tokens, to one decimal.' },
    { name: 'average_seconds', meaning: 'duration_seconds / calls_finished, to one decimal.' },
    { name: 'passages', meaning: 'Passages covered by this model\'s completed extraction calls.' },
    { name: 'assertions', meaning: 'Stored facts from those passages and runs.' },
    { name: 'mentions', meaning: 'Stored named things from those passages and runs.' },
    { name: 'output_tokens_per_item', meaning: 'attributed_output_tokens / (assertions + mentions), to one decimal.' },
  ],
  filters: 'All readable collections.',
}

function served(value: number | null): string {
  return value == null ? NOT_REPORTED : formatCount(value)
}

export function ModelUsagePanel({ usage }: { usage: ModelUsage[] | null | undefined }) {
  return <WorkspaceSection title="Model usage" wide actions={<CardHelp spec={usageHelp} />}>
    {usage?.length ? <Table caption="Calls, tokens, time and written work for each model">
      <thead><tr>
        <th scope="col"><ColumnHeading>Model</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Stage</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Calls</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Failed</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Tokens in</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Tokens out</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Average in</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Average out</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Largest out</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Average seconds</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Passages</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Facts</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Named things</ColumnHeading></th>
        <th scope="col"><ColumnHeading>Tokens per item</ColumnHeading></th>
      </tr></thead>
      <tbody>{usage.map(row => <tr key={row.stage + ':' + row.transport + ':' + row.model}>
        <th scope="row"><Pill tone="violet">{(row.resolved_model_id ?? row.model) + (row.resolved_model_version ? ' ' + row.resolved_model_version : '')}</Pill></th>
        <TagCell tone="frost">{row.stage}</TagCell>
        <ReadoutCell tone="ok">{served(row.calls_completed)}</ReadoutCell>
        <ServedStateCount value={row.calls_failed} state={row.calls_failed_state} threshold={row.calls_failed_threshold} />
        <ReadoutCell tone="frost">{served(row.input_tokens)}</ReadoutCell>
        <ReadoutCell tone="frost">{served(row.output_tokens)}</ReadoutCell>
        <ReadoutCell>{served(row.average_input_tokens)}</ReadoutCell>
        <ReadoutCell>{served(row.average_output_tokens)}</ReadoutCell>
        <ReadoutCell>{served(row.largest_output_tokens) + (row.largest_output_ratio != null ? ' (' + row.largest_output_ratio + ' times the median)' : '')}</ReadoutCell>
        <ReadoutCell>{row.average_seconds}</ReadoutCell>
        <ReadoutCell tone="violet">{served(row.passages)}</ReadoutCell>
        <ReadoutCell tone="violet">{served(row.assertions)}</ReadoutCell>
        <ReadoutCell tone="violet">{served(row.mentions)}</ReadoutCell>
        <ReadoutCell>{row.output_tokens_per_item}</ReadoutCell>
      </tr>)}</tbody>
    </Table> : <Status tone="missing">{usage ? 'No model calls recorded' : 'Model usage not reported'}</Status>}
  </WorkspaceSection>
}
