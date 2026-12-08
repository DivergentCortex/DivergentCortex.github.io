export type DateInput = unknown;
export interface NormalizedDate {
    original: DateInput;
    sourceType: string;
    date: Date;
    localDate: string;
    localDateTime: string;
}
export declare function coerceDate(value: DateInput): Date;
export declare function normalizeDate(value: DateInput): Date;
export declare function formatLocalDate(value: DateInput): string;
export declare function formatLocalDateTime(value: DateInput): string;
export declare function normalizeIngestionDate(value: DateInput): NormalizedDate;
export declare const parseDate: typeof normalizeDate;
export declare const ingestDate: typeof normalizeIngestionDate;
