import { useState, type ReactNode } from 'react'
import { Backdrop } from '../../../../foundation/frontend/src/core/layout/Backdrop'
import brandMark from '../../../../brand-media/site/brand-mark.png'
import site from '../../../config/site.json'
import type { AreaId } from './data/types'

const SIDEBAR_STORAGE_KEY = 'cortex-shell.sidebar'

function doorHref(doorId: string): string {
  if (doorId === 'palimpsest') return './'
  return `../${doorId}/`
}

function pageHref(doorId: string, pageId: string): string {
  if (doorId === 'palimpsest') return `./?area=${encodeURIComponent(pageId)}`
  if (doorId === 'synapse') {
    if (pageId === 'watch') return '../synapse/'
    return `../synapse/?open=${encodeURIComponent(pageId)}`
  }
  return `../${doorId}/`
}

function readInitialSidebarOpen(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) !== 'hidden'
  } catch {
    return true
  }
}

interface PalimpsestShellProps {
  currentPage: AreaId
  onSelectPage: (area: AreaId) => void
  children: ReactNode
}

export function PalimpsestShell({ currentPage, onSelectPage, children }: PalimpsestShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(readInitialSidebarOpen)
  const doors = site.portal.doors
  const currentDoor = doors.find(d => d.id === 'palimpsest')
  const palimpsestPages = site.pages.filter(p => p.door === 'palimpsest')
  const otherDoors = doors.filter(d => d.id !== 'palimpsest')

  const toggleSidebar = () => {
    setSidebarOpen(prev => {
      const next = !prev
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? 'shown' : 'hidden')
      } catch {
        // Storage unavailable
      }
      return next
    })
  }

  return (
    <div className="app-shell" data-light={currentDoor ? currentDoor.light : ''}>
      <Backdrop light={currentDoor?.light} dim />
      <a className="app-shell__skip" href="#workspace">Skip to workspace</a>
      <header className="app-shell__header">
        <button
          type="button"
          className="app-shell__brand"
          aria-expanded={sidebarOpen}
          aria-controls="site-nav"
          data-site-toggle=""
          title="Show or hide the site navigation"
          onClick={toggleSidebar}
        >
          <span className="app-shell__mark">
            <img className="cortex-brand-mark" src={brandMark} alt="" aria-hidden="true" draggable={false} />
          </span>
          {site.site.name}
          <span className="app-shell__brand-caret" aria-hidden="true" />
        </button>
        <nav className="app-shell__doors" aria-label="Projects">
          {doors.map(door => (
            <a
              key={door.id}
              className="app-shell__door"
              data-light={door.light}
              href={doorHref(door.id)}
              aria-current={door.id === 'palimpsest' ? 'location' : undefined}
              onClick={door.id === 'palimpsest' ? event => { event.preventDefault(); onSelectPage('usage') } : undefined}
            >
              <span className="app-shell__door-name">{door.display_name}</span>
            </a>
          ))}
        </nav>
        <div className="app-shell__tray" />
      </header>
      <div className="app-shell__body">
        <nav className="app-shell__sidebar" id="site-nav" aria-label="Site navigation" hidden={!sidebarOpen}>
          <div className="app-shell__group" data-light={currentDoor ? currentDoor.light : ''}>
            {currentDoor && <span className="app-shell__group-heading">{currentDoor.display_name}</span>}
            {palimpsestPages.map(page => (
              <a
                key={page.id}
                className="app-shell__link"
                href={pageHref('palimpsest', page.id)}
                aria-current={page.id === currentPage ? 'page' : undefined}
                onClick={event => {
                  event.preventDefault()
                  onSelectPage(page.id as AreaId)
                }}
              >
                {page.title}
              </a>
            ))}
          </div>
          <div className="app-shell__site">
            <a className="app-shell__link" href="../../../index.html">Portal</a>
            {otherDoors.map(door => {
              const doorPages = site.pages.filter(p => p.door === door.id)
              return (
                <div key={door.id} className="app-shell__group" data-light={door.light}>
                  <span className="app-shell__group-heading">{door.display_name}</span>
                  {doorPages.map(page => (
                    <a key={`${door.id}-${page.id}`} className="app-shell__link" href={pageHref(door.id, page.id)}>
                      {page.title}
                    </a>
                  ))}
                </div>
              )
            })}
          </div>
        </nav>
        <main id="workspace" tabIndex={-1} className="app-shell__main">
          {children}
        </main>
      </div>
    </div>
  )
}
