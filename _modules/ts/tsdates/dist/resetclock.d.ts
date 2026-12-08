/** Runtime epoch clock and local reset-time arithmetic, not persisted dates. */
/**
 * Return the current time as integer epoch milliseconds.
 *
 * Mirrors pydates.now_epoch_ms. This runtime clock does not convert ingested
 * or stored dates.
 */
export declare function nowEpochMs(): number;
/**
 * Return now minus start in integer milliseconds; negative if start is later.
 *
 * Mirrors pydates.elapsed_ms. nowEpochMs defaults to the current clock and
 * exists so callers and tests can supply a fixed instant.
 */
export declare function elapsedMs(startEpochMs: number, nowEpochMs?: number): number;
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
export declare function nextLocalClockEpochMs(hour: number, minute: number, meridiem?: string | null, nowEpochMs?: number): number;
