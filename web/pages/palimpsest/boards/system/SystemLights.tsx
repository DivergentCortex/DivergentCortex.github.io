import { HelpButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { servedValueState } from '@/core/components/StateValue'
import { formatAge, formatCount, formatLabel, NOT_REPORTED } from '../../format/format'
import type { CaptureEnvelope, ClaudeAlertRow, HealthCapture, TokenCheckAlertRow } from '../../data/types'

/** Health light tone for a served value state. */
function lightTone(state: string | null | undefined): 'ok' | 'warning' | 'critical' | 'quiet' {
  if (state === 'good' || state === 'ready') return 'ok'
  if (state === 'warning') return 'warning'
  if (state === 'critical') return 'critical'
  return 'quiet'
}

interface SystemLightsProps {
  state: HealthCapture | undefined
  pending: boolean
  claudeAlerts: CaptureEnvelope<ClaudeAlertRow> | undefined
  tokenAlerts: CaptureEnvelope<TokenCheckAlertRow> | undefined
  alertsPending: boolean
  onOpenSource: (sourceId: string) => void
}

/** The four system signals: engine, open alerts, database and sources. */
export function SystemLights({ state, pending, claudeAlerts, tokenAlerts, alertsPending, onOpenSource }: SystemLightsProps) {
  if (pending) return <ContentState status="loading" />
  const lights = [
    {
      id: 'sys_services',
      label: 'engine',
      valueState: state?.engine_value_state,
      value: formatLabel(state?.engine_state),
      note: `mode ${state?.engine_mode ?? NOT_REPORTED} · heartbeat ${formatAge(state?.engine_heartbeat_age_seconds)}`,
    },
    {
      id: 'sys_open_alerts',
      label: 'open alerts',
      valueState: state?.open_alerts_value_state,
      value: !claudeAlerts && alertsPending ? 'loading' : `${formatCount(claudeAlerts?.available)} claude`,
      note: `${formatCount(tokenAlerts?.available)} token count`,
    },
    {
      id: 'sys_database',
      label: 'database',
      valueState: state?.database_value_state,
      value: state?.database ?? NOT_REPORTED,
      note: `${formatCount(state?.migrations_applied)} schema updates · latest ${state?.latest_migration ?? NOT_REPORTED} · ${formatCount(state?.open_generations)} tracked files`,
    },
    {
      id: 'sys_adapters',
      label: 'sources',
      valueState: state?.adapters_value_state,
      value: `${formatCount(state?.adapters_failing)} failing`,
      note: `processing ${formatCount(state?.adapters_processing)} · unavailable ${formatCount(state?.adapters_unavailable)}`,
    },
  ]
  return (
    <div className="cortex-health-grid">
      {lights.map(light => (
        <div key={light.id} className="cortex-health" data-tone={lightTone(light.valueState)} data-value-state={servedValueState(light.valueState)}>
          <div className="cortex-health__top">
            <span className="cortex-health__light" aria-hidden="true" />
            <span className="cortex-health__label">{light.label}</span>
            <HelpButton subject={light.label} onClick={() => onOpenSource(light.id)} />
          </div>
          <span className="cortex-health__value">{light.value}</span>
          <span className="cortex-health__note">{light.note}</span>
        </div>
      ))}
    </div>
  )
}
