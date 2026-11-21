import { useState, type ReactNode } from 'react'
import brandMark from '../components/brand-mark.png'
import './AppShell.css'

export interface SiteShellDoor {
  id: string
  display_name: string
  light: string
  href: string
}

export interface SiteShellPage {
  id: string
  title: string
}

export interface SiteShellProps {
  siteName: string
  doors: readonly SiteShellDoor[]
  pages: readonly SiteShellPage[]
  currentDoor: string
  currentPage: string
  homeHref?: string
  tray?: ReactNode
  children: ReactNode
  onPage: (id: string) => void
}

/** Shared project navigation, using the same Foundation structure as the design reference. */
export function SiteShell({ siteName, doors, pages, currentDoor, currentPage, homeHref = '../portal/', tray, children, onPage }: SiteShellProps) {
  const [open, setOpen] = useState(true)
  const current = doors.find(door => door.id === currentDoor)
  return (
    <div className="app-shell" data-light={current?.light}>
      <a className="app-shell__skip" href="#workspace">Skip to workspace</a>
      <header className="app-shell__header">
        <button type="button" className="app-shell__brand" aria-expanded={open} aria-controls="site-nav"
          onClick={() => setOpen(value => !value)} title="Show or hide the site navigation">
          <span className="app-shell__mark"><img className="cortex-brand-mark" src={brandMark} alt="" draggable={false} /></span>
          {siteName}<span className="app-shell__brand-caret" aria-hidden="true" />
        </button>
        <nav className="app-shell__doors" aria-label="Projects">
          {doors.map(door => (
            <a className="app-shell__door" data-light={door.light} href={door.href}
              aria-current={door.id === currentDoor ? 'location' : undefined} key={door.id}>
              <span className="app-shell__door-name">{door.display_name}</span>
            </a>
          ))}
        </nav>
        <div className="app-shell__tray">{tray}</div>
      </header>
      <div className="app-shell__body">
        <nav className="app-shell__sidebar" id="site-nav" aria-label="Site navigation" hidden={!open}>
          <div className="app-shell__group" data-light={current?.light}>
            <span className="app-shell__group-heading">{current?.display_name}</span>
            {pages.map(page => (
              <button type="button" className="app-shell__link" key={page.id}
                aria-current={page.id === currentPage ? 'page' : undefined} onClick={() => onPage(page.id)}>
                {page.title}
              </button>
            ))}
          </div>
          <div className="app-shell__site"><a className="app-shell__link" href={homeHref}>Portal</a></div>
        </nav>
        <main id="workspace" tabIndex={-1} className="app-shell__main">{children}</main>
      </div>
    </div>
  )
}
