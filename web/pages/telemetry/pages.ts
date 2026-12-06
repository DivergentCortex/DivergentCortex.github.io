import type { SiteShellPage } from '@/core/layout/SiteShell'
import pageText from './config/page-text.json'

const areas = pageText.areas as Record<string, { title: string }>

export const telemetryPages: readonly SiteShellPage[] = [
  { id: 'overview', title: areas.overview?.title ?? 'Overview' },
  { id: 'cpu', title: areas.cpu?.title ?? 'CPU' },
  { id: 'gpu', title: areas.gpu?.title ?? 'GPU' },
  { id: 'thermals', title: areas.thermals?.title ?? 'Thermals' },
  { id: 'network', title: areas.network?.title ?? 'Network' },
  { id: 'processes', title: areas.processes?.title ?? 'Processes' },
  { id: 'lab', title: areas.lab?.title ?? 'Model lab' },
]
