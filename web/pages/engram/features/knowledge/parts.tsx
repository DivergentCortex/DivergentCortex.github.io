import { useState, type ReactNode } from 'react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { InfoButton } from '@/core/components/InfoButton'
import { SourceDialog, type SourceField } from '@/core/components/SourceDialog'
import { isRouteUnavailable } from '../library/api'

const counts = new Intl.NumberFormat('en-US')

export function formatCount(value: number | null | undefined): string {
  return value == null ? 'not reported' : counts.format(value)
}

export function formatList(values: readonly string[] | null | undefined): string {
  return values && values.length ? values.join(', ') : 'not reported'
}

export function ServedQueryState({ pending, error, empty, children, retry }: {
  pending: boolean
  error: Error | null
  empty?: string
  children: ReactNode
  retry?: () => void
}) {
  if (pending) return <ContentState status="loading" />
  if (error && isRouteUnavailable(error)) {
    return <ContentState status="unavailable"
      detail="This read is not served by the running Engram release. No value is invented here; the read arrives with the knowledge retrieval release."
      onRetry={retry} />
  }
  if (error) return <ContentState status="error" detail={error.message} onRetry={retry} />
  return empty ? <ContentState status="empty" detail={empty} /> : <>{children}</>
}

export interface HelpSpec {
  subject: string
  shows: string
  read: string
  request?: string
  sqlView?: string | null
  fields: readonly SourceField[]
  filters: string
  formula?: string | null
  checklist?: readonly string[]
}

/** The card help dialog: the route, the served fields and their meaning, with no page-side calculation. */
export function CardHelp({ spec }: { spec: HelpSpec }) {
  const [open, setOpen] = useState(false)
  return <>
    <InfoButton label={`About ${spec.subject}`} onClick={() => setOpen(true)} />
    {open && <SourceDialog
      title={spec.subject}
      shows={spec.shows}
      read={spec.read}
      request={spec.request}
      sqlView={spec.sqlView ?? null}
      fields={spec.fields}
      served={false}
      filters={spec.filters}
      formula={spec.formula ?? 'No calculation in the page. Each value is served by the named read and rendered unchanged.'}
      freshness="live read"
      caveats={spec.checklist ?? []}
      notReported="not reported"
      onClose={() => setOpen(false)}
    />}
  </>
}

export function ItemButton({ label, onClick, pressed }: { label: string; onClick: () => void; pressed?: boolean }) {
  return <Button compact variant="secondary" onClick={onClick} aria-pressed={pressed}>{label}</Button>
}

export function EmptyList({ label }: { label: string }) {
  return <ContentState status="empty" detail={label} />
}
