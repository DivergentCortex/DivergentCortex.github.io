import { ArtworkDoorScene, type ArtworkDoor } from '@/core/layout/ArtworkDoorScene'
import artwork from './portal-master.png'
import { doors } from './doors'

function navigateToDoor(door: ArtworkDoor): void {
  const destination = new URL(door.href, window.location.href)
  destination.searchParams.set('portal', door.light)
  window.location.assign(destination)
}

export function Portal() {
  return <ArtworkDoorScene doors={doors} artwork={artwork} onNavigate={navigateToDoor} />
}
