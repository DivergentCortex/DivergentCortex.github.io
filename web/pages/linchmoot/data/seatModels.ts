interface PaneModelReading {
  agent_id: string | null
  session: string
  reading_status: string
  reading_age_seconds: number | null
  reading_stale_seconds: number | null
  model_displayed: string | null
  effort_displayed: string | null
}

interface SeatIdentity {
  agent_id: string
  tmux_session?: string | null
  name_provider: string | null
  role: string | null
}

export interface SeatModel {
  model: string
  effort: string | null
  warning?: string
}

export function seatModel(seat: SeatIdentity, pane: PaneModelReading): SeatModel | undefined {
  if (!seat.tmux_session || pane.agent_id !== seat.agent_id || pane.session !== seat.tmux_session
    || pane.reading_status !== 'read' || pane.reading_age_seconds == null || pane.reading_stale_seconds == null
    || pane.reading_age_seconds < 0 || pane.reading_age_seconds > pane.reading_stale_seconds) return
  const model = pane.model_displayed?.trim()
  if (!model) return
  const effort = pane.effort_displayed?.trim() || null
  const isSol62 = /^gpt-6\.2[ -]+sol$/i.test(model)
  let warning: string | undefined
  if (seat.name_provider === 'codex' && seat.role === 'advisor' && (!isSol62 || (effort && effort.toLowerCase() !== 'medium'))) {
    warning = 'Codex advisor target: GPT-6.2 Sol · medium.'
  } else if (seat.name_provider === 'codex' && seat.role && seat.role !== 'advisor' && isSol62) {
    warning = 'GPT-6.2 Sol is reserved for Codex advisors.'
  }
  return { model, effort, warning }
}

export function seatModelLabel(reading?: SeatModel): string {
  return reading ? `${reading.model} · ${reading.effort ?? 'effort not reported'}` : 'Model not reported'
}
