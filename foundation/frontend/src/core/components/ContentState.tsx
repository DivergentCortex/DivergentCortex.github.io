import { Loader } from '../loading/Loader'
import { ErrorNotice } from './ErrorNotice'
import { Button } from './Button'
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
        <p role="status" aria-live="polite">
          {status === 'empty' ? 'No observations for this selection.' :
            status === 'unavailable' ? 'Data unavailable.' :
              status === 'stale' ? 'Showing stale observations; refresh failed.' :
                'Observation state unknown.'}
          {detail && <span> {detail}</span>}
        </p>}
    {onRetry && status !== 'loading' && <Button compact variant="quiet" onClick={onRetry}>Retry</Button>}
  </div>
}
