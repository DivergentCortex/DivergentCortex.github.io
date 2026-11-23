import type { ComponentProps } from 'react'
import './TextAction.css'

export interface TextActionProps extends Omit<ComponentProps<'button'>, 'disabled' | 'type'> {
  tone?: 'quiet' | 'bright' | 'violet' | 'attention' | 'critical'
  /** No padding: a link-sized action for a row of actions under a message. */
  inline?: boolean
  /** Rests on its tone's ground instead of showing it only on hover. */
  ground?: boolean
  /** Unavailable. The button stays focusable so its tooltip can still say why. */
  disabled?: boolean
}

/** A small mono text button for secondary actions inside a panel. The stone Button stays the one primary action. */
export function TextAction({ tone = 'quiet', inline = false, ground = false, disabled = false, onClick, className = '', ...props }: TextActionProps) {
  return <button {...props} type="button" className={`cortex-text-action ${className}`} data-tone={tone}
    data-inline={inline || undefined} data-ground={ground || undefined}
    aria-disabled={disabled || undefined} onClick={disabled ? undefined : onClick} />
}
