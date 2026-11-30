import { RecessedWell } from '@/core/components/RecessedWell'

interface Service {
  id: string
  name: string
  status: string | null
  transport: string | null
  memory_mb: number | null
}

export function SystemBoard({ services }: { services: Service[] }) {
  return <section aria-label="Services" className="cortex-row-list">
    <div className="cortex-popout__section-head"><h2 className="cortex-popout__section-title">Services</h2></div>
    <div className="cortex-row-bar" role="toolbar" aria-label="Service actions">
      <span className="cortex-row-bar__line">Service controls are unavailable in this local view.</span>
    </div>
    {services.map(service => <article className="cortex-row cortex-data-board-row" data-plain="" key={service.id}>
      <div className="cortex-row__main">
        <div className="cortex-row__head cortex-popout__row-head"><div className="cortex-row__chips">
          <RecessedWell>● {service.status ?? 'Not reported'}</RecessedWell>
          <span className="cortex-row__title cortex-popout__row-title">{service.name}</span>
        </div></div>
        <div className="cortex-popout__row-tags">
          {service.transport && <RecessedWell tone="frost">{service.transport}</RecessedWell>}
          {service.memory_mb != null && <RecessedWell tone="quiet">{service.memory_mb} MB</RecessedWell>}
        </div>
      </div>
    </article>)}
    {services.length === 0 && <p className="cortex-overview__empty">No services available.</p>}
  </section>
}
