import { createContext, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { BrandMark } from '@/core/components/BrandMark'
import { directoryHref } from '@/core/runtime/navigation'
import type { SitePage } from '@/core/runtime/siteConfig'
import { ArrivalVeil } from './ArrivalVeil'
import { Backdrop } from './Backdrop'
import './AppShell.css'

/** A page with a `redirect` is an alias: its sidebar link goes straight to the redirect target, so no link names an address that only forwards. */
export type AppShellPage = Omit<SitePage, 'component'>

const StripContext = createContext<HTMLElement | null>(null)

/** Places its children in the strip under the shell bar: a page's own filters, live state and controls. The strip has no fixed fields. */
export function ShellStrip({ children }: { children: ReactNode }) {
  const strip = useContext(StripContext)
  return strip ? createPortal(children, strip) : null
}
export interface AppShellDoor { id: string; name: string; href: string; light: string; icon?: string }

/** The project's door picture in the bar. The name beside it labels the link, so the picture carries no text of its own. */
export function DoorIcon({ src }: { src?: string }) {
  return src ? <img className="app-shell__door-icon" src={src} width="26" height="26" alt="" decoding="async" /> : null
}

interface AppShellProps {
  siteName: string
  pages: readonly AppShellPage[]
  /** Project doorways: lit miniature doors in the bar. The current project's door is lit and tints the scene. */
  doors?: readonly AppShellDoor[]
  activePath: string
  onNavigate: (path: string) => void
  children: ReactNode
  context?: ReactNode
  systemTray?: ReactNode
  /** Empty keeps the shared poster visible without loading motion media. */
  backgroundVideo?: string
  /** Adds the scrolling workspace to the keyboard order for long-form pages. */
  focusableWorkspace?: boolean
  /** Omits the header and tab ribbon and removes workspace padding, for a page that is itself the navigation. */
  bare?: boolean
  /** Shows the doorway mark beside the site name. */
  brandMark?: boolean
  /** Draws the bar and sidebar with no surface or dividing line, so one scene runs unbroken behind the whole shell. */
  seamless?: boolean
  /** A picture or film that stands behind the whole shell in place of the shared backdrop and fades into the void at its foot. */
  scene?: ReactNode
  /** Where the site name links. Omitted, it links to the first bare page. */
  homePath?: string
  /** Shows the project doorways and the context label in the bar. Turned off, the bar carries only the site name and the tray. */
  operatorBar?: boolean
}

const PRIMARY_BUTTON = 0

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === PRIMARY_BUTTON && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
}

const NO_DOORS: readonly AppShellDoor[] = []

interface SidebarSection { key: string; heading?: string; pages: AppShellPage[] }

/** A door address may carry the trailing slash a static host serves; the current path never does, so the comparison drops it. */
function isWithin(path: string, door: AppShellDoor): boolean {
  const base = door.href.replace(/\/+$/, '')
  return path === base || path.startsWith(`${base}/`)
}

/** Gathers pages under their group heading, keeping first-seen order. Ungrouped pages take the fallback heading. */
function groupPages(pages: readonly AppShellPage[], fallback?: string): SidebarSection[] {
  const sections: SidebarSection[] = []
  for (const page of pages) {
    const heading = page.group ?? fallback
    const section = sections.find((candidate) => candidate.heading === heading)
    if (section) section.pages.push(page)
    else sections.push({ key: page.path, heading, pages: [page] })
  }
  return sections
}

export function AppShell({ siteName, pages, doors = NO_DOORS, activePath, onNavigate, children, context, systemTray, backgroundVideo, focusableWorkspace = false, bare = false, brandMark = true, seamless = false, scene, homePath: homeOverride, operatorBar = true }: AppShellProps) {
  const currentDoor = doors.find((door) => isWithin(activePath, door))
  const immersive = pages.find((page) => page.path === activePath)?.immersive === true
  const [strip, setStrip] = useState<HTMLElement | null>(null)
  const homePath = homeOverride ?? pages.find((page) => page.bare)?.path
  const listed = pages.filter((page) => !page.bare && !page.unlisted)
  // The sidebar lists the current project's pages first, then the pages that belong to no project. Other projects are reached by their door.
  const sections = [
    ...groupPages(currentDoor ? listed.filter((page) => isWithin(page.path, currentDoor)) : [], currentDoor?.name),
    ...groupPages(listed.filter((page) => !doors.some((door) => isWithin(page.path, door)))),
  ]
  const follow = (path: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isPlainLeftClick(event)) return
    event.preventDefault()
    onNavigate(path)
  }
  const mark = brandMark && <span className="app-shell__mark"><BrandMark /></span>
  const navigation = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = navigation.current
    if (!element) return
    const revealActive = () => element.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const observer = new ResizeObserver(revealActive)
    observer.observe(element)
    revealActive()
    return () => observer.disconnect()
  }, [activePath, pages, bare, immersive])
  if (bare) {
    return (
      <div className="app-shell" data-bare>
        <main id="workspace" tabIndex={-1} className="app-shell__main">{children}</main>
        <ArrivalVeil />
      </div>
    )
  }
  return (
    <div className="app-shell" data-light={currentDoor?.light} data-seamless={seamless || undefined}>
      {scene
        ? <div className="app-shell__scene" aria-hidden="true">{scene}</div>
        : <Backdrop dim light={currentDoor?.light} backgroundVideo={backgroundVideo} />}
      <a className="app-shell__skip" href="#workspace">Skip to workspace</a>
      <header className="app-shell__header">
        {homePath === undefined
          ? <span className="app-shell__brand">{mark}{siteName}</span>
          : <a className="app-shell__brand" href={directoryHref(homePath)} onClick={follow(homePath)}>{mark}{siteName}</a>}
        {operatorBar && context && <div className="app-shell__context">{context}</div>}
        {operatorBar && doors.length > 0 && (
          <nav className="app-shell__doors" aria-label="Projects">
            {doors.map((door) => (
              <a key={door.id} className="app-shell__door" data-light={door.light}
                href={door === currentDoor ? directoryHref(door.href) : `${directoryHref(door.href)}?portal=${door.light}`}
                aria-current={door === currentDoor ? 'location' : undefined}>
                <DoorIcon src={door.icon} />
                <span className="app-shell__door-name">{door.name}</span>
              </a>
            ))}
          </nav>
        )}
        {systemTray && <aside className="app-shell__tray" aria-label="System status">{systemTray}</aside>}
      </header>
      <div ref={setStrip} className="app-shell__strip" />
      <div className="app-shell__body">
        {!immersive && (
          <nav ref={navigation} className="app-shell__sidebar" aria-label="Pages"
            onFocus={event => event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })}>
            {sections.map((section) => (
              <div key={section.key} className="app-shell__group">
                {section.heading && <span className="app-shell__group-heading">{section.heading}</span>}
                {section.pages.map((page) => (
                  <a key={page.path} className="app-shell__link" href={directoryHref(page.redirect ?? page.path)}
                    aria-current={page.path === activePath ? 'page' : undefined} onClick={follow(page.redirect ?? page.path)}>
                    {page.title}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        )}
        <main id="workspace" tabIndex={focusableWorkspace ? 0 : -1} className="app-shell__main">
          <StripContext.Provider value={strip}>{children}</StripContext.Provider>
        </main>
      </div>
      <ArrivalVeil />
    </div>
  )
}
