interface Service {
  id: string
  name: string
  status: string | null
  transport: string | null
  memory_mb: number | null
}

export function SystemBoard({ services }: { services: Service[] }) {
  return <section aria-label="Services" className="cortex-row-list">
    <h2>Services</h2>
    <div className="cortex-row-bar" role="toolbar" aria-label="Service actions">
      <span className="cortex-row-bar__line">Service controls are unavailable in this local view.</span>
    </div>
    {services.map(service => <article className="cortex-row cortex-data-board-row" key={service.id}>
      <div className="cortex-row__main">
        <div className="cortex-row__head"><div className="cortex-row__chips">
          <span className="cortex-tag" data-tone={service.status === 'running' ? 'ok' : 'warning'}>● {service.status ?? 'Not reported'}</span>
          <span className="cortex-row__title">{service.name}</span>
        </div></div>
        <div className="cortex-row__chips">
          {service.transport && <span className="cortex-tag" data-tone="frost">{service.transport}</span>}
          {service.memory_mb != null && <span className="cortex-tag" data-tone="quiet">{service.memory_mb} MB</span>}
        </div>
      </div>
    </article>)}
    {services.length === 0 && <p className="cortex-overview__empty">No services available.</p>}
  </section>
}
