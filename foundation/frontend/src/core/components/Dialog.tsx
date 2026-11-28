import { useRef, type ReactNode, type RefObject } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { Button } from './Button'
import './Dialog.css'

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
  className?: string
  closeLabel?: string
  children: ReactNode
}

export function Dialog({ layout = 'standard', dismissOnBackdrop = true, dismissOnEscape = true, onEscapeDismiss, wrapFromPanel = false, overlayClassName, contentInOverlay = false, open, onClose, title, titleAccessory, description, returnFocus, className, closeLabel = 'Close', children }: DialogProps) {
  const opener = useRef<HTMLElement | null>(null)
  const panel = useRef<HTMLDivElement>(null)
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
  return (
    <Primitive.Root open={open} onOpenChange={value => { if (!value) onClose() }}>
      <Primitive.Portal>
        <Primitive.Overlay className="cortex-dialog-overlay" onClick={event => {
          if (event.target === event.currentTarget) onClose()
        }} />
        <Primitive.Content className={className ? `cortex-dialog ${className}` : 'cortex-dialog'} {...(description ? {} : { 'aria-describedby': undefined })}
          onPointerDownOutside={event => {
            if (event.detail.originalEvent.target instanceof HTMLElement &&
              event.detail.originalEvent.target.classList.contains('cortex-dialog-overlay')) event.preventDefault()
          }}
          onCloseAutoFocus={event => {
            if (returnFocus?.current?.isConnected) {
              event.preventDefault()
              returnFocus.current.focus()
            }
          }}>
          <header className="cortex-dialog-heading">
            {titleAccessory ? <div className="cortex-dialog-title-group"><Primitive.Title>{title}</Primitive.Title>{titleAccessory}</div> : <Primitive.Title>{title}</Primitive.Title>}
            <Primitive.Close asChild><Button variant="quiet" compact aria-label="Close">{closeLabel}</Button></Primitive.Close>
          </header>
          {description && <Primitive.Description>{description}</Primitive.Description>}
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
