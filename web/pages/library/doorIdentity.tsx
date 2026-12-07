import { doors } from '../portal/doors'

/** Card title and accent for a named system: a product takes its portal doorway light and the shell's lit door mark. */
export function doorIdentity(id: string, name: string) {
  const door = doors.find(item => item.id === id)
  if (!door) return { title: name }
  return {
    title: <><span className="app-shell__door" data-light={door.light} aria-hidden="true" /> {name}</>,
    accent: `var(--cortex-door-light-${door.light})`,
  }
}
