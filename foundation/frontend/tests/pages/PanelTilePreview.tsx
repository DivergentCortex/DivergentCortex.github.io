import { useId, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../src/core/components/Button'
import { ContentState } from '../../src/core/components/ContentState'
import { Dialog } from '../../src/core/components/Dialog'
import { InfoButton } from '../../src/core/components/InfoButton'
import { Meter } from '../../src/core/components/Meter'
import { RecessedWell, type ValueState } from '../../src/core/components/RecessedWell'
import { SelectBox } from '../../src/core/components/SelectBox'
import { ProviderIcon } from '../../src/core/components/icons/VisageIcons'
import { adapters, fleet, kpis, quotas } from './panelTileCaptures'
import './PanelTilePreview.css'

const scope = 'panel-tile-preview'

function StatusDot({ label, state }: { label: string; state: ValueState }) {
  return <span className={scope + '__status'} data-preview-state={state}>
    <span className={scope + '__dot'} aria-hidden="true" />
    <RecessedWell>{label}</RecessedWell>
  </span>
}

function Identity({ provider, name }: { provider: string; name: string }) {
  return <span className={scope + '__identity'} data-provider={provider}>
    <ProviderIcon provider={provider} />
    <span>{name}</span>
  </span>
}

function PreviewPanel({ title, identity, help, children, detail, loading }: {
  title: string; identity?: ReactNode; help: string; children: ReactNode; detail?: ReactNode; loading?: boolean
}) {
  const id = useId()
  const trigger = useRef<HTMLElement>(null)
  const [view, setView] = useState<'help' | 'detail' | null>(null)

  function open(next: 'help' | 'detail') {
    if (document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
    setView(next)
  }

  return <section className={scope + '__panel'} aria-labelledby={id}>
    <header className={scope + '__head'}>
      <div>{identity}<h2 id={id}>{title}</h2></div>
      <div className={scope + '__actions'}>
        <InfoButton label={`About ${title}`} onClick={() => open('help')} />
        <Button variant="quiet" compact aria-label={`Open ${title}`} onClick={() => open('detail')}>open</Button>
      </div>
    </header>
    {children}
    <Dialog open={view !== null} onClose={() => setView(null)} returnFocus={trigger}
      title={view === 'help' ? `About ${title}` : title}>
      <div className={scope}>
        {view === 'help' ? <>
          <RecessedWell>{help}</RecessedWell>
          {loading && <div className={scope + '__loading'}>
            <RecessedWell>Loading treatment</RecessedWell>
            <ContentState status="loading" />
          </div>}
        </> : detail ?? children}
      </div>
    </Dialog>
  </section>
}

function Tile({ children, size }: { children: ReactNode; size?: 'compact' | 'mini' }) {
  return <div className={scope + '__tile'} data-size={size}>{children}</div>
}

function Value({ children, state }: { children: string; state?: ValueState }) {
  return <p className={scope + '__value'} data-preview-state={state}>{children}</p>
}

function UsageTiles() {
  return <div className={scope + '__tiles'} data-layout="kpi">
    {kpis.map(({ label, value, evidence, icon }) => <Tile key={label}>
      <h3>{label}</h3>
      <Value>{value}</Value>
      <RecessedWell utilityIcon={icon}>{evidence}</RecessedWell>
    </Tile>)}
  </div>
}

function AdapterTiles() {
  return <div className={scope + '__tiles'} data-layout="adapters">
    {adapters.map(([name, percent, value, files, kind, activity = 'idle', alert]) => <Tile key={name} size="compact">
      <div className={scope + '__status'} data-preview-state="good">
        <span className={scope + '__dot'} aria-hidden="true" /><h3>{name}</h3>
      </div>
      <Value state="good">{value}</Value>
      <Meter percent={percent} label={`${name} file coverage`} />
      <RecessedWell utilityIcon="evidence">{files}</RecessedWell>
      <div className={scope + '__chips'}>
        <RecessedWell>{kind}</RecessedWell>
        <RecessedWell>{activity}</RecessedWell>
        <RecessedWell>current</RecessedWell>
      </div>
      {alert && <div className={scope + '__status'} data-preview-state="warning">
        <span className={scope + '__dot'} aria-hidden="true" />
        <RecessedWell>last error {alert}</RecessedWell>
      </div>}
    </Tile>)}
  </div>
}

function QuotaTile({ quota }: { quota: typeof quotas[number] }) {
  return <Tile size="compact">
    <StatusDot label={quota.access} state={quota.status} />
    <Value state={quota.status}>{quota.value}</Value>
    <Meter percent={quota.percent} label={quota.title} />
    <RecessedWell utilityIcon="history">{quota.reset}</RecessedWell>
    <RecessedWell>{quota.source}</RecessedWell>
  </Tile>
}

function FleetTile({ select }: { select?: ReactNode }) {
  return <Tile size="mini">
    <div className={scope + '__chips'}>{select}<StatusDot label={fleet.activity} state="good" /></div>
    <dl className={scope + '__stats'}>
      <div><dt>Role</dt><dd><RecessedWell>{fleet.role}</RecessedWell></dd></div>
      <div><dt>Last seen</dt><dd><RecessedWell utilityIcon="history">{fleet.lastSeen}</RecessedWell></dd></div>
      <div><dt>Task</dt><dd><RecessedWell valueState="missing" /></dd></div>
      <div><dt>Assigned tokens</dt><dd><RecessedWell valueState="missing" /></dd></div>
    </dl>
  </Tile>
}

export function PanelTilePreview() {
  const [selected, setSelected] = useState(false)
  return <section className={scope} id="panel-tile-preview" aria-labelledby="panel-tile-title">
    <header className={scope + '__intro'}>
      <h1 id="panel-tile-title">Panel and Tile</h1>
      <p>One raised frame, with tiles separated by hairlines and evidence set into recessed wells.</p>
    </header>
    <PreviewPanel title="Usage totals" help="Cost, token volume, usage events and cache savings share one panel.">
      <UsageTiles />
    </PreviewPanel>
    <div className={scope + '__standalone'}>
      {quotas.map(quota => <PreviewPanel key={quota.name} title={quota.title}
        identity={<Identity provider={quota.name} name={quota.name} />}
        help="The meter shows the captured quota reading. The state and reset evidence are shown separately.">
        <QuotaTile quota={quota} />
      </PreviewPanel>)}
      <PreviewPanel title="Fleet agent" identity={<Identity provider={fleet.provider} name={fleet.name} />}
        help="The provider identifies the agent. Selection does not change its captured status or statistics."
        detail={<FleetTile />}>
        <FleetTile select={<SelectBox state={selected ? 'staged' : 'empty'} onToggle={() => setSelected(value => !value)}
          labels={{ empty: 'Select fleet agent', staged: 'Deselect fleet agent', done: 'Fleet agent selected' }} />} />
      </PreviewPanel>
    </div>
    <PreviewPanel title="Source adapters" help="Tails are read as they grow. Documents are captured by content hash." loading>
      <AdapterTiles />
    </PreviewPanel>
  </section>
}
