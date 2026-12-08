export type DateInput = unknown;

export interface NormalizedDate {
  original: DateInput;
  sourceType: string;
  date: Date;
  localDate: string;
  localDateTime: string;
}

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_ONLY_SLASH_RE = /^(\d{4})\/(\d{2})\/(\d{2})$/;
const DATE_COMPACT_RE = /^(\d{4})(\d{2})(\d{2})$/;
const DMY_SLASH_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const DMY_DASH_RE = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
const LOCAL_DATETIME_RE = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;
const LOCAL_DATETIME_SLASH_RE = /^(\d{4})\/(\d{2})\/(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;
const DMY_DATETIME_RE = /^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

function pad(value: number, width = 2): string {
  return String(value).padStart(width, "0");
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

function fromParts(year: number, month: number, day: number, hour = 0, minute = 0, second = 0, millisecond = 0): Date {
  return new Date(year, month - 1, day, hour, minute, second, millisecond);
}

function localDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function localDateTimeString(date: Date): string {
  return `${localDateString(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function coerceString(value: string): Date {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new TypeError("Date value cannot be empty.");
  }

  if (/Z$|[+-]\d{2}:?\d{2}$/.test(trimmed)) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  let match = trimmed.match(LOCAL_DATETIME_RE) || trimmed.match(LOCAL_DATETIME_SLASH_RE);
  if (match) {
    const [, year, month, day, hour, minute, second = "0", ms = "0"] = match;
    return fromParts(
      Number(year),
      Number(month),
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
      Number(ms.padEnd(3, "0")),
    );
  }

  match = trimmed.match(DMY_DATETIME_RE);
  if (match) {
    const [, part1, part2, year, hour, minute, second = "0", ms = "0"] = match;
    const isUsStyle = Number(part1) <= 12 && Number(part2) <= 31;
    const month = isUsStyle ? Number(part1) : Number(part2);
    const day = isUsStyle ? Number(part2) : Number(part1);
    return fromParts(
      Number(year),
      month,
      day,
      Number(hour),
      Number(minute),
      Number(second),
      Number(ms.padEnd(3, "0")),
    );
  }

  match = trimmed.match(DATE_ONLY_RE) || trimmed.match(DATE_ONLY_SLASH_RE) || trimmed.match(DATE_COMPACT_RE);
  if (match) {
    const [, year, month, day] = match;
    return fromParts(Number(year), Number(month), Number(day));
  }

  match = trimmed.match(DMY_SLASH_RE) || trimmed.match(DMY_DASH_RE);
  if (match) {
    const [, part1, part2, year] = match;
    const isUsStyle = Number(part1) <= 12 && Number(part2) <= 31;
    const month = isUsStyle ? Number(part1) : Number(part2);
    const day = isUsStyle ? Number(part2) : Number(part1);
    return fromParts(Number(year), month, day);
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }

  throw new TypeError(`Unsupported date value: ${trimmed}`);
}

function sourceType(value: DateInput): string {
  if (isValidDate(value)) {
    return "date";
  }
  if (typeof value === "number" || typeof value === "bigint") {
    return "epoch-ms";
  }
  if (typeof value === "string") {
    return "string";
  }
  if (value === null) {
    return "null";
  }
  if (value === undefined) {
    return "undefined";
  }
  return typeof value;
}

export function coerceDate(value: DateInput): Date {
  if (isValidDate(value)) {
    return new Date(value.getTime());
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value);
  }

  if (typeof value === "bigint") {
    return new Date(Number(value));
  }

  if (typeof value === "string") {
    return coerceString(value);
  }

  if (value && typeof value === "object") {
    const candidate = value as { valueOf?: () => unknown };
    if (typeof candidate.valueOf === "function") {
      const primitive = candidate.valueOf();
      if (isValidDate(primitive)) {
        return new Date(primitive.getTime());
      }
      if (typeof primitive === "number" && Number.isFinite(primitive)) {
        return new Date(primitive);
      }
    }
  }

  throw new TypeError(`Unsupported date type: ${String(value)}`);
}

export function normalizeDate(value: DateInput): Date {
  const date = coerceDate(value);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`Invalid date value: ${String(value)}`);
  }
  return date;
}

export function formatLocalDate(value: DateInput): string {
  const date = coerceDate(value);
  return localDateString(date);
}

export function formatLocalDateTime(value: DateInput): string {
  const date = coerceDate(value);
  return localDateTimeString(date);
}

export function normalizeIngestionDate(value: DateInput): NormalizedDate {
  const date = normalizeDate(value);
  return {
    original: value,
    sourceType: sourceType(value),
    date,
    localDate: localDateString(date),
    localDateTime: localDateTimeString(date),
  };
}

export const parseDate = normalizeDate;
export const ingestDate = normalizeIngestionDate;
