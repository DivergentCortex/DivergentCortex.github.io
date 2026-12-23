import { ContentState } from '@/core/components/ContentState'
import { Pressable } from '@/core/components/Pressable'
import { ProviderName } from '@/core/components/ProviderName'
import { RecessedWell } from '@/core/components/RecessedWell'
import { PageSection } from '@/core/layout/Page'
import strings from '../../config/page-text.json'
import { formatAge, formatCount, formatLabel } from '../../format/format'
import type { AdapterStatusRow, CaptureEnvelope, CollectorStatusRow, ComponentHealthRow, HealthCapture } from '../../data/types'
import { collectorKey, statusIconForTone, toneForState } from './systemFace'

interface GroupProps<Row> {
  envelope: CaptureEnvelope<Row> | undefined
  pending: boolean
  onOpen: (key: string) => void
  onInfo: () => void
}

/** Loading, or the read failed: shown in place of a group's items. */
function ReadState({ envelope, pending }: { envelope: object | undefined; pending: boolean }) {
  if (pending) return <ContentState status="loading" />
  if (!envelope) return <ContentState status="unavailable" />
  return null
}

/** Collectors as tiles: the age of the last reading, or the state when one has stopped. */
export function CollectorGroup({ envelope, pending, onOpen, onInfo }: GroupProps<CollectorStatusRow>) {
  return (
    <PageSection title={strings.showcase.sections.collectors} onInfo={onInfo}>
      <ReadState envelope={envelope} pending={pending} />
      <div className="cortex-health-grid">
        {(envelope?.rows ?? []).map(row => {
          const tone = toneForState(row.collector_state)
          const attention = tone === 'warning' || tone === 'critical'
          const age = formatAge(row.since_capture_seconds)
          const key = collectorKey(row)
          return (
            <Pressable key={key} className="cortex-health" data-tone={attention ? tone : 'quiet'} onClick={() => onOpen(key)}>
              <span className="cortex-health__top">
                <span className="cortex-health__light" aria-hidden="true" />
                <span className="cortex-health__label">
                  <ProviderName provider={row.collector}>{formatLabel(row.collector)}</ProviderName>
                </span>
              </span>
              <span className="cortex-health__value">{attention ? formatLabel(row.collector_state) : age}</span>
              <span className="cortex-health__note">
                {attention
                  ? `${formatLabel(row.kind)} · last reading ${age} · ${formatCount(row.consecutive_no_readings)} empty runs`
                  : `${formatLabel(row.kind)} · ${formatLabel(row.collector_state)} · ${formatLabel(row.freshness)}`}
              </span>
            </Pressable>
          )
        })}
      </div>
    </PageSection>
  )
}

/** Adapters as compact keys: provider, name and age of the last success. */
export function SourceGroup({ envelope, pending, onOpen, onInfo }: GroupProps<AdapterStatusRow>) {
  return (
    <PageSection title={strings.showcase.sections.adapters} onInfo={onInfo}>
      <ReadState envelope={envelope} pending={pending} />
      <div className="cortex-row__facts">
        {(envelope?.rows ?? []).map(row => {
          const tone = toneForState(row.adapter_state)
          return (
            <RecessedWell key={row.source} tone={tone} statusIcon={statusIconForTone(tone)} onClick={() => onOpen(row.source)}>
              <ProviderName provider={row.source}>{formatLabel(row.source)}</ProviderName>
              {tone !== 'quiet' && <span>{formatLabel(row.adapter_state)}</span>}
              <span>{formatAge(row.since_success_seconds)}</span>
            </RecessedWell>
          )
        })}
      </div>
    </PageSection>
  )
}

interface CoreGroupProps {
  engine: HealthCapture | undefined
  api: ComponentHealthRow | undefined
  pending: boolean
  onOpen: (name: 'engine' | 'api') => void
  onInfo: () => void
}

/** The two services that are neither sources nor collectors. */
export function CoreGroup({ engine, api, pending, onOpen, onInfo }: CoreGroupProps) {
  const services = [
    { name: 'engine' as const, state: engine?.engine_state },
    { name: 'api' as const, state: api?.state },
  ]
  return (
    <PageSection title={strings.showcase.sections.core} onInfo={onInfo}>
      {pending && <ContentState status="loading" />}
      <div className="cortex-row__facts">
        {services.map(service => {
          const tone = toneForState(service.state)
          return (
            <RecessedWell key={service.name} tone={tone} statusIcon={statusIconForTone(tone)} onClick={() => onOpen(service.name)}>
              <span>{service.name}</span>
              <span>{formatLabel(service.state)}</span>
            </RecessedWell>
          )
        })}
      </div>
    </PageSection>
  )
}
