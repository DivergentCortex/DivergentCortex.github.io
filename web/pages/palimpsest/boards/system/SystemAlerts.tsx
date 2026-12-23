import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { PageSection } from '@/core/layout/Page'
import strings from '../../config/page-text.json'
import { formatLocalTimestamp, NOT_REPORTED } from '../../format/format'
import type { AlertMark } from '../../data/useServiceActions'
import type { CaptureEnvelope, ClaudeAlertRow, TokenCheckAlertRow } from '../../data/types'
import {
  claudeAlertKey,
  claudeAlertTitle,
  statusIconForTone,
  tokenAlertKey,
  tokenAlertTitle,
  toneForSeverity,
} from './systemFace'

export type AlertTab = 'open' | 'resolved'

interface SystemAlertsProps {
  claudeAlerts: CaptureEnvelope<ClaudeAlertRow> | undefined
  tokenAlerts: CaptureEnvelope<TokenCheckAlertRow> | undefined
  pending: boolean
  tab: AlertTab
  onTab: (tab: AlertTab) => void
  marks: Readonly<Record<string, AlertMark>>
  onOpen: (key: string) => void
  onInfo: () => void
}

/** Every served alert in the chosen tab as one compact key that opens its record. */
export function SystemAlerts({ claudeAlerts, tokenAlerts, pending, tab, onTab, marks, onOpen, onInfo }: SystemAlertsProps) {
  const inTab = (key: string) => tab === 'open' ? marks[key] !== 'resolved' : marks[key] === 'resolved'
  const claudeRows = (claudeAlerts?.rows ?? []).filter(row => inTab(claudeAlertKey(row)))
  const tokenRows = (tokenAlerts?.rows ?? []).filter(row => inTab(tokenAlertKey(row)))
  const served = !pending && claudeAlerts && tokenAlerts
  return (
    <PageSection
      title={strings.showcase.sections.alerts}
      onInfo={onInfo}
      meta={
        <div role="radiogroup" aria-label="Alert status" data-segmented="true" className="cortex-radio-group">
          {(['open', 'resolved'] as const).map(choice => (
            <label key={choice} className="cortex-choice">
              <button
                type="button"
                role="radio"
                className="cortex-radio"
                data-state={tab === choice ? 'checked' : 'unchecked'}
                aria-checked={tab === choice}
                onClick={() => onTab(choice)}
              >
                <span className="cortex-radio__indicator" />
              </button>
              <span>{choice}</span>
            </label>
          ))}
        </div>
      }
    >
      {pending && <ContentState status="loading" />}
      {!pending && (!claudeAlerts || !tokenAlerts) && <ContentState status="unavailable" />}
      {served && claudeRows.length === 0 && tokenRows.length === 0 && (
        <ContentState status="empty" detail="Nothing here." />
      )}
      <div className="cortex-row__facts">
        {claudeRows.map(row => {
          const key = claudeAlertKey(row)
          const tone = toneForSeverity(row.severity)
          return (
            <RecessedWell key={key} tone={tone} statusIcon={statusIconForTone(tone)} onClick={() => onOpen(key)}>
              <span>{claudeAlertTitle(row)} · {row.observed_at ? formatLocalTimestamp(row.observed_at) : NOT_REPORTED}</span>
              {marks[key] === 'ack' && <span>acknowledged</span>}
            </RecessedWell>
          )
        })}
        {tokenRows.map(row => {
          const key = tokenAlertKey(row)
          return (
            <RecessedWell key={key} tone="warning" statusIcon="attention" onClick={() => onOpen(key)}>
              <span>{tokenAlertTitle(row)} · {row.observed_on ?? NOT_REPORTED}</span>
              {marks[key] === 'ack' && <span>acknowledged</span>}
            </RecessedWell>
          )
        })}
      </div>
    </PageSection>
  )
}
