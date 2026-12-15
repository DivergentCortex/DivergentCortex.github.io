import { DataCard } from '@/core/components/DataCard'
import { DataCardChart, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { FactStrip } from '@/core/layout/FactStrip'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '../config/page-text.json'
import { TemperatureScale } from '../controls/TemperatureScale'
import { TrendChart } from '../controls/TrendChart'
import { rowsOf, stateOf, text } from '../data/served'
import type { AreaId, ApiData, OpenHelp, OpenRows } from '../data/types'

type AreaLabels = Record<AreaId, { title: string; description?: string }>
const areas = (strings as { areas: AreaLabels }).areas
const CARDS: Record<string, string> = (strings as { cards: Record<string, string> }).cards
const SECTIONS: Record<string, string> = (strings as { sections: Record<string, string> }).sections

export function ThermalsArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const sensors = rowsOf(apiData, 'sensors')
  const fans = rowsOf(apiData, 'fans')
  const voltages = rowsOf(apiData, 'sensor_voltages')

  return (
    <Page>
      <PageHeader title={areas.thermals.title} description={areas.thermals.description ?? ""} />

      <PageSection title={SECTIONS.sensors} onInfo={() => onHelp('sensors')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.sensors} density="compact" onInfo={() => onHelp('sensors')}
              onOpen={() => onRows({ title: CARDS.sensors, helpId: 'sensors', route: 'sensors', rowId: 'sensor_id', columns: [
                { col: 'sensor_label' }, { col: 'sensor_group' }, { col: 'temp_c', unit: '°C', state: 'temp_value_state' }] })}>
              <FactStrip size="roomy">
                {sensors.map(row => (
                  <DataCardStat key={String(row.sensor_id ?? row.sensor_label)}
                    label={row.sensor_group && row.sensor_group !== 'CPU' ? `${text(row.sensor_group)} · ${text(row.sensor_label)}` : text(row.sensor_label)}
                    value={text(row.temp_c, '°C')}
                    ink={valueStateInk[stateOf(row, 'temp_value_state', 'temp_c')]}
                    note={<TemperatureScale label={text(row.sensor_label)} temperature={row.temp_c} warnsAt={row.green} limit={row.red}
                      state={stateOf(row, 'temp_value_state', 'temp_c')} unmonitored={row.temp_unmonitored} />} />
                ))}
              </FactStrip>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      {voltages.length > 0 && <PageSection title="Voltages">
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title="Voltage readings" density="compact" onInfo={() => onHelp('sensor_voltages')}
              onOpen={() => onRows({ title: 'Voltage readings', helpId: 'sensor_voltages', route: 'sensor_voltages', rowId: 'sensor_id',
                columns: [{ col: 'sensor_label' }, { col: 'voltage_v', unit: 'V' }] })}>
              <FactStrip>
                {voltages.map(row => <DataCardStat key={String(row.sensor_id)} label={text(row.sensor_label)} value={text(row.voltage_v, 'V')} />)}
              </FactStrip>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>}

      <PageSection title={SECTIONS.cooling} onInfo={() => onHelp('fans')}>
        <BalancedCardGrid>
          <BalancedCardGridItem>
            <DataCard title={CARDS.fans} onInfo={() => onHelp('fans')}
              onOpen={() => onRows({ title: CARDS.fans, helpId: 'fans', route: 'fans', rowId: 'fan_label', columns: [
                { col: 'fan_label' }, { col: 'rpm', unit: 'RPM', state: 'rpm_value_state' }, { col: 'duty_percent', unit: '%' }] })}>
              <DataCardStatsGrid>
                {fans.map(row => {
                  const duty = row.duty_percent == null ? null : `${text(row.duty_percent, '%')} duty`
                  const rpm = row.rpm == null ? null : text(row.rpm, 'RPM')
                  return <DataCardStat key={String(row.fan_label)} label={text(row.fan_label)}
                    value={rpm && duty ? `${rpm} · ${duty}` : rpm ?? duty ?? text(null)}
                    ink={valueStateInk[stateOf(row, rpm ? 'rpm_value_state' : undefined, rpm ? 'rpm' : 'duty_percent')]} />
                })}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.fan_history} onOpen={() => onRows({ title: CARDS.fan_history, helpId: 'fan_history', trend: 'fan_history' })}>
              <DataCardChart>
                <TrendChart title={CARDS.fan_history} envelope={apiData.fan_history} series="fan_label" unit="RPM" />
              </DataCardChart>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
