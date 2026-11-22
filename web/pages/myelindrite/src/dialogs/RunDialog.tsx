import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { termState, termTone } from '../launcher/runView'
import type { Launcher } from '../launcher/useLauncher'
import { LaunchLog } from '../panels/LaunchLog'
import { StageList } from '../panels/StageList'
import { useModalLayer } from './useModalLayer'

interface RunDialogProps { launcherState: Launcher; onClose: () => void }

/** The launch dialog: the progress stepper and the log, following the launch. It cannot be dismissed while the launch runs. */
export function RunDialog({ launcherState: l, onClose }: RunDialogProps) {
  const { run, sel } = l
  const panel = useModalLayer(l.running ? null : onClose)
  const kind = run ? run.launch_kind : l.advisor ? 'advisor' : 'specialist'
  const done = !!run && run.launch_state !== 'running'
  const ok = !!run && run.launch_state === 'complete' && !run.launch_has_error
  const failed = !!run && run.launch_state === 'failed'
  const title = !run ? 'Launch' : run.launch_state === 'running' ? (kind === 'advisor' ? 'Launching the fleet advisor' : 'Launching') : failed ? 'Launch failed' : 'Launch complete'
  const kicker = kind === 'advisor' ? 'fleet advisor · myelindrite' : (run ? run.launch_project_slug : sel.project ?? '') + ' · ' + (run ? run.launch_provider_name : sel.provider ?? '')
  const goLabel = kind === 'advisor' ? 'Go to the fleet in Synapse' : 'Go to ' + (run?.launch_project_slug ?? 'the project') + ' in Synapse'
  return <>
    <div className="cortex-dialog-overlay" />
    <div ref={panel} className="cortex-dialog md-dialog md-dialog--run" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <div className="cortex-dialog-heading">
        <div className="md-dialog__title md-dialog__title--stack">
          <span className="cortex-field-label">{kicker}</span>
          <h2 className="md-display">{title}</h2>
        </div>
        <span className={'cortex-badge cortex-tone--' + termTone(run)}>{termState(run)}</span>
      </div>
      <StageList stages={run ? run.stages : []} provider={sel.provider} live />
      <LaunchLog run={run} height="14rem" label="Launch log" />
      <div className="md-actions md-actions--end">
        {(done || !run) && <Button variant="quiet" size="small" onClick={onClose}>Close · log stays on the page</Button>}
        {ok && <a className="cortex-button" data-slot="button" data-variant="primary" data-size="large" href="../synapse/"><span className="cortex-button__face">{goLabel}</span></a>}
        {failed && <Button variant="consequential" size="small" onClick={onClose}>Back to settings</Button>}
      </div>
    </div>
  </>
}
