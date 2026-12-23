import site from './config/site.json'
import demoSkills from './pages/synapse/config/demo-skills.json'
import { registerShowcaseSkills, registerShowcaseTransport } from '@/core/runtime/showcaseTransport'
import { readEngramShowcase, sendEngramShowcase } from './pages/engram/data/showcase'
import { readPalimpsestShowcase } from './pages/palimpsest/data/showcase'
import { registerSynapse } from './pages/synapse/registration'
import { registerPalimpsest } from './pages/palimpsest/registration'
import { registerTelemetry } from './pages/telemetry/registration'
import { registerAxon } from './pages/axon/registration'
import { registerMyelinDrite } from './pages/myelindrite/registration'
import { registerEngram } from './pages/engram/registration'
import { registerLibrary } from './pages/library/registration'
import type { AreaRegistration } from './features/areas/registration'

type ConfiguredArea = Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>
const settings: { site: { name: string }; areas?: ConfiguredArea[] } = site

registerShowcaseSkills(demoSkills)
registerShowcaseTransport('/upstream/palimpsest/', { read: readPalimpsestShowcase })
registerShowcaseTransport('/api/engram/', { read: readEngramShowcase, write: sendEngramShowcase })

export const areas: readonly AreaRegistration[] = (settings.areas ?? []).flatMap((area) => {
  if (area.id === 'synapse') return [registerSynapse(area)]
  if (area.id === 'palimpsest') return [registerPalimpsest(area)]
  if (area.id === 'telemetry') return [registerTelemetry(area)]
  if (area.id === 'axon') return [registerAxon(area)]
  if (area.id === 'myelindrite') return [registerMyelinDrite(area)]
  if (area.id === 'engram') return [registerEngram(area)]
  if (area.id === 'library') return [registerLibrary(area)]
  throw new Error(`No frontend registration for area ${area.id}`)
})
