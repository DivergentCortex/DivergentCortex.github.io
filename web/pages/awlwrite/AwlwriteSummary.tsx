import { ContentState } from '@/core/components/ContentState'
import { Table, ValueCell } from '@/core/components/DataSurfaces'
import { useAwlwriteView } from './data/useAwlwriteView'
import { FORMAT } from './format/format'
import type { HeadlineRow } from './data/types'

/** The Overview card reads aWlWrite's headline counts from LinchMoot. */
export function AwlwriteSummary() {
  const headline = useAwlwriteView<HeadlineRow>('headline')
  const row = headline.rows?.[0]
  const text = (value: number | undefined) => value !== undefined ? FORMAT.count(value) : headline.pending ? 'loading' : 'unavailable'
  if (headline.failure) return <ContentState status="error" detail={headline.failure} onRetry={headline.retry} />
  return (
    <Table caption="aWlWrite operations">
      <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
      <tbody>
        <tr data-field="operations"><th scope="row">operations</th><ValueCell tone={row ? 'violet' : 'quiet'}>{text(row?.operations)}</ValueCell></tr>
        <tr data-field="agents"><th scope="row">agents</th><ValueCell tone={row ? 'violet' : 'quiet'}>{text(row?.agents)}</ValueCell></tr>
      </tbody>
    </Table>
  )
}
