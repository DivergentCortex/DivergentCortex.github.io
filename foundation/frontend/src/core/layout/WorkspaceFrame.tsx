import type { ReactNode } from 'react'
import { ToolbarSpacer } from './PageToolbar'
import './WorkspaceFrame.css'

/** The full-height column a site workspace draws inside the shell: the threshold glow behind it and the body type on it. */
export function WorkspaceFrame({ children }: { children: ReactNode }) {
  return <div className="cortex-workspace-frame">{children}</div>
}

/** The strip of served status wells across the top of a workspace, with its actions at the far end. */
export function StatusStrip({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="cortex-panel cortex-status-strip">
      {children}
      {actions !== undefined && <><ToolbarSpacer />{actions}</>}
    </div>
  )
}
