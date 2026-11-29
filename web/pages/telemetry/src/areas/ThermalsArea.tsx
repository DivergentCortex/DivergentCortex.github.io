import { DataCard } from '@/core/components/DataCard'
import { DataCardChart, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { PageHeader } from '@/core/components/PageHeader'
import { valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import strings from '@telemetry/strings'
import { TrendChart } from '../controls/TrendChart'
import { rowsOf, stateOf, text } from '../data/served'
import type { ApiData, OpenHelp, OpenRows, SeriesRow } from '../data/types'

const CARDS: Record<string, string> = strings.cards

export function ThermalsArea({ apiData, onHelp, onRows }: { apiData: ApiData; onHelp: OpenHelp; onRows: OpenRows }) {
  const sensors = rowsOf(apiData, 'sensors')
  const fans = rowsOf(apiData, 'fans')
  const fanHistory = rowsOf<SeriesRow>(apiData, 'fan_history')

  return (
    <Page>
      <PageHeader title={strings.areas.thermals.title} description={strings.areas.thermals.description} />

      <PageSection title={strings.sections.sensors} onInfo={() => onHelp('sensors')}>
        <BalancedCardGrid>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.sensors} onInfo={() => onHelp('sensors')}
              onOpen={() => onRows({ title: CARDS.sensors, helpId: 'sensors', route: 'sensors', columns: [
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
              onOpen={() => onRows({ title: CARDS.fans, helpId: 'fans', route: 'fans', columns: [
                { col: 'fan_label' }, { col: 'rpm', unit: 'RPM', state: 'rpm_value_state' }, { col: 'duty_percent', unit: '%' }] })}>
              <DataCardStatsGrid>
                {fans.map(row => (
                  <DataCardStat key={String(row.fan_label)} label={text(row.fan_label)} value={text(row.rpm, 'RPM')}
                    ink={valueStateInk[stateOf(row, 'rpm_value_state', 'rpm')]} />
                ))}
              </DataCardStatsGrid>
            </DataCard>
          </BalancedCardGridItem>
          <BalancedCardGridItem size="wide">
            <DataCard title={CARDS.fan_history} onInfo={() => onHelp('fan_history')}>
              <DataCardChart>
                <TrendChart title={CARDS.fan_history} rows={fanHistory} series="fan_label" unit="RPM" height="100%" />
              </DataCardChart>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>
    </Page>
  )
}
