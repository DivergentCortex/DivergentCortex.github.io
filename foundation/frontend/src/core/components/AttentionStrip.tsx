import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import './AttentionStrip.css'

export function AttentionStrip({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return <aside className="cortex-attention" role="alert">
    <span className="cortex-attention__severity"><AlertTriangle aria-hidden="true" />Critical</span>
    <div className="cortex-attention__message">{children}</div>
    <div className="cortex-attention__actions">{actions}</div>
  </aside>
}
