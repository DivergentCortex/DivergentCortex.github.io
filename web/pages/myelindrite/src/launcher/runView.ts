import type { LaunchRun } from '../data/types'

/** Maps the run's server state string to the words and tones the page shows. No state is derived here. */
export function logState(run: LaunchRun | null): string {
  if (!run) return 'waiting'
  return run.launch_state === 'running' ? 'following' : run.launch_state
}

export function termState(run: LaunchRun | null): string {
  if (!run) return 'not started'
  if (run.launch_state === 'running') return 'launching'
  return run.launch_state === 'complete' ? 'on the fleet' : 'failed'
}

export function termTone(run: LaunchRun | null): string {
  if (!run) return 'quiet'
  if (run.launch_state === 'running') return 'warning'
  return run.launch_state === 'complete' ? 'ok' : 'critical'
}
