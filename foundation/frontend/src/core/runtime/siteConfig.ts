/// <reference types="vite/client" />
import type { ComponentType, LazyExoticComponent, ReactNode } from 'react'

export interface SitePage {
  path: string
  title: string
  component: LazyExoticComponent<ComponentType>
  /** Renders the page edge to edge with no shell header, tab ribbon or workspace padding. For a page that is itself the navigation. */
  bare?: boolean
  /** Sidebar heading this page is listed under. Pages sharing a group sit together; a project's ungrouped pages sit under the project's name. */
  group?: string
  /** Hides the page sidebar so the page takes the full width under the bar. For a board the operator works in all day. */
  immersive?: boolean
}

/** A project doorway in the shell bar: a lit miniature door that crosses into that project. `light` is threshold, frost, verdant or sodium. */
export interface SiteDoor {
  id: string
  name: string
  href: string
  light: string
}

export interface SiteConfig {
  name: string
  pages: readonly SitePage[]
  /** Project doorways shown in the shell bar. A page whose path is a door's href is reached through its door, not the page links. */
  doors?: readonly SiteDoor[]
  context?: ReactNode
  systemTray?: ReactNode
}
