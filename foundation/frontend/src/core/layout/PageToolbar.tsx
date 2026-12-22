import type { ComponentProps, ReactNode } from 'react'
import './PageToolbar.css'

/** The page's control bar: a raised strip that stays at the top of the page while it scrolls. */
export function PageToolbar({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={className ? `cortex-page-toolbar ${className}` : 'cortex-page-toolbar'} />
}

/** One labelled control in the page toolbar. `grow` lets a free-text field take the spare width of its row. */
export function ToolbarField({ label, htmlFor, grow = false, stacked = false, children }: { label: string; htmlFor?: string; grow?: boolean; stacked?: boolean; children: ReactNode }) {
  const Caption = htmlFor ? 'label' : 'span'
  return <div className="cortex-page-toolbar__field" data-grow={grow || undefined} data-stacked={stacked || undefined}><Caption htmlFor={htmlFor}>{label}</Caption>{children}</div>
}

/** Pushes the toolbar pieces after it to the toolbar's end. */
export function ToolbarSpacer() {
  return <span className="cortex-page-toolbar__spacer" aria-hidden="true" />
}
