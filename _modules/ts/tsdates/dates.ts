/** Canonical ingestion-time date helpers for the fleet standard. Mirrors pydates. */

export type DateInput = unknown;

export interface NormalizedDate {
  original: DateInput;
  sourceType: "string" | "datetime" | "epoch-seconds";
  datetime: Date;
  localDate: string;
  localDateTime: string;
}

// The one input grammar of every language. ASCII digits, US order for the
// year-last forms, and a time and offset only after a date.
const DATE_TEXT =
  /^(?:(?<year>\d{4})(?<sep>[-/])(?<month>\d{1,2})\k<sep>(?<day>\d{1,2})|(?<usMonth>\d{1,2})(?<usSep>[-/])(?<usDay>\d{1,2})\k<usSep>(?<usYear>\d{4})|(?<compact>\d{8}))(?:[Tt ](?<hour>\d{1,2}):(?<minute>\d{2})(?::(?<second>\d{2})(?:\.(?<fraction>\d{1,9}))?)?(?<offset>[Zz]|[+-]\d{2}(?::?\d{2})?)?)?$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const OUTER_WHITESPACE = /^[ \t\n\r\f\v]+|[ \t\n\r\f\v]+$/g;
// Zone conversion overflows in the first and last representable years.
const FIRST_YEAR = 2;
const LAST_YEAR = 9998;

function pad(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}

/** UTC midnight of a calendar date, or null when the date does not exist. */
function calendarDate(year: number, month: number, day: number): Date | null {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  const exists =
    year >= 1 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return exists ? date : null;
}

/** Minutes east of UTC, or null when the offset is out of range. */
function offsetMinutes(text: string): number | null {
  if (text === "Z" || text === "z") {
    return 0;
  }
  const digits = text.slice(1).replace(":", "");
  const hours = Number(digits.slice(0, 2));
  const minutes = Number(digits.slice(2) || "0");
  if (hours > 23 || minutes > 59) {
    return null;
  }
  return (text.startsWith("-") ? -1 : 1) * (hours * 60 + minutes);
}

function parseString(value: string): Date {
  const text = value.replace(OUTER_WHITESPACE, "");
  if (!text) {
    throw new TypeError("Date value cannot be empty.");
  }
  const parts = DATE_TEXT.exec(text)?.groups;
  if (!parts) {
    throw new TypeError(`Unsupported date value: ${text}`);
  }
  const unsupported = new TypeError(`Unsupported date value: ${text}`);

  const compact = parts.compact;
  const year = Number(compact ? compact.slice(0, 4) : (parts.year ?? parts.usYear));
  const month = Number(compact ? compact.slice(4, 6) : (parts.month ?? parts.usMonth));
  const day = Number(compact ? compact.slice(6) : (parts.day ?? parts.usDay));
  const hour = Number(parts.hour ?? 0);
  const minute = Number(parts.minute ?? 0);
  const second = Number(parts.second ?? 0);
  const millisecond = Number((parts.fraction ?? "").slice(0, 3).padEnd(3, "0"));

  const date = calendarDate(year, month, day);
  if (!date || year < FIRST_YEAR || year > LAST_YEAR || hour > 23 || minute > 59 || second > 59) {
    throw unsupported;
  }

  if (parts.offset === undefined) {
    // Local wall-clock time: a skipped time moves forward, a repeated one takes the earlier.
    const local = new Date(2000, 0, 1);
    local.setFullYear(year, month - 1, day);
    local.setHours(hour, minute, second, millisecond);
    return local;
  }

  const offset = offsetMinutes(parts.offset);
  if (offset === null) {
    throw unsupported;
  }
  date.setUTCHours(hour, minute - offset, second, millisecond);
  return date;
}

function convert(value: DateInput): Date {
  if (typeof value === "string") {
    return parseString(value);
  }
  if (value === null || value === undefined) {
    throw new TypeError(`Date value cannot be ${value}.`);
  }
  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (typeof value === "number" || typeof value === "bigint") {
    return new Date(Math.floor(Number(value) * 1000));
  }
  throw new TypeError(`Unsupported date type: ${typeof value}`);
}

/**
 * Normalize a Date, epoch-seconds number or date string into a new Date.
 *
 * A value without an offset is local wall-clock time. Throws TypeError for
 * anything outside the grammar, an impossible calendar date, a year outside
 * 0002 to 9998 or another type.
 */
export function coerceDate(value: DateInput): Date {
  const result = convert(value);
  const year = result.getFullYear();
  if (!(year >= FIRST_YEAR && year <= LAST_YEAR)) {
    throw new TypeError(`Unsupported date value: ${String(value)}`);
  }
  return result;
}

export function formatLocalDate(value: DateInput): string {
  const date = coerceDate(value);
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatLocalDateTime(value: DateInput): string {
  const date = coerceDate(value);
  return `${formatLocalDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function normalizeIngestionDate(value: DateInput): NormalizedDate {
  const datetime = coerceDate(value);
  const sourceType = typeof value === "string" ? "string" : value instanceof Date ? "datetime" : "epoch-seconds";
  return {
    original: value,
    sourceType,
    datetime,
    localDate: formatLocalDate(datetime),
    localDateTime: formatLocalDateTime(datetime),
  };
}

/**
 * Return the YYYY-MM-DD date the given number of calendar days after value.
 *
 * Calendar arithmetic only, with no clock and no time zone. Throws TypeError
 * for input that is not a YYYY-MM-DD date and an integer, and RangeError when
 * the result falls outside years 0001 to 9999.
 */
export function shiftLocalDate(value: string, days: number): string {
  const match = typeof value === "string" ? ISO_DATE.exec(value) : null;
  if (!match) {
    throw new TypeError(`Date must be YYYY-MM-DD text, got ${String(value)}`);
  }
  if (!Number.isInteger(days)) {
    throw new TypeError(`days must be an integer, got ${String(days)}`);
  }
  const date = calendarDate(Number(match[1]), Number(match[2]), Number(match[3]));
  if (!date) {
    throw new TypeError(`Unsupported date value: ${value}`);
  }
  date.setUTCDate(date.getUTCDate() + days);
  const year = date.getUTCFullYear();
  if (!(year >= 1 && year <= 9999)) {
    throw new RangeError(`Shifted date is out of range: ${value} ${days} days`);
  }
  return `${pad(year, 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}
