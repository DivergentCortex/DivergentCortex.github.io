import { useRef, type ReactNode, type RefObject } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { X } from 'lucide-react'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import { useModalHistory, type ModalView } from '../runtime/modalHistory'
import './Dialog.css'

/** The dialog close control: a quiet icon key with its name in a tooltip, as on the Panels cards. */
export function DialogCloseButton({ label = 'Close', onClick }: { label?: string; onClick?: () => void }) {
  return <Tooltip text={label}><Button compact iconOnly variant="quiet" aria-label={label} onClick={onClick}><X aria-hidden="true" /></Button></Tooltip>
}

interface DialogHeadingProps {
  title: string
  /** A small label above the title, such as the step. */
  eyebrow?: ReactNode
  /** A notice beside the title that covers the whole dialog, such as one example-data well. */
  notice?: ReactNode
  onClose: () => void
  closeLabel?: string
}

/** The heading of a custom-layout dialog: eyebrow, title, one dialog-wide notice, and the close key. */
export function DialogHeading({ title, eyebrow, notice, onClose, closeLabel }: DialogHeadingProps) {
  return (
    <header className="cortex-dialog-heading">
      <div className="cortex-dialog-heading__title">
        {eyebrow !== undefined && <span className="cortex-field-label">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {notice !== undefined && <div className="cortex-dialog-heading__notice">{notice}</div>}
      <DialogCloseButton label={closeLabel} onClick={onClose} />
    </header>
  )
}

/** Stacked blocks of a long reading inside a standard dialog, which scrolls as one. */
export function DialogBody({ children }: { children: ReactNode }) {
  return <div className="cortex-dialog-body">{children}</div>
}

export interface DialogProps {
  layout?: 'standard' | 'custom'
  onEscapeDismiss?: () => void
  wrapFromPanel?: boolean
  dismissOnBackdrop?: boolean
  dismissOnEscape?: boolean
  overlayClassName?: string
  contentInOverlay?: boolean
  open: boolean
  onClose: () => void
  title: string
  titleAccessory?: ReactNode
  description?: string
  returnFocus?: RefObject<HTMLElement | null>
  /** Standard layout: open with the panel focused, so one Escape closes, and give focus back to the opener on close. */
  focusPanel?: boolean
  className?: string
  closeLabel?: string
  /** Number of logical modal levels, for drilldowns shown in the same dialog. */
  historyDepth?: number
  /** Browser Back from a drilled level, which steps up one level; Close, Escape and the backdrop still call onClose. */
  onHistoryBack?: () => void
  historyView?: ModalView
  /** Mounts standard dialogs into a portal. Passing false keeps the dialog inline for server prerendering. */
  portal?: boolean
  children: ReactNode
}

export function Dialog({ layout = 'standard', dismissOnBackdrop = true, dismissOnEscape = true, onEscapeDismiss, wrapFromPanel = false, overlayClassName, contentInOverlay = false, open, onClose, title, titleAccessory, description, returnFocus, focusPanel = false, className, closeLabel = 'Close', historyDepth = 1, onHistoryBack, historyView, portal = true, children }: DialogProps) {
  const opener = useRef<HTMLElement | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  useModalHistory(open ? historyDepth : 0, onHistoryBack ?? onClose, historyView)
  if (layout === 'custom') {
    const content = (
      <Primitive.Content ref={panel} className={['cortex-dialog', className].filter(Boolean).join(' ')}
        aria-label={title} aria-labelledby={undefined} aria-describedby={undefined} tabIndex={-1}
        onOpenAutoFocus={event => {
          event.preventDefault()
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          panel.current?.focus({ preventScroll: true })
        }}
        onCloseAutoFocus={event => {
          event.preventDefault()
          const target = returnFocus?.current ?? opener.current
          if (target?.isConnected) target.focus({ preventScroll: true })
        }}
        onKeyDownCapture={event => {
          if (!wrapFromPanel || event.key !== 'Tab' || !event.shiftKey || event.target !== event.currentTarget) return
          const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, select, textarea, input, a[href], [tabindex]'))
            .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0)
          const last = stops[stops.length - 1]
          if (last) { event.preventDefault(); last.focus() }
        }}
        onPointerDownOutside={event => event.preventDefault()}
        onInteractOutside={event => {
          const target = event.detail.originalEvent.target
          if (target instanceof HTMLElement && target.closest('[data-tour-layer]')) event.preventDefault()
        }}
        onFocusOutside={event => {
          const target = event.detail.originalEvent.target
          if (target instanceof HTMLElement && target.closest('[data-tour-layer]')) event.preventDefault()
        }}
        onEscapeKeyDown={event => { event.preventDefault(); if (dismissOnEscape) (onEscapeDismiss ?? onClose)() }}>
        <Primitive.Title hidden>{title}</Primitive.Title>
        {children}
      </Primitive.Content>
    )
    return <Primitive.Root open={open}>
      <Primitive.Overlay className={['cortex-dialog-overlay', overlayClassName].filter(Boolean).join(' ')}
        onClick={event => { if (dismissOnBackdrop && event.target === event.currentTarget) onClose() }}>
        {contentInOverlay && content}
      </Primitive.Overlay>
      {!contentInOverlay && content}
    </Primitive.Root>
  }
  const standardBody = (
    <>
      <Primitive.Overlay className="cortex-dialog-overlay" onClick={event => {
        if (dismissOnBackdrop && event.target === event.currentTarget) onClose()
      }} />
      <Primitive.Content ref={panel} className={className ? `cortex-dialog ${className}` : 'cortex-dialog'} {...(description ? {} : { 'aria-describedby': undefined })}
        onOpenAutoFocus={event => {
          if (!focusPanel) return
          event.preventDefault()
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          panel.current?.focus({ preventScroll: true })
        }}
        onPointerDownOutside={event => {
          const target = event.detail.originalEvent.target
          if (target instanceof HTMLElement &&
            (target.classList.contains('cortex-dialog-overlay') || target.closest('[data-tour-layer]'))) event.preventDefault()
        }}
        onInteractOutside={event => {
          const target = event.detail.originalEvent.target
          if (target instanceof HTMLElement && target.closest('[data-tour-layer]')) event.preventDefault()
        }}
        onFocusOutside={event => {
          const target = event.detail.originalEvent.target
          if (target instanceof HTMLElement && target.closest('[data-tour-layer]')) event.preventDefault()
        }}
        onEscapeKeyDown={event => {
          if (dismissOnEscape && !onEscapeDismiss) return
          event.preventDefault()
          if (dismissOnEscape) onEscapeDismiss?.()
        }}
        onCloseAutoFocus={event => {
          const target = returnFocus?.current ?? (focusPanel ? opener.current : null)
          if (target?.isConnected) {
            event.preventDefault()
            target.focus()
          }
        }}>
        <header className="cortex-dialog-heading">
          {titleAccessory ? <div className="cortex-dialog-title-group"><Primitive.Title>{title}</Primitive.Title>{titleAccessory}</div> : <Primitive.Title>{title}</Primitive.Title>}
          <Tooltip text={closeLabel}><Primitive.Close asChild><Button compact iconOnly variant="quiet" aria-label={closeLabel}><X aria-hidden="true" /></Button></Primitive.Close></Tooltip>
        </header>
        {description && <Primitive.Description>{description}</Primitive.Description>}
        {children}
      </Primitive.Content>
    </>
  )
  return (
    <Primitive.Root open={open} onOpenChange={value => { if (!value) onClose() }}>
      {portal ? <Primitive.Portal>{standardBody}</Primitive.Portal> : standardBody}
    </Primitive.Root>
  )
}
