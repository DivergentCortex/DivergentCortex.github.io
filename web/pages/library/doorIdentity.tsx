import { BrandMark } from '@/core/components/BrandMark'
import { doors } from '../portal/doors'

/** A card title and accent in a product's portal door light, with that light's door mark. An entry with no door keeps its plain name. */
export function doorIdentity(id: string, name: string) {
  const door = doors.find(item => item.id === id)
  if (!door) return { title: name }
  return {
    title: <><BrandMark light={door.light} /> {name}</>,
    accent: `var(--cortex-door-light-${door.light})`,
  }
}
