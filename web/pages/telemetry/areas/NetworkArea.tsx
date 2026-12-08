import { ArrowDown, ArrowUp, Cable, Container, Laptop, Monitor, Network, Shield, Wifi } from 'lucide-react'
import { useState } from 'react'
import { DataCard } from '@/core/components/DataCard'
import { DataCardStat } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FactStrip } from '@/core/layout/FactStrip'
import { Page, PageSection } from '@/core/layout/Page'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import strings from '../config/page-text.json'
import { NetworkApplications } from '../controls/NetworkApplications'
import { ZeekBandwidth } from '../controls/ZeekBandwidth'
import { TrendChart } from '../controls/TrendChart'
import { fieldLabel } from '../format/labels'
import { rowsOf, text } from '../data/served'
import type { ApiData, OpenHelp, OpenRows, Row, RowsSpec, SeriesRow } from '../data/types'
import { SERVED } from '../data/units'

type PreferredRoutes = { ipv4_interface: string | null; ipv6_interface: string | null }

const throughput = 'history_network_interface'
const drops = 'history_network_interface_drops'
const errors = 'history_network_interface_errors'
const aggregate = 'history_network_aggregate'
const connections = 'history_network_tcp_connections'
const tcpErrors = 'history_network_tcp_errors'
const handshakes = 'history_network_tcp_handshakes'
const trafficScopes = [
  { id: 'external', label: 'External' },
  { id: 'lan', label: 'LAN' },
  { id: 'loopback', label: 'Loopback' },
] as const
type TrafficScope = typeof trafficScopes[number]['id']
const interfaceColumns = [
  { col: 'interface_label' }, { col: 'operational_state' }, SERVED.rx,
  SERVED.tx, SERVED.linkSpeed,
  { col: 'rx_percent', unit: '%' }, { col: 'tx_percent', unit: '%' },
] as const

function identity(id: string) {
  if (id === 'lo') return { label: 'Localhost', Icon: Laptop }
  if (/^wl/.test(id)) return { label: 'Wi-Fi', Icon: Wifi }
  if (/^(en|eth)/.test(id)) return { label: 'Ethernet', Icon: Cable }
  if (/^zt/.test(id)) return { label: 'ZeroTier', Icon: Shield }
  if (/^(tun|tap|wg)/.test(id)) return { label: 'VPN / tunnel', Icon: Shield }
  if (/^docker/.test(id)) return { label: 'Docker', Icon: Container }
  if (/^(br-|veth)/.test(id)) return { label: 'Container network', Icon: Container }
  if (/^lxc/.test(id)) return { label: 'LXC', Icon: Container }
  if (/^virbr/.test(id)) return { label: 'Virtual machines', Icon: Monitor }
  return { label: id, Icon: Network }
}

function seriesFor(apiData: ApiData, route: string, id?: string) {
  const rows = rowsOf<SeriesRow>(apiData, route)
  return id ? rows.filter(row => row.interface_label === id) : rows
}

function interfaceActivity(rows: readonly SeriesRow[]) {
  // Ignore background trickles below 1 kb/s. The selected history window holds
  // a card through short idle periods instead of following the latest bucket.
  if (rows.some(row => row.values.some(value => value != null && Math.abs(value) >= SERVED.activeThroughput))) return 'active'
  return rows.some(row => row.values.some(value => value != null)) ? 'inactive' : 'unmeasured'
}

function RouteReadout({ family, id }: { family: 'IPv4' | 'IPv6'; id?: string | null }) {
  if (!id) return <RecessedWell tone="quiet">{family} route unavailable</RecessedWell>
  const { label, Icon } = identity(id)
  return <RecessedWell tone={family === 'IPv4' ? 'frost' : 'violet'} title={id}>
    <Icon size={16} aria-hidden="true" /> {family} · {label}
  </RecessedWell>
}

function InterfaceCard({ row, apiData, onRows, preferred }: { row: Row; apiData: ApiData; onRows: OpenRows; preferred?: PreferredRoutes }) {
  const id = String(row.interface_label)
  const { label, Icon } = identity(id)
  const state = row.operational_state
  const samples = seriesFor(apiData, throughput, id)
  const details = [
    { title: 'Interface drops', route: drops }, { title: 'Interface errors', route: errors },
  ].filter(item => seriesFor(apiData, item.route, id).length)
  const open = () => onRows({
    title: `${label} · ${id}`, helpId: 'network_interfaces', trend: samples.length ? throughput : undefined,
    trendFilter: { col: 'interface_label', value: id }, additionalTrends: details,
    readingsTable: { title: 'Interface details', route: 'network_interfaces', columns: interfaceColumns,
      filter: { col: 'interface_label', value: id } },
  })
  return <BalancedCardGridItem>
    <DataCard title={label} heading={<span className="cortex-tray" title={id}><Icon size={18} aria-hidden="true" />{label}</span>}
      density="compact" onOpen={open}>
      <FactStrip size="compact">
        {preferred?.ipv4_interface === id && <RecessedWell tone="frost">Preferred IPv4</RecessedWell>}
        {preferred?.ipv6_interface === id && <RecessedWell tone="violet">Preferred IPv6</RecessedWell>}
        <RecessedWell tone={state === 'up' ? 'ok' : state == null || state === 'unknown' ? 'quiet' : 'warning'}
          statusIcon={state === 'up' ? 'completed' : state == null || state === 'unknown' ? 'idle' : 'attention'}>
          {state == null ? 'Link state unavailable' : fieldLabel(String(state))}
        </RecessedWell>
        <RecessedWell tone="frost">↓ {text(row[SERVED.rx.col], SERVED.rx.unit)}</RecessedWell>
        <RecessedWell tone="violet">↑ {text(row[SERVED.tx.col], SERVED.tx.unit)}</RecessedWell>
        {row[SERVED.linkSpeed.col] != null && <RecessedWell>{text(row[SERVED.linkSpeed.col], SERVED.linkSpeed.unit)} link</RecessedWell>}
        {row.rx_percent != null && row.tx_percent != null && <RecessedWell>Utilization ↓ {text(row.rx_percent, '%')} ↑ {text(row.tx_percent, '%')}</RecessedWell>}
        {[{ label: 'Drops', route: drops }, { label: 'Errors', route: errors }].map(item => {
          const readings = seriesFor(apiData, item.route, id)
          const observed = readings.some(series => series.values.some(value => value != null))
          const positive = readings.some(series => series.values.some(value => value != null && value > 0))
          return <RecessedWell key={item.route} tone={positive ? 'warning' : observed ? 'ok' : 'quiet'}>
            {item.label} · {positive ? 'Observed in range' : observed ? 'None in range' : 'Unavailable'}
          </RecessedWell>
        })}
      </FactStrip>
      {samples.some(series => series.values.some(value => value != null))
        ? <TrendChart title={label} envelope={{ rows: samples }} series="metric" unit={SERVED.rx.unit} short />
        : <RecessedWell tone="quiet">Throughput unavailable</RecessedWell>}
    </DataCard>
  </BalancedCardGridItem>
}

export function NetworkArea({ apiData, onHelp, onRows, rangeSeconds }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows; rangeSeconds: number }) {
  const [scope, setScope] = useState<TrafficScope>('external')
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false)
  const showcase = Boolean(import.meta.env.VITE_SHOWCASE)
  const routing = useLiveResponse<PreferredRoutes>('/api/telemetry/routing', 30000, !showcase)
  const preferred = routing.isError ? undefined : routing.data
  const interfaces = rowsOf(apiData, 'network_interfaces')
  const ordinary = interfaces.filter(row => row.interface_label !== 'lo')
  const activity = ordinary.map(row => ({ row, state: interfaceActivity(seriesFor(apiData, throughput, String(row.interface_label))) }))
  const active = activity.filter(item => item.state === 'active').map(item => item.row)
  const other = activity.filter(item => item.state !== 'active').map(item => item.row)
  const measured = activity.filter(item => item.state !== 'unmeasured').length
  const local = interfaces.find(row => row.interface_label === 'lo')
  const traffic = seriesFor(apiData, aggregate)
  const inbound = traffic.find(row => ['received', 'InOctets'].includes(String(row.metric)))
  const outbound = traffic.find(row => ['sent', 'OutOctets'].includes(String(row.metric)))
  const established = seriesFor(apiData, connections)[0]
  const dropsSeen = seriesFor(apiData, drops).flatMap(row => row.values).filter(value => value != null)
  const retransmissions = seriesFor(apiData, tcpErrors).find(row => row.metric === 'RetransSegs')
  const history = (title: string, trend: string, helpId = 'network_tcp'): RowsSpec => ({ title, trend, helpId })
  const health = [tcpErrors, handshakes].flatMap(route => seriesFor(apiData, route).map(row => ({ route, row })))
  const hasLoopbackThroughput = local && interfaceActivity(seriesFor(apiData, throughput, 'lo')) !== 'unmeasured'
  const hasTcpReadings = established?.latest_value != null || health.some(({ row }) => row.latest_value != null)

  return <Page>
    <PageHeader title={strings.areas.network.title} description={strings.areas.network.description} />
    <PageSection title="Traffic" onInfo={() => onHelp('network_interfaces')}>
      <FactStrip size="roomy" aria-label="Network summary">
        <RecessedWell tone="frost"><ArrowDown size={16} aria-hidden="true" /> Received {text(inbound?.latest_value, SERVED.rx.unit)}</RecessedWell>
        <RecessedWell tone="violet"><ArrowUp size={16} aria-hidden="true" /> Sent {text(outbound?.latest_value, SERVED.tx.unit)}</RecessedWell>
        <RecessedWell><Network size={16} aria-hidden="true" /> TCP connections · {text(established?.latest_value)} (latest bucket average)</RecessedWell>
        <RecessedWell tone={active.length ? 'ok' : 'quiet'}>Active interfaces · {measured ? `${active.length}/${measured} measured` : 'Unavailable'}</RecessedWell>
        <RecessedWell tone={dropsSeen.some(value => value > 0) ? 'warning' : 'quiet'}>Interface drops · {dropsSeen.some(value => value > 0) ? 'Observed in range' : dropsSeen.length ? 'None observed in reporting interfaces' : 'Unavailable'}</RecessedWell>
        <RecessedWell tone={Number(retransmissions?.latest_value) > 0 ? 'warning' : 'quiet'}>Retransmissions · {text(retransmissions?.latest_value, 'packets/s')}</RecessedWell>
      </FactStrip>
      {!showcase && <FactStrip aria-label="Preferred routes for public addresses">
        <RouteReadout family="IPv4" id={preferred?.ipv4_interface} />
        <RouteReadout family="IPv6" id={preferred?.ipv6_interface} />
      </FactStrip>}
      <DataCard title="Aggregate throughput" chartSurface="transparent" density="compact"
        onOpen={() => onRows(history('Aggregate throughput', aggregate, 'network_interfaces'))}>
        <TrendChart title="Aggregate throughput" envelope={{ rows: traffic }} series="metric" unit={SERVED.rx.unit} short />
      </DataCard>
    </PageSection>
    <PageSection title="Active interfaces">
      {active.length ? <BalancedCardGrid>{active.map(row =>
        <InterfaceCard key={String(row.interface_label)} row={row} apiData={apiData} onRows={onRows} preferred={preferred} />)}</BalancedCardGrid>
        : <RecessedWell>{measured ? 'No interface met the traffic threshold in the selected range' : 'Interface throughput unavailable'}</RecessedWell>}
      {other.length > 0 && <details>
        <summary>Inactive or unmeasured interfaces ({other.length})</summary>
        <BalancedCardGrid>{other.map(row =>
          <InterfaceCard key={String(row.interface_label)} row={row} apiData={apiData} onRows={onRows} preferred={preferred} />)}</BalancedCardGrid>
      </details>}
    </PageSection>
    {!showcase && <PageSection title="Bandwidth by scope">
      <SegmentedButtons label="Bandwidth scope" options={trafficScopes} value={scope} onChange={setScope} />
      {scope !== 'loopback' ? <ZeekBandwidth scope={scope} rangeSeconds={rangeSeconds} />
        : hasLoopbackThroughput ? <BalancedCardGrid>
            <InterfaceCard row={local} apiData={apiData} onRows={onRows} preferred={preferred} />
          </BalancedCardGrid>
        : <RecessedWell tone="quiet" role="status"
            tooltip="The Netdata inventory does not contain measured loopback throughput.">
            Loopback bandwidth unavailable
          </RecessedWell>}
    </PageSection>}
    {!showcase && <details onToggle={event => setDiagnosticsOpen(event.currentTarget.open)}>
      <summary>Network diagnostics</summary>
      {diagnosticsOpen && <NetworkApplications />}
      {hasTcpReadings && <PageSection title="TCP health" onInfo={() => onHelp('network_tcp')}>
        <BalancedCardGrid>
          {established?.latest_value != null && <BalancedCardGridItem>
            <DataCard title="Established connections" density="compact" onOpen={() => onRows(history('Established connections', connections))}>
              <DataCardStat label="Latest bucket average" value={text(established.latest_value)} />
            </DataCard>
          </BalancedCardGridItem>}
          {[{ title: 'Errors and retransmissions', route: tcpErrors }, { title: 'Handshakes and resets', route: handshakes }].map(item => {
            const readings = health.filter(metric => metric.route === item.route && metric.row.latest_value != null)
            if (!readings.length) return null
            return <BalancedCardGridItem key={item.route}>
              <DataCard title={item.title} density="compact" onOpen={() => onRows(history(item.title, item.route))}>
                <FactStrip>{readings.map(({ row }) =>
                  <RecessedWell key={String(row.metric)} title={String(row.metric)} tone={Number(row.latest_value) > 0 ? 'warning' : 'ok'}>
                    {fieldLabel(String(row.metric))} · {text(row.latest_value, row.unit)}
                  </RecessedWell>)}
                </FactStrip>
              </DataCard>
            </BalancedCardGridItem>
          })}
        </BalancedCardGrid>
      </PageSection>}
    </details>}
  </Page>
}
