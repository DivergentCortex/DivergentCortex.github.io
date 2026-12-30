import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { FactWell } from '@/core/components/OverviewModal'
import { FactStrip } from '@/core/layout/FactStrip'
import { ContentState } from '@/core/components/ContentState'
import { stateTone, statusIconKey } from '../format/stateTone'
import { useLinchMootResponse } from '../data/liveApi'

interface Service {
  id: string
  name: string
  status: string | null
  transport: string | null
  memory_mb: number | null
}

export function SystemBoard() {
  const serviceRead = useLinchMootResponse<{ services: readonly Service[] }>('fleet', 'services', undefined, true, 5000)
  const postgres = useLinchMootResponse<{ telemetry: { total_connections: number; max_connections: number; connection_model: string } }>('telemetry', 'postgres')
  const eventBus = useLinchMootResponse<{ telemetry: { notification_queue_saturation_percent: number; listener_connections: number } }>('telemetry', 'event-bus')
  const modules = useLinchMootResponse<{ module_health: { diverged_count: number; total_modules_tracked: number } }>('telemetry', 'modules')
  const database = postgres.data?.telemetry
  const events = eventBus.data?.telemetry
  const integrity = modules.data?.module_health
  const services = serviceRead.data?.services
  return <section aria-label="System" className="cortex-row-list">
    <FactStrip size="roomy">
      <FactWell label="Postgres connections" tone={postgres.error ? 'warning' : 'plain'}
        note={postgres.error ?? database?.connection_model}>
        {database ? `${database.total_connections} of ${database.max_connections}` : postgres.pending ? 'Loading' : 'Unavailable'}
      </FactWell>
      <FactWell label="Event bus queue" tone={eventBus.error ? 'warning' : 'plain'}
        note={eventBus.error ?? (events ? `${events.listener_connections} listeners` : undefined)}>
        {events ? `${events.notification_queue_saturation_percent}% full` : eventBus.pending ? 'Loading' : 'Unavailable'}
      </FactWell>
      <FactWell label="Module integrity" tone={modules.error || integrity?.diverged_count ? 'warning' : 'plain'}
        note={modules.error ?? undefined}>
        {integrity ? `${integrity.diverged_count} of ${integrity.total_modules_tracked} diverged` : modules.pending ? 'Loading' : 'Unavailable'}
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
      detail={serviceRead.error ?? (services ? 'LinchMoot returned no services.' : undefined)} />}
  </section>
}
