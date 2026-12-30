import type { Launcher } from '../launcher/useLauncher'

export const fleetHref = '../linchmoot/?open=fleet&from=myelindrite'
const key = 'myelindrite.previewSeats'

export function rememberPreviewSeats(sessions: Launcher['sessions']) {
  const seats = sessions.map(({ agent_id, name_agent, project_path, provider, selection, resumed }) => ({
    agent_id, name_agent, project_path, provider, model: selection.model, effort: selection.effort, resumed,
  }))
  try {
    sessionStorage.setItem(key, JSON.stringify(seats))
  } catch {
    // Fleet remains accessible when browser storage is disabled.
    return
  }
}

export function readPreviewSeats(): Array<{
  agent_id: string; name_agent: string; project_path: string; provider: string; model: string; effort: string; resumed: boolean
}> {
  if (typeof window === 'undefined') return []
  const params = new URLSearchParams(window.location.search)
  if (!import.meta.env.VITE_SHOWCASE || params.get('from') !== 'myelindrite' || params.get('open') !== 'fleet') return []
  try {
    const seats = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    return Array.isArray(seats) ? seats.filter((seat, index) => seat && seats.findIndex(other => other?.agent_id === seat.agent_id) === index && ['agent_id', 'name_agent', 'project_path', 'provider', 'model', 'effort']
      .every(field => typeof seat[field] === 'string')) : []
  } catch {
    return []
  }
}
