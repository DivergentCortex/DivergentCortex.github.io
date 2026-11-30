import type { WellTone } from '@/core/components/RecessedWell'
import type { LaunchRun } from '../data/types'

/** The words and tone the run is shown with. They arrive with the run; only the no-run state is page copy. */
export function logState(run: LaunchRun | null): string {
  return run ? run.launch_log_label : 'waiting'
}

export function termState(run: LaunchRun | null): string {
  return run ? run.launch_term_label : 'not started'
}

export function termTone(run: LaunchRun | null): WellTone {
  return run ? run.launch_tone : 'quiet'
}
