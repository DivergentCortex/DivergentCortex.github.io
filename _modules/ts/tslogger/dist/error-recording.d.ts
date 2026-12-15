export interface LogErrorOptions {
    target?: string;
    /** Only the field names are recorded; every value is omitted. */
    context?: Readonly<Record<string, unknown>>;
}
/**
 * Record frames and context field names, never error or context values.
 *
 * Context keys and source metadata must be non-secret identifiers. Initialize the selected
 * logger target before calling this function.
 */
export declare function logError(error: unknown, options?: LogErrorOptions): void;
export declare const log_error: typeof logError;
