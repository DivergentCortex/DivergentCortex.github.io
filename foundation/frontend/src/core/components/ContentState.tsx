import { Loader } from '../loading/Loader'
import { ErrorNotice } from './ErrorNotice'
import { Button } from './Button'
import { RecessedWell } from './RecessedWell'
import './ContentState.css'

export type ContentStatus = 'loading' | 'empty' | 'error' | 'unavailable' | 'stale' | 'unknown'

export function ContentState({ status, detail, onRetry }: {
  status: ContentStatus
  detail?: string
  onRetry?: () => void
}) {
  return <div className="cortex-content-state" data-state={status}>
    {status === 'loading' ? <Loader label="Loading content" /> :
      status === 'error' ? <ErrorNotice title="Request failed" detail={detail} /> :
        <RecessedWell role="status" tone="quiet"
          statusIcon={status === 'unknown' ? 'queued' : status === 'empty' ? 'idle' : undefined}
          valueState={status === 'unavailable' || status === 'stale' ? 'warning' : undefined}>
          {detail ?? (status === 'empty' ? 'No observations for this selection.' :
            status === 'unavailable' ? 'Data unavailable.' :
              status === 'stale' ? 'Showing stale observations; refresh failed.' :
                'Observation state unknown.')}
        </RecessedWell>}
    {onRetry && status !== 'loading' && <Button compact variant="quiet" onClick={onRetry}>Retry</Button>}
  </div>
}
