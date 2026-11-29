import type { ComponentProps, ReactNode } from 'react'
import './PageToolbar.css'

/** The page's control bar: a raised strip that stays at the top of the page while it scrolls. */
export function PageToolbar({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={className ? `cortex-page-toolbar ${className}` : 'cortex-page-toolbar'} />
}

/** One labelled control in the page toolbar. */
export function ToolbarField({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  const Caption = htmlFor ? 'label' : 'span'
  return <div className="cortex-page-toolbar__field"><Caption htmlFor={htmlFor}>{label}</Caption>{children}</div>
}

/** Pushes the toolbar pieces after it to the toolbar's end. */
export function ToolbarSpacer() {
  return <span className="cortex-page-toolbar__spacer" aria-hidden="true" />
}
