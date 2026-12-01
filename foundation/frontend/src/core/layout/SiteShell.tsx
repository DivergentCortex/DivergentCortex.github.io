import { useState, type ReactNode } from 'react'
import { log } from '@modules/tslogger/browser'
import { Backdrop } from './Backdrop'
import brandMark from '../../../../../brand-media/site/brand-mark.png'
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

export interface SiteShellSitePage extends SiteShellPage {
  door: string
  href: string
}

export interface SiteShellProps {
  siteName: string
  doors: readonly SiteShellDoor[]
  pages: readonly SiteShellPage[]
  /** Every area's pages. When given, the sidebar lists the other areas' pages under Portal, each as a link to its own page. */
  sitePages?: readonly SiteShellSitePage[]
  currentDoor: string
  currentPage: string
  homeHref?: string
  /** The area whose sidebar group holds the Portal link, the same on every page. Without it the link heads the other areas. */
  homeDoor?: string
  tray?: ReactNode
  children: ReactNode
  onPage: (id: string) => void
}

const SIDEBAR_STORAGE_KEY = 'cortex-shell.sidebar'

function readInitialSidebarOpen(): boolean {
  try {
    log('Reading sidebar preference', 'verbose')
    const open = window.localStorage.getItem(SIDEBAR_STORAGE_KEY) !== 'hidden'
    log('Sidebar preference read', 'verbose')
    return open
  } catch (error) {
    log(`Sidebar preference read failed: ${String(error)}`, 'warning')
    return true
  }
}

/** Shared project navigation: one shell for every page, with the door bar, the full site sidebar and the page tray. */
export function SiteShell({ siteName, doors, pages, sitePages, currentDoor, currentPage, homeHref = '../portal/', homeDoor, tray, children, onPage }: SiteShellProps) {
  const [open, setOpen] = useState<boolean>(readInitialSidebarOpen)
  const current = doors.find(door => door.id === currentDoor)
  const homeGroup = homeDoor !== undefined && doors.some(door => door.id === homeDoor) ? homeDoor : null
  const portalLink = <a className="app-shell__link" href={homeHref}>Portal</a>
  const toggle = () => {
    setOpen(value => {
      const next = !value
      const preference = next ? 'shown' : 'hidden'
      try {
        log(`Writing sidebar preference ${preference}`, 'info')
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, preference)
        log(`Sidebar preference written ${preference}`, 'success')
      } catch (error) {
        log(`Sidebar preference write failed: ${String(error)}`, 'warning')
      }
      return next
    })
  }
  return (
    <div className="app-shell" data-light={current?.light}>
      <Backdrop light={current?.light} dim />
      <a className="app-shell__skip" href="#workspace">Skip to workspace</a>
      <header className="app-shell__header">
        <button type="button" className="app-shell__brand" aria-expanded={open} aria-controls="site-nav"
          onClick={toggle} title="Show or hide the site navigation">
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
            {pages.map(page => {
              const destination = sitePages?.find(item => item.door === currentDoor && item.id === page.id)
              return destination ? (
                <a className="app-shell__link" data-current-area="" href={destination.href} key={page.id}
                  aria-current={page.id === currentPage ? 'page' : undefined} onClick={event => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    onPage(page.id)
                  }}>
                  {page.title}
                </a>
              ) : (
                <button type="button" className="app-shell__link" key={page.id}
                  aria-current={page.id === currentPage ? 'page' : undefined} onClick={() => onPage(page.id)}>
                  {page.title}
                </button>
              )
            })}
            {homeGroup === currentDoor && portalLink}
          </div>
          <div className="app-shell__site">
            {homeGroup === null && portalLink}
            {sitePages && doors.filter(door => door.id !== currentDoor).map(door => (
              <div className="app-shell__group" data-light={door.light} key={door.id}>
                <span className="app-shell__group-heading">{door.display_name}</span>
                {sitePages.filter(page => page.door === door.id).map(page => (
                  <a className="app-shell__link" href={page.href} key={page.id}>{page.title}</a>
                ))}
                {homeGroup === door.id && portalLink}
              </div>
            ))}
          </div>
        </nav>
        <main id="workspace" tabIndex={-1} className="app-shell__main">{children}</main>
      </div>
    </div>
  )
}
