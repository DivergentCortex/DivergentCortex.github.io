import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import './AttentionStrip.css'

const SEVERITY_LABEL = { critical: 'Critical', warning: 'Warning' } as const

export type AttentionSeverity = keyof typeof SEVERITY_LABEL

export function AttentionStrip({ children, actions, severity = 'critical' }: { children: ReactNode; actions: ReactNode; severity?: AttentionSeverity }) {
  return <aside className="cortex-attention" role="alert" data-severity={severity}>
    <span className="cortex-attention__severity"><AlertTriangle aria-hidden="true" />{SEVERITY_LABEL[severity]}</span>
    <div className="cortex-attention__message">{children}</div>
    <div className="cortex-attention__actions">{actions}</div>
  </aside>
}
