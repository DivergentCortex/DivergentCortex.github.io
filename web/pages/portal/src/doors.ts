import site from '../../../config/site.json'

/** One doorway on the front-page portal. `light` selects a light in ArtworkDoorScene.css: threshold, frost, verdant or sodium. `action` is the door's verb on the button. */
export interface PortalDoor {
  id: string
  display_name: string
  href: string
  light: string
  action: string
}

const settings: { portal?: { doors?: PortalDoor[] } } = site

export const doors: readonly PortalDoor[] = settings.portal?.doors ?? []

if (doors.length === 0) throw new Error('config/site.json portal.doors is empty')
