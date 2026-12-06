import { isShowcaseLauncher } from '../data/liveInventory'
import { LAUNCHER_UNAVAILABLE } from '../data/launcherData'
import { RecessedWell } from '@/core/components/RecessedWell'
import { FORMAT } from '../format/format'
import { logState, termTone } from '../launcher/runView'
import type { LaunchRun } from '../data/types'

interface LaunchLogProps { run: LaunchRun | null; height: string; label: string; showEmpty?: boolean; action?: React.ReactNode }

/** The launcher's log for one launch, read only, severity written out beside its tone. */
export function LaunchLog({ run, height, label, showEmpty = false, action }: LaunchLogProps) {
  return (
    <section className="cortex-terminal" aria-label={label} style={{ '--terminal-height': height } as React.CSSProperties}>
      <div className="cortex-terminal__bar">
        <span className="cortex-nowrap">{run?.log_file ?? (isShowcaseLauncher ? 'Demo launch log' : 'Log unavailable')}</span>
        <RecessedWell tone={termTone(run)}>{logState(run)}</RecessedWell>
        {action}
      </div>
      <div className="cortex-terminal__body">
        {showEmpty && !run && (
          <div className="cortex-terminal__line" data-tone="verbose"><span className="cortex-terminal__tag" /><span>{isShowcaseLauncher ? 'Preview a launch to see its receipt.' : LAUNCHER_UNAVAILABLE}</span></div>
        )}
        {run?.log_lines.map((line, index) => (
          <div key={index} className="cortex-terminal__line cortex-terminal__line--log" data-tone={FORMAT.logTone(line.log_severity)}>
            <span className="cortex-terminal__time">{line.log_time}</span>
            <span className="cortex-terminal__tag">{FORMAT.severity(line.log_severity)}</span>
            <span>{line.log_message}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
