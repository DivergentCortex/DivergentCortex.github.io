import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { Layers } from 'lucide-react'
import { ArrivalVeil } from './ArrivalVeil'
import { Backdrop } from './Backdrop'
import './AppShell.css'

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any
    }
  }
}

export interface AppShellPage { path: string; title: string }

interface AppShellProps {
  siteName: string
  pages: readonly AppShellPage[]
  activePath: string
  onNavigate: (path: string) => void
  children: ReactNode
  context?: ReactNode
  systemTray?: ReactNode
}

const PRIMARY_BUTTON = 0

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === PRIMARY_BUTTON && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
}

export function AppShell({ siteName, pages, activePath, onNavigate, children, context, systemTray }: AppShellProps) {
  const navigation = useRef<HTMLElement>(null)
  useEffect(() => {
    const element = navigation.current!
    const revealActive = () => element.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const observer = new ResizeObserver(revealActive)
    observer.observe(element)
    revealActive()
    return () => observer.disconnect()
  }, [activePath, pages])
  return (
    <div className="app-shell">
      <Backdrop dim />
      <a className="app-shell__skip" href="#workspace">Skip to workspace</a>
      <header className="app-shell__header">
        <span className="app-shell__brand"><span className="app-shell__mark"><Layers aria-hidden="true" /></span>{siteName}</span>
        {context && <div className="app-shell__context">{context}</div>}
        {systemTray && <aside className="app-shell__tray" aria-label="System status">{systemTray}</aside>}
      </header>
      <nav ref={navigation} className="app-shell__tabs" aria-label="Pages"
        onFocus={event => event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })}>
        {pages.map((page) => (
          <a key={page.path} className="app-shell__tab" href={page.path}
            aria-current={page.path === activePath ? 'page' : undefined}
            onClick={(event) => {
              if (!isPlainLeftClick(event)) return
              event.preventDefault()
              onNavigate(page.path)
            }}>
            {page.title}
          </a>
        ))}
      </nav>
      <main id="workspace" tabIndex={-1} className="app-shell__main">{children}</main>
      <ArrivalVeil />
    </div>
  )
}
