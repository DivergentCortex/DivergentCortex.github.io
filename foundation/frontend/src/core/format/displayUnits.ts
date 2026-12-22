/**
 * Units a reading is shown in that differ from the unit it is served in. The conversion is display formatting
 * only: the served value is unchanged and every computed figure still comes from the view.
 * A chart or page names the display unit as its `units`; the served value is then read in `served` and shown in it.
 */
export const DISPLAY_UNITS = {
  /** Netdata serves CPU per application as a percent of one thread; 100% is one thread fully used. */
  threads: { served: '%', per: 100 },
  /** Netdata serves memory per application in MiB. */
  GiB: { served: 'MiB', per: 1024 },
} as const

export type DisplayUnit = keyof typeof DISPLAY_UNITS

/** How many of a served unit make one display unit, for a reading served in a unit other than its display unit's default. */
const SERVED_PER: Partial<Record<string, Partial<Record<DisplayUnit, number>>>> = {
  /** Process memory read from the kernel is served in KiB. */
  KiB: { GiB: 1024 * 1024 },
}

function isDisplayUnit(units: string | undefined): units is DisplayUnit {
  return units !== undefined && Object.hasOwn(DISPLAY_UNITS, units)
}

/**
 * A served reading as a number in its display unit; any value whose units need no conversion is returned as served.
 * `served` names the served unit when it is not the display unit's default (memory served in KiB shown in GiB).
 */
export function inDisplayUnit(value: unknown, units: string | undefined, served?: string): unknown {
  if (!isDisplayUnit(units) || typeof value !== 'number') return value
  const per = served === undefined || served === DISPLAY_UNITS[units].served ? DISPLAY_UNITS[units].per : SERVED_PER[served]?.[units]
  return per === undefined ? value : value / per
}
