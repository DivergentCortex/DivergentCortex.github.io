import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ServedTable } from '@/core/components/ServedTable'
import { displayLabel } from '@/core/format/labels'
import { useServiceLog, type ServiceLogKind } from '../../data/useServiceActions'
import { servedText } from './systemFace'

const LOG_FIELDS: Record<ServiceLogKind, readonly string[]> = {
  source: ['observed_at', 'change_kind', 'file_path', 'detail'],
  engine: ['started_at', 'finished_at', 'outcome', 'mode', 'error_message'],
}

/** The recent changes of a source or runs of the engine, read when its log is opened. */
export function ServiceLog({ kind, serviceKey }: { kind: ServiceLogKind; serviceKey: string }) {
  const { envelope, pending, errorText } = useServiceLog(kind, serviceKey)
  const fields = LOG_FIELDS[kind]
  const label = `${serviceKey} log`
  if (errorText) {
    return (
      <RecessedWell tone="critical" statusIcon="blocked">
        <span>{errorText}</span>
      </RecessedWell>
    )
  }
  if (!envelope?.rows) return <ContentState status={pending ? 'loading' : 'unavailable'} />
  if (envelope.rows.length === 0) return <ContentState status="empty" detail="The demo capture holds no recent entries for this source." />
  return (
    <ServedTable
      label={label}
      contained
      minWidth="40rem"
      grid={`repeat(${fields.length}, minmax(0, 1fr))`}
      columns={fields.map(field => ({ label: displayLabel({}, field) }))}
      rows={envelope.rows.map(row => ({ cells: fields.map(field => ({ t: servedText(field, row[field]) })) }))}
      rowKey={index => `${label}-${index}`}
    />
  )
}
