import type { ReactNode, RefObject } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { Button } from './Button'
import './Dialog.css'

export interface DialogProps {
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

export function Dialog({ open, onClose, title, titleAccessory, description, returnFocus, className, closeLabel = 'Close', children }: DialogProps) {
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
