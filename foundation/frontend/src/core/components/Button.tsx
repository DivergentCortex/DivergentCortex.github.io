import type { ComponentProps, ReactElement } from 'react'
import { Loader } from '../loading/Loader'
import './Button.css'

type ButtonAccent = 'frost' | 'verdant'

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: 'primary' | 'secondary' | 'consequential' | 'destructive' | 'quiet' | 'ghost'
  accent?: ButtonAccent
  size?: 'small' | 'medium' | 'large'
  compact?: boolean
  iconOnly?: boolean
  pending?: boolean
  /** Breathing jamb at rest (the kit's hero and Resonance Core). Lit variants only. */
  pulse?: boolean
}

export interface ButtonLinkProps extends Omit<ComponentProps<'a'>, 'href' | 'size'> {
  href: string
  variant?: ButtonProps['variant']
  accent?: ButtonAccent
  size?: ButtonProps['size']
  compact?: boolean
  iconOnly?: boolean
  pulse?: boolean
}

export function Button(input: ButtonProps): ReactElement
export function Button(input: ButtonLinkProps): ReactElement
export function Button(input: ButtonProps | ButtonLinkProps): ReactElement {
  if ('href' in input) {
    const { variant = 'primary', accent, size = 'medium', compact = false, iconOnly = false, pulse = false, children, className = '', ...props } = input
    return <a {...props} data-slot="button" data-variant={variant} data-accent={accent} data-size={compact ? 'small' : size}
      data-compact={compact || undefined} data-icon-only={iconOnly || undefined} data-pulse={pulse || undefined}
      className={`cortex-button ${className}`}><span className="cortex-button__face">{children}</span></a>
  }
  const { variant = 'primary', accent, size = 'medium', compact = false, iconOnly = false, pending = false, pulse = false, disabled, children, className = '', ...props } = input
  return (
    <button {...props} type={props.type ?? 'button'} data-slot="button" data-variant={variant} data-accent={accent}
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
