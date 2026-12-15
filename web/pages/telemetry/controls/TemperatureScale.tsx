import { Meter } from '@/core/components/Meter'
import type { ValueState } from '@/core/components/StateValue'
import strings from '../config/page-text.json'
import { text } from '../data/served'

type ScaleLabels = Record<'warns_at' | 'limit' | 'no_alarm', string>
const labels = (strings as { temperature_scale: ScaleLabels }).temperature_scale

/** A temperature against the levels Netdata serves with its alarm: the track ends at the limit and the tick marks
 *  the warning level. A sensor with no alarm says so. */
export function TemperatureScale({ label, temperature, warnsAt, limit, state, unmonitored }: {
  label: string
  temperature: unknown
  warnsAt: unknown
  limit: unknown
  state: ValueState
  unmonitored: unknown
}) {
  if (typeof limit !== 'number') return unmonitored ? <small>{labels.no_alarm}</small> : null
  const levels = [typeof warnsAt === 'number' ? `${labels.warns_at} ${text(warnsAt, '°C')}` : '', `${labels.limit} ${text(limit, '°C')}`]
    .filter(Boolean).join(' · ')
  return <>
    <Meter percent={typeof temperature === 'number' ? temperature : null} max={limit} mark={typeof warnsAt === 'number' ? warnsAt : null}
      valueState={state} label={`${label} ${text(temperature, '°C')}, ${levels}`} />
    <small>{levels}</small>
  </>
}
