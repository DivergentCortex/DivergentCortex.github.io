import type { ComponentProps } from 'react'
import './Pressable.css'

/** A card, row or chip that is itself the control. The caller's class keeps its look; this owns the button semantics. */
export function Pressable({ className, ...props }: Omit<ComponentProps<'button'>, 'type'>) {
  return <button {...props} type="button" className={['cortex-pressable', className].filter(Boolean).join(' ')} />
}
