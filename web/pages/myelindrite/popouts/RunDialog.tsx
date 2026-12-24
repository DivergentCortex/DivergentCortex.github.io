import { fleetHref, rememberPreviewSeats } from '../data/fleetPreview'
import { Button } from '@/core/components/Button'
import { RecessedWell } from '@/core/components/RecessedWell'
import { termState, termTone } from '../launcher/runView'
import type { Launcher } from '../launcher/useLauncher'
import { LaunchLog } from '../panels/LaunchLog'
import { StageList } from '../panels/StageList'
import { Dialog } from '@/core/components/Dialog'

interface RunDialogProps { launcherState: Launcher; onClose: () => void }

/** The launch dialog: the progress stepper and the log, following the launch. It cannot be dismissed while the launch runs. */
export function RunDialog({ launcherState: l, onClose }: RunDialogProps) {
  const { run, sel } = l
  const kind = run ? run.launch_kind : l.advisor ? 'advisor' : 'specialist'
  const done = !!run && run.launch_state !== 'running'
  const ok = !!run && run.launch_state === 'complete' && !run.launch_has_error
  const failed = !!run && run.launch_state === 'failed'
  const title = run ? run.launch_title : 'Launch'
  const kicker = kind === 'advisor' ? 'fleet advisor · myelindrite' : (run ? run.launch_project_slug : sel.project ?? '') + ' · ' + (run ? run.launch_provider_name : sel.provider ?? '')
  const goLabel = "Open LinchMoot Fleet"
  return <Dialog open layout="custom" title={title} className="cortex-launcher-dialog cortex-launcher-dialog--run"
    onClose={() => { if (!l.running) onClose() }} dismissOnBackdrop={!l.running} dismissOnEscape={!l.running}>
      <div className="cortex-dialog-heading">
        <div className="cortex-launcher-dialog__title cortex-launcher-dialog__title--stack">
          <span className="cortex-field-label">{kicker}</span>
          <h2 className="cortex-launcher__display">{title}</h2>
        </div>
        <RecessedWell tone={termTone(run)}>{termState(run)}</RecessedWell>
      </div>
      <StageList stages={run ? run.stages : []} provider={sel.provider} live />
      <LaunchLog run={run} height="14rem" label="Launch log" />
      <div className="cortex-launcher-actions cortex-launcher-actions--end">
        {(done || !run) && <Button variant="quiet" size="small" onClick={() => l.setRunOpen(false)}>Close · log stays on the page</Button>}
        {ok && <a className="cortex-button" data-slot="button" data-variant="primary" data-size="large" href={fleetHref} onClick={() => rememberPreviewSeats(l.sessions)}><span className="cortex-button__face">{goLabel}</span></a>}
        {failed && <Button variant="consequential" size="small" onClick={() => l.setRunOpen(false)}>Back to settings</Button>}
      </div>
  </Dialog>
}
