import site from './config/site.json'
import demoSkills from './pages/linchmoot/config/demo-skills.json'
import { registerShowcaseSkills, registerShowcaseTransport } from '@/core/runtime/showcaseTransport'
import { readPalimpsestShowcase } from './pages/palimpsest/data/showcase'
import { registerLinchMoot } from './pages/linchmoot/registration'
import { registerPalimpsest } from './pages/palimpsest/registration'
import { registerTelemetry } from './pages/telemetry/registration'
import { registerAwlwrite } from './pages/awlwrite/registration'
import { registerMyelinDrite } from './pages/myelindrite/registration'
import { registerLibrary } from './pages/library/registration'
import type { AreaRegistration } from './features/areas/registration'

type ConfiguredArea = Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>
const settings: { site: { name: string }; areas?: ConfiguredArea[] } = site

registerShowcaseSkills(demoSkills)
registerShowcaseTransport('/upstream/palimpsest/', { read: readPalimpsestShowcase })

export const areas: readonly AreaRegistration[] = (settings.areas ?? []).flatMap((area) => {
  if (area.id === 'linchmoot') return [registerLinchMoot(area)]
  if (area.id === 'palimpsest') return [registerPalimpsest(area)]
  if (area.id === 'telemetry') return [registerTelemetry(area)]
  if (area.id === 'awlwrite') return [registerAwlwrite(area)]
  if (area.id === 'myelindrite') return [registerMyelinDrite(area)]
  if (area.id === 'library') return [registerLibrary(area)]
  throw new Error(`No frontend registration for area ${area.id}`)
})
