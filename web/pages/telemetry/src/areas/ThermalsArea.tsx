import { useState, type CSSProperties } from 'react'
import { DataCard } from '@/core/components/DataCard'
import { DataCardChart, DataCardExample, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Input } from '@/core/components/FormControls'
import { PageHeader } from '@/core/components/PageHeader'
import { RecessedWell } from '@/core/components/RecessedWell'
import { valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { TrendChart } from '../controls/TrendChart'
import { rowsOf, stateOf, text } from '../data/served'
import type { ApiData, OpenHelp, OpenRows, Row } from '../data/types'

const CARDS: Record<string, string> = strings.cards

/** One fan's served RPM reading plus a duty slider. The slider is a local preview only: nothing here calls a controller yet, so moving it changes no hardware. */
function FanControl({ fan }: { fan: Row }) {
  const label = text(fan.fan_label)
  const [duty, setDuty] = useState(() => Number(fan.duty_percent) || 0)
  return (
    <RecessedWell tone="quiet" stacked tooltip={`${label}: ${text(fan.rpm, 'RPM')}, preview duty ${duty}%, not yet wired to a controller`}>
      <span className="cortex-data-card-stat__label">{label}</span>
      <span className="cortex-data-card-stat__value"
        style={{ '--cortex-data-card-stat-ink': valueStateInk[stateOf(fan, 'rpm_value_state', 'rpm')] } as CSSProperties}>
        {text(fan.rpm, 'RPM')}
      </span>
      <Input type="range" min={0} max={100} step={1} value={duty} compact
        aria-label={`${label} duty preview`} onChange={event => setDuty(Number(event.target.value))} />
      <span className="cortex-data-card-stat__label">{duty}% duty</span>
    </RecessedWell>
  )
}

export function ThermalsArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const sensors = rowsOf(apiData, 'sensors')
  const fans = rowsOf(apiData, 'fans')

  return (
    <Page>
      <PageHeader title={strings.areas.thermals.title} description={strings.areas.thermals.description} />

      <PageSection title={strings.sections.sensors} onInfo={() => onHelp('sensors')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.sensors} onInfo={() => onHelp('sensors')}
              onOpen={() => onRows({ title: CARDS.sensors, helpId: 'sensors', route: 'sensors', rowId: 'sensor_label', columns: [
                { col: 'sensor_label' }, { col: 'sensor_group' }, { col: 'temp_c', unit: '°C', state: 'temp_value_state' }] })}>
              <DataCardStatsGrid>
                {sensors.map(row => (
                  <DataCardStat key={String(row.sensor_label)} label={text(row.sensor_label)} value={text(row.temp_c, '°C')}
                    ink={valueStateInk[stateOf(row, 'temp_value_state', 'temp_c')]} />
                ))}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      <PageSection title={strings.sections.cooling} onInfo={() => onHelp('fans')}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.fans} onInfo={() => onHelp('fans')}
              onOpen={() => onRows({ title: CARDS.fans, helpId: 'fans', route: 'fans', rowId: 'fan_label', columns: [
                { col: 'fan_label' }, { col: 'rpm', unit: 'RPM', state: 'rpm_value_state' }, { col: 'duty_percent', unit: '%' }] })}>
              <DataCardExample why="Duty sliders are a preview only, not yet wired to a fan controller" />
              <DataCardStatsGrid>
                {fans.map(row => (
                  <FanControl key={String(row.fan_label)} fan={row} />
                ))}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.fan_history} onInfo={() => onHelp('fan_history')}>
              <DataCardChart>
                <TrendChart title={CARDS.fan_history} envelope={apiData.fan_history} series="fan_label" unit="RPM" height="100%" />
              </DataCardChart>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
