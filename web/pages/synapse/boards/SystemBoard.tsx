import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { FactWell } from '@/core/components/OverviewModal'
import { FactStrip } from '@/core/layout/FactStrip'
import { ContentState } from '@/core/components/ContentState'
import { stateTone, statusIconKey } from '../format/stateTone'
import { useSynapseResponse } from '../data/liveApi'

interface Service {
  id: string
  name: string
  status: string | null
  transport: string | null
  memory_mb: number | null
}

export function SystemBoard() {
  const serviceRead = useSynapseResponse<{ services: readonly Service[] }>('fleet', 'services', undefined, true, 5000)
  const postgres = useSynapseResponse<{ telemetry: { total_connections: number | null; max_connections: number | null; connection_model: string | null } }>('telemetry', 'postgres')
  const eventBus = useSynapseResponse<{ telemetry: { notification_queue_saturation_percent: number | null; listener_connections: number | null } }>('telemetry', 'event-bus')
  const modules = useSynapseResponse<{ module_health: { diverged_count: number | null; total_modules_tracked: number | null } }>('telemetry', 'modules')
  const database = postgres.data?.telemetry
  const events = eventBus.data?.telemetry
  const integrity = modules.data?.module_health
  const services = serviceRead.data?.services
  return <section aria-label="System" className="cortex-row-list">
    <FactStrip size="roomy">
      <FactWell label="Postgres connections" tone={postgres.error ? 'warning' : 'plain'}
        note={postgres.error ?? database?.connection_model ?? undefined}>
        {database?.total_connections != null && database.max_connections != null ? `${database.total_connections} of ${database.max_connections}` : postgres.pending ? 'Loading' : 'Not reported'}
      </FactWell>
      <FactWell label="Event bus queue" tone={eventBus.error ? 'warning' : 'plain'}
        note={eventBus.error ?? (events?.listener_connections != null ? `${events.listener_connections} listeners` : undefined)}>
        {events?.notification_queue_saturation_percent != null ? `${events.notification_queue_saturation_percent}% full` : eventBus.pending ? 'Loading' : 'Not reported'}
      </FactWell>
      <FactWell label="Module integrity" tone={modules.error || integrity?.diverged_count ? 'warning' : 'plain'}
        note={modules.error ?? undefined}>
        {integrity?.diverged_count != null && integrity.total_modules_tracked != null ? `${integrity.diverged_count} of ${integrity.total_modules_tracked} diverged` : modules.pending ? 'Loading' : 'Not reported'}
      </FactWell>
    </FactStrip>
    <SectionHeader title="Services" meta={services && <RecessedWell tone="frost">{services.length} reported</RecessedWell>} />
    {services?.map(service => <article className="cortex-row cortex-data-board-row" data-plain="" key={service.id}>
      <div className="cortex-row__main">
        <div className="cortex-row__head cortex-popout__row-head"><div className="cortex-row__chips">
          <IdentityLabel primary><span>{service.name}</span></IdentityLabel>
          <RecessedWell tone={stateTone(service.status)} statusIcon={statusIconKey(service.status)}>{service.status ?? 'Not reported'}</RecessedWell>
        </div></div>
        <div className="cortex-popout__row-tags">
          {service.transport && <RecessedWell tone="frost">{service.transport}</RecessedWell>}
          {service.memory_mb != null && <RecessedWell tone="quiet">{service.memory_mb} MB</RecessedWell>}
        </div>
      </div>
    </article>)}
    {!services?.length && <ContentState status={serviceRead.pending ? 'loading' : services ? 'empty' : 'unavailable'}
      detail={serviceRead.error ?? (services ? 'Synapse returned no services.' : undefined)} />}
  </section>
}
