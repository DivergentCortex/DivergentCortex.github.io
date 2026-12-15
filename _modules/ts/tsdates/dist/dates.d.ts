/** Canonical ingestion-time date helpers for the fleet standard. Mirrors pydates. */
export type DateInput = unknown;
export interface NormalizedDate {
    original: DateInput;
    sourceType: "string" | "datetime" | "epoch-seconds";
    datetime: Date;
    localDate: string;
    localDateTime: string;
}
/**
 * Normalize a Date, epoch-seconds number or date string into a new Date.
 *
 * A value without an offset is local wall-clock time. Throws TypeError for
 * anything outside the grammar, an impossible calendar date, a year outside
 * 0002 to 9998 or another type.
 */
export declare function coerceDate(value: DateInput): Date;
export declare function formatLocalDate(value: DateInput): string;
export declare function formatLocalDateTime(value: DateInput): string;
export declare function normalizeIngestionDate(value: DateInput): NormalizedDate;
/**
 * Return the YYYY-MM-DD date the given number of calendar days after value.
 *
 * Calendar arithmetic only, with no clock and no time zone. Throws TypeError
 * for input that is not a YYYY-MM-DD date and an integer, and RangeError when
 * the result falls outside years 0001 to 9999.
 */
export declare function shiftLocalDate(value: string, days: number): string;
