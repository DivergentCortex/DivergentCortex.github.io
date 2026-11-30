import { formatAge } from '../format/age'
import './SnapshotStamp.css'

interface SnapshotStampProps {
  /** The served local time the snapshot was read (`captured_at_local`). */
  capturedAt: string | null | undefined
  /** The served age of that read in seconds (`captured_age_seconds`); left out when the view serves none. */
  ageSeconds?: number | null
}

/**
 * When a served snapshot was taken, for any list or modal that shows one.
 * Both values come from the view: the local capture time and its age. Nothing is converted or derived here.
 */
export function SnapshotStamp({ capturedAt, ageSeconds = null }: SnapshotStampProps) {
  if (!capturedAt) return <span className="cortex-snapshot-stamp" data-state="missing">capture time not reported</span>
  return (
    <span className="cortex-snapshot-stamp" title="When this snapshot was read. Raw columns: captured_at_local, captured_age_seconds">
      captured {capturedAt}{ageSeconds != null && <> · {formatAge(ageSeconds)}</>}
    </span>
  )
}
