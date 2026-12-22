/// <reference types="vite/client" />
import { createContext, useContext, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react'

export interface SitePage {
  path: string
  title: string
  /** Omit when this entry only redirects - see `redirect`. */
  component?: LazyExoticComponent<ComponentType>
  /** Renders the page edge to edge with no shell header, tab ribbon or workspace padding. For a page that is itself the navigation. */
  bare?: boolean
  /** Sidebar heading this page is listed under. Pages sharing a group sit together; a project's ungrouped pages sit under the project's name. */
  group?: string
  /** Hides the page sidebar so the page takes the full width under the bar. For a board the operator works in all day. */
  immersive?: boolean
  /** Visiting `path` sends the visitor straight to this path instead, with no page of its own. For a URL a visitor might reasonably guess - a renamed route, a source folder name mistaken for a route - that should land them somewhere real instead of "Page not found". */
  redirect?: string
  /** Leaves the page out of the sidebar. It is still reached by its address and by links from other pages: an article under a listed page. */
  unlisted?: boolean
  /** The browser tab title while this page is open. Omitted, the built route keeps its document title (falling back to the site name). */
  documentTitle?: string
  /** How the shell is drawn around this page. Omitted, the shell is the standard one. */
  shell?: SitePageShell
}

/** Shell options for a long-form page that opens over a scene of its own. */
export interface SitePageShell {
  /** Draws the bar and sidebar with no surface or dividing line, so one scene runs unbroken behind the whole shell. */
  seamless?: boolean
  /** Shows the doorway mark beside the site name. */
  brandMark?: boolean
  /** Adds the scrolling workspace to the keyboard order, for a page of reading. */
  focusableWorkspace?: boolean
  /** The picture or film that stands behind the whole shell in place of the shared backdrop. */
  scene?: LazyExoticComponent<ComponentType>
  /** Where the site name in the bar links. Omitted, it links to the site's first bare page. */
  homePath?: string
  /** Shows the project doorways and the site's context label in the bar. Shown when omitted; a page for visitors who have no way into the projects turns it off. */
  operatorBar?: boolean
}

/** A project doorway in the shell bar: a lit miniature door that crosses into that project. `light` is threshold, frost, verdant, sodium or nebula. */
export interface SiteDoor {
  id: string
  name: string
  href: string
  light: string
  icon?: string
}

export interface SiteConfig {
  name: string
  pages: readonly SitePage[]
  /** Project doorways shown in the shell bar. A page whose path is a door's href is reached through its door, not the page links. */
  doors?: readonly SiteDoor[]
  context?: ReactNode
  systemTray?: ReactNode
}

/** The site configuration, available to a page that composes its own shell inside the Runtime. */
export const SiteConfigContext = createContext<SiteConfig | null>(null)

export function useSiteConfig(): SiteConfig {
  const config = useContext(SiteConfigContext)
  if (config === null) throw new Error('useSiteConfig must be used inside Runtime')
  return config
}
