import type { ReactNode } from 'react'
import { ToolbarSpacer } from './PageToolbar'
import './WorkspaceFrame.css'

/**
 * The full-height column a site workspace draws inside the shell: the threshold glow behind it and the body type on it.
 * `fit` holds a dashboard to the shell's height on a desktop viewport, so its tables and ledgers scroll inside their own regions.
 * `viewportFit`, `shellFill` and `inset` are Visage's opt-ins: hold one desktop viewport, fill the workspace below the shell header, and add a gutter.
 */
export function WorkspaceFrame({ children, fit, viewportFit = false, shellFill = false, inset = false }: {
  children: ReactNode
  fit?: boolean
  viewportFit?: boolean
  shellFill?: boolean
  inset?: boolean
}) {
  return <div className="cortex-workspace-frame" data-fit={fit || undefined} data-viewport-fit={viewportFit || undefined}
    data-shell-fill={shellFill || undefined} data-inset={inset || undefined}>{children}</div>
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
