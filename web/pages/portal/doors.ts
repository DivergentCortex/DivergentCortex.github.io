import site from '../../config/site.json'

/** One doorway on the front-page portal. `light` selects a token in Portal.css: threshold, frost, verdant, sodium or nebula. `action` is the door's verb on the button. */
export interface PortalDoor {
  id: string
  display_name: string
  href: string
  light: string
  action: string
}

const settings: { portal?: { tagline?: string; doors?: PortalDoor[] } } = site

export const title: string = site.site.name
export const tagline: string = settings.portal?.tagline ?? ''
export const doors: readonly PortalDoor[] = settings.portal?.doors ?? []

if (doors.length === 0) throw new Error('config/site.json portal.doors is empty')
