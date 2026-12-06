import type { ComponentProps } from 'react'
import { Dialog } from './Dialog'
import './Respond.css'

type MessageDialogProps = Omit<ComponentProps<typeof Dialog>, 'className' | 'layout'> & {
  widePreview?: boolean
}

export function MessageDialog({ widePreview, ...props }: MessageDialogProps) {
  return <Dialog {...props} className={widePreview ? 'cortex-respond cortex-respond--wide-preview' : 'cortex-respond'} />
}
