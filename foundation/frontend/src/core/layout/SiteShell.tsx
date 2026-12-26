import { useEffect, useState, type ReactNode } from 'react'
import { logError } from '@modules/tslogger/browser'
import { BrandMark } from '@/core/components/BrandMark'
import { directoryHref } from '@/core/runtime/navigation'
import { Backdrop } from './Backdrop'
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
  /** A viewport-sized workspace whose content owns its scroll regions (`desktop-panel` clips only at desktop width). */
  workspaceScroll?: 'panel' | 'desktop-panel'
  children: ReactNode
  onPage: (id: string) => void
}

const SIDEBAR_STORAGE_KEY = 'cortex-shell.sidebar'

function readInitialSidebarOpen(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) !== 'hidden'
  } catch (error) {
    logError(error, { source: 'SiteShell sidebar preference read' })
    return true
  }
}

/** Shared project navigation: one shell for every page, with the door bar, the full site sidebar and the page tray. */
export function SiteShell({ siteName, doors, pages, sitePages, currentDoor, currentPage, homeHref = '/', homeDoor, tray, workspaceScroll, children, onPage }: SiteShellProps) {
  const [open, setOpen] = useState<boolean>(true)
  useEffect(() => {
    if (!readInitialSidebarOpen()) setOpen(false)
  }, [])
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set(doors.filter(door => door.id !== currentDoor).map(door => door.id)))
  const toggleGroup = (id: string) => setCollapsed(previous => {
    const next = new Set(previous)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })
  const current = doors.find(door => door.id === currentDoor)
  const homeGroup = homeDoor !== undefined && doors.some(door => door.id === homeDoor) ? homeDoor : null
  const portalLink = <a className="app-shell__link" href={directoryHref(homeHref)}>Portal</a>
  const toggle = () => {
    setOpen(value => {
      const next = !value
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? 'shown' : 'hidden')
      } catch (error) {
        logError(error, { source: 'SiteShell sidebar preference write' })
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
          <span className="app-shell__mark"><BrandMark /></span>
          {siteName}<span className="app-shell__brand-caret" aria-hidden="true" />
        </button>
        <nav className="app-shell__doors" aria-label="Projects">
          {doors.map(door => (
            <a className="app-shell__door" data-light={door.light} href={directoryHref(door.href)}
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
            <button type="button" className="app-shell__group-heading app-shell__group-toggle" aria-expanded={!collapsed.has(currentDoor)} onClick={() => toggleGroup(currentDoor)}>{current?.display_name}<span aria-hidden="true">{collapsed.has(currentDoor) ? '▸' : '▾'}</span></button>
            {!collapsed.has(currentDoor) && pages.map(page => {
              const destination = sitePages?.find(item => item.door === currentDoor && item.id === page.id)
              return destination ? (
                <a className="app-shell__link" data-current-area="" data-page-id={page.id} href={directoryHref(destination.href)} key={page.id}
                  aria-current={page.id === currentPage ? 'page' : undefined} onClick={event => {
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    onPage(page.id)
                  }}>
                  {page.title}
                </a>
              ) : (
                <button type="button" className="app-shell__link" data-page-id={page.id} key={page.id}
                  aria-current={page.id === currentPage ? 'page' : undefined} onClick={() => onPage(page.id)}>
                  {page.title}
                </button>
              )
            })}
            {!collapsed.has(currentDoor) && homeGroup === currentDoor && portalLink}
          </div>
          <div className="app-shell__site">
            {homeGroup === null && portalLink}
            {sitePages && doors.filter(door => door.id !== currentDoor).map(door => (
              <div className="app-shell__group" data-light={door.light} key={door.id}>
                <button type="button" className="app-shell__group-heading app-shell__group-toggle" aria-expanded={!collapsed.has(door.id)} onClick={() => toggleGroup(door.id)}>{door.display_name}<span aria-hidden="true">{collapsed.has(door.id) ? '▸' : '▾'}</span></button>
                {!collapsed.has(door.id) && sitePages.filter(page => page.door === door.id).map(page => (
                  <a className="app-shell__link" href={directoryHref(page.href)} key={page.id}>{page.title}</a>
                ))}
                {!collapsed.has(door.id) && homeGroup === door.id && portalLink}
              </div>
            ))}
          </div>
        </nav>
        <main id="workspace" tabIndex={-1} className="app-shell__main" data-workspace-scroll={workspaceScroll}>{children}</main>
      </div>
    </div>
  )
}
