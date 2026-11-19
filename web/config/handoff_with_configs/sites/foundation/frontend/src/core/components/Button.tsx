import type { ComponentProps } from 'react'
import { Loader } from '../loading/Loader'
import './Button.css'

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary' | 'consequential' | 'destructive' | 'quiet' | 'ghost'
  size?: 'small' | 'medium' | 'large'
  compact?: boolean
  iconOnly?: boolean
  pending?: boolean
  /** Breathing jamb at rest (the kit's hero and Resonance Core). Lit variants only. */
  pulse?: boolean
}

export function Button({ variant = 'primary', size = 'medium', compact = false, iconOnly = false, pending = false, pulse = false, disabled, children, className = '', ...props }: ButtonProps) {
  return (
    <button {...props} type={props.type ?? 'button'} data-slot="button" data-variant={variant}
      data-size={compact ? 'small' : size} data-compact={compact || undefined}
      data-icon-only={iconOnly || undefined} data-pulse={pulse || undefined} className={`cortex-button ${className}`}
      disabled={disabled || pending} aria-busy={pending || undefined}
      aria-label={props['aria-label'] ?? (pending && typeof children === 'string' ? children : undefined)}>
      <span className="cortex-button__face">
        {pending ? <Loader variant="button" label={iconOnly ? '' : typeof children === 'string' ? children : 'Working'} /> : children}
      </span>
    </button>
  )
}
