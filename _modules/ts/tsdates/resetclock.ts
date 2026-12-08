/** Runtime epoch clock and local reset-time arithmetic, not persisted dates. */

function toTwentyFourHour(hour: number, minute: number, meridiem: string | null | undefined): number {
  if (!Number.isInteger(hour)) {
    throw new TypeError(`hour must be an integer, got ${String(hour)}`);
  }
  if (!Number.isInteger(minute)) {
    throw new TypeError(`minute must be an integer, got ${String(minute)}`);
  }
  if (minute < 0 || minute > 59) {
    throw new RangeError(`minute must be 0-59, got ${minute}`);
  }
  if (meridiem === null || meridiem === undefined) {
    if (hour < 0 || hour > 23) {
      throw new RangeError(`hour must be 0-23 without a meridiem, got ${hour}`);
    }
    return hour;
  }
  if (typeof meridiem !== "string") {
    throw new TypeError(`meridiem must be a string or null, got ${String(meridiem)}`);
  }
  const lowered = meridiem.toLowerCase();
  if (lowered !== "am" && lowered !== "pm") {
    throw new RangeError(`meridiem must be 'am', 'pm' or null, got ${meridiem}`);
  }
  if (hour < 1 || hour > 12) {
    throw new RangeError(`hour must be 1-12 with a meridiem, got ${hour}`);
  }
  if (lowered === "pm" && hour < 12) {
    return hour + 12;
  }
  if (lowered === "am" && hour === 12) {
    return 0;
  }
  return hour;
}

/**
 * Return the current time as integer epoch milliseconds.
 *
 * Mirrors pydates.now_epoch_ms. This runtime clock does not convert ingested
 * or stored dates.
 */
export function nowEpochMs(): number {
  return Date.now();
}

/**
 * Return now minus start in integer milliseconds; negative if start is later.
 *
 * Mirrors pydates.elapsed_ms. nowEpochMs defaults to the current clock and
 * exists so callers and tests can supply a fixed instant.
 */
export function elapsedMs(startEpochMs: number, nowEpochMs?: number): number {
  const now = nowEpochMs === undefined ? Date.now() : nowEpochMs;
  return Math.trunc(now) - Math.trunc(startEpochMs);
}

/**
 * Return epoch ms of the next local wall-clock hour:minute strictly after now.
 *
 * Mirrors pydates.next_local_clock_epoch_ms. A target at or before now rolls
 * forward one calendar day on the local wall clock, not by adding 24 hours.
 * meridiem is "am" or "pm" (case-insensitive) with hour 1-12 (12am is 0, 12pm
 * is 12), or null/undefined with hour 0-23. nowEpochMs defaults to the current
 * clock. Throws TypeError for a non-integer hour or minute or a non-string
 * meridiem, and RangeError for an out-of-range hour or minute or an unknown
 * meridiem.
 */
export function nextLocalClockEpochMs(
  hour: number,
  minute: number,
  meridiem?: string | null,
  nowEpochMs?: number,
): number {
  const hour24 = toTwentyFourHour(hour, minute, meridiem);
  const now = nowEpochMs === undefined ? Date.now() : Math.trunc(nowEpochMs);
  const target = new Date(now);
  target.setHours(hour24, minute, 0, 0);
  if (target.getTime() <= now) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}
