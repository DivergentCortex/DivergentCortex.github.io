import type { ComponentProps } from 'react'
import './Pressable.css'

/** A card, row or chip that is itself the control. The caller's class keeps its look; this owns the button semantics. */
export function Pressable({ className, treatment, ...props }: Omit<ComponentProps<'button'>, 'type'> & { treatment?: 'card-heading' }) {
  return <button {...props} type="button" data-treatment={treatment} className={['cortex-pressable', className].filter(Boolean).join(' ')} />
}
