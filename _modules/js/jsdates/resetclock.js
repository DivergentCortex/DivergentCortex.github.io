"use strict";

// Runtime epoch clock and local reset-time arithmetic, not persisted dates.

function toTwentyFourHour(hour, minute, meridiem) {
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

/** Current time as integer epoch milliseconds. Mirrors pydates.now_epoch_ms. */
function nowEpochMs() {
  return Date.now();
}

/** Now minus start in integer milliseconds; negative if start is later. Mirrors pydates.elapsed_ms. */
function elapsedMs(startEpochMs, nowEpochMs) {
  const now = nowEpochMs === undefined ? Date.now() : nowEpochMs;
  return Math.trunc(now) - Math.trunc(startEpochMs);
}

/**
 * Epoch ms of the next local wall-clock hour:minute strictly after now.
 *
 * Mirrors pydates.next_local_clock_epoch_ms. A target at or before now rolls
 * forward one calendar day on the local wall clock. meridiem is "am" or "pm"
 * with hour 1-12, or null/undefined with hour 0-23. Throws TypeError for a
 * non-integer hour or minute or a non-string meridiem, and RangeError for an
 * out-of-range value or an unknown meridiem.
 */
function nextLocalClockEpochMs(hour, minute, meridiem, nowEpochMs) {
  const hour24 = toTwentyFourHour(hour, minute, meridiem);
  const now = nowEpochMs === undefined ? Date.now() : Math.trunc(nowEpochMs);
  const target = new Date(now);
  target.setHours(hour24, minute, 0, 0);
  if (target.getTime() <= now) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

module.exports = { elapsedMs, nextLocalClockEpochMs, nowEpochMs };
